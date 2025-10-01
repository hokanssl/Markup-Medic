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
  
  // Group messages that might be related to the same root cause
  const groups: { [key: string]: any[] } = {};
  const standalone: any[] = [];
  
  for (const msg of messages) {
    const rawMsg = msg.message?.toLowerCase() || '';
    
    // Group unclosed/missing element errors
    if (rawMsg.includes('unclosed') || rawMsg.includes('end of file') || rawMsg.includes('eof')) {
      const key = 'missing-closing-tag';
      if (!groups[key]) groups[key] = [];
      groups[key].push(msg);
    }
    // Group duplicate ID errors
    else if (rawMsg.includes('duplicate') && rawMsg.includes('id')) {
      const key = 'duplicate-id';
      if (!groups[key]) groups[key] = [];
      groups[key].push(msg);
    }
    // Keep other errors as standalone
    else {
      standalone.push(msg);
    }
  }
  
  // Convert groups back to individual messages, but with consolidated information
  const result = [...standalone];
  
  for (const [groupType, groupMessages] of Object.entries(groups)) {
    if (groupMessages.length === 1) {
      result.push(groupMessages[0]);
    } else {
      // Create a consolidated message
      const firstMsg = groupMessages[0];
      let consolidatedMessage;
      
      if (groupType === 'missing-closing-tag') {
        consolidatedMessage = {
          ...firstMsg,
          message: `Multiple errors caused by missing closing tag(s). Found ${groupMessages.length} related issues.`,
          consolidatedCount: groupMessages.length,
          relatedMessages: groupMessages.map(m => m.message)
        };
      } else if (groupType === 'duplicate-id') {
        consolidatedMessage = {
          ...firstMsg,
          message: `Duplicate ID attributes found in ${groupMessages.length} locations.`,
          consolidatedCount: groupMessages.length,
          relatedMessages: groupMessages.map(m => m.message)
        };
      }
      
      if (consolidatedMessage) {
        result.push(consolidatedMessage);
      } else {
        result.push(...groupMessages);
      }
    }
  }
  
  return result;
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
