import { htmlTranslationMap } from './htmlMap.js';
import { cssTranslationMap } from './cssMap.js';

export interface TranslatedMessage {
  title: string;
  explanation: string;
  fix: string;
  snippet?: string;
  severity?: "error" | "warning" | "info";
}

export function translateHtml(message: any): TranslatedMessage {
  const rawMessage = message.message || '';
  const extract = message.extract || '';
  
  // Try to match against known patterns
  for (const pattern of htmlTranslationMap) {
    if (pattern.matcher(rawMessage, message)) {
      // Generate contextual snippet if we have an extract
      let contextualSnippet = pattern.snippet;
      
      // Special handling for img alt attribute
      if (rawMessage.toLowerCase().includes('img') && rawMessage.toLowerCase().includes('alt') && extract) {
        const imgMatch = extract.match(/<img[^>]*>/i);
        if (imgMatch) {
          const originalImg = imgMatch[0];
          // Add alt attribute to the actual img tag
          const fixedImg = originalImg.replace(/>$/, ' alt="description">');
          contextualSnippet = `<!-- Original: -->\n${originalImg}\n\n<!-- Fixed: -->\n${fixedImg}`;
        }
      }
      
      // Special handling for lang attribute
      if (rawMessage.toLowerCase().includes('lang') && rawMessage.toLowerCase().includes('html') && extract) {
        const htmlMatch = extract.match(/<html[^>]*>/i);
        if (htmlMatch) {
          const originalHtml = htmlMatch[0];
          const fixedHtml = originalHtml.replace(/<html/i, '<html lang="en"');
          contextualSnippet = `<!-- Original: -->\n${originalHtml}\n\n<!-- Fixed: -->\n${fixedHtml}`;
        }
      }
      
      return {
        title: pattern.title,
        explanation: pattern.explanation,
        fix: pattern.fix,
        snippet: contextualSnippet,
        severity: pattern.severity
      };
    }
  }
  
  // Fallback for unknown messages - provide more helpful context
  return {
    title: "HTML Validation Issue",
    explanation: `The W3C validator found an issue: "${rawMessage}"`,
    fix: "Check the HTML specification for guidance on fixing this issue.",
    snippet: extract ? `Code context:\n${extract}` : undefined
  };
}

export function consolidateHtmlIssues(messages: any[]): any[] {
  if (messages.length <= 1) return messages;
  
  // Group messages that are likely related to the same root cause
  const closingTagGroup: any[] = [];
  const duplicateIdGroup: any[] = [];
  const standalone: any[] = [];
  
  for (const msg of messages) {
    const rawMsg = msg.message?.toLowerCase() || '';
    
    // Group all closing tag related errors together
    // This includes: unclosed elements, unmatched closing tags, EOF errors, etc.
    const isClosingTagRelated = 
      rawMsg.includes('unclosed') ||
      rawMsg.includes('end tag') ||
      rawMsg.includes('end of file') ||
      rawMsg.includes('eof') ||
      rawMsg.includes('open elements') ||
      rawMsg.includes('stray end tag') ||
      rawMsg.includes('closing tag');
    
    if (isClosingTagRelated) {
      closingTagGroup.push(msg);
    }
    // Group duplicate ID errors
    else if (rawMsg.includes('duplicate') && rawMsg.includes('id')) {
      duplicateIdGroup.push(msg);
    }
    // Keep other errors as standalone
    else {
      standalone.push(msg);
    }
  }
  
  // Process closing tag group
  if (closingTagGroup.length > 1) {
    // Combine all related messages into one
    const firstMsg = closingTagGroup[0];
    const allRawMessages = closingTagGroup.map(m => m.message).join(' | ');
    
    standalone.push({
      ...firstMsg,
      message: `Missing or mismatched closing tag causing ${closingTagGroup.length} related errors`,
      originalMessages: allRawMessages,
      consolidatedCount: closingTagGroup.length,
      relatedMessages: closingTagGroup.map(m => m.message)
    });
  } else if (closingTagGroup.length === 1) {
    standalone.push(closingTagGroup[0]);
  }
  
  // Process duplicate ID group
  if (duplicateIdGroup.length > 1) {
    const firstMsg = duplicateIdGroup[0];
    const allRawMessages = duplicateIdGroup.map(m => m.message).join(' | ');
    
    standalone.push({
      ...firstMsg,
      message: `Duplicate ID attributes found in ${duplicateIdGroup.length} locations`,
      originalMessages: allRawMessages,
      consolidatedCount: duplicateIdGroup.length,
      relatedMessages: duplicateIdGroup.map(m => m.message)
    });
  } else if (duplicateIdGroup.length === 1) {
    standalone.push(duplicateIdGroup[0]);
  }
  
  return standalone;
}

export function translateCss(message: any): TranslatedMessage {
  const rawMessage = message.message || '';
  
  // Try to match against known patterns
  for (const pattern of cssTranslationMap) {
    if (pattern.matcher(rawMessage, message)) {
      return {
        title: pattern.title,
        explanation: pattern.explanation,
        fix: pattern.fix,
        snippet: pattern.snippet
      };
    }
  }
  
  // Fallback for unknown messages
  return {
    title: "CSS Validation Issue",
    explanation: "The validator found an issue with your CSS code.",
    fix: "Review the error message and check the CSS specification for guidance.",
    snippet: undefined
  };
}
