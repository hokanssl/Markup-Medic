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
  let fallbackFix = "Review the error message and correct your HTML code.";
  
  // Try to provide better guidance based on common patterns
  if (rawMessage.toLowerCase().includes('element')) {
    fallbackFix = "Ensure all HTML elements are properly opened and closed. Valid elements: <div>, <p>, <span>, <section>, <article>, <header>, <footer>, <nav>, <main>, <img>, <a>, <button>, <form>, <input>, <h1>-<h6>, <ul>, <ol>, <li>.";
  } else if (rawMessage.toLowerCase().includes('attribute')) {
    fallbackFix = "Check that all HTML attributes have valid names and values. Common attributes: id, class, href, src, alt, type, name, value, placeholder, disabled.";
  } else if (rawMessage.toLowerCase().includes('doctype')) {
    fallbackFix = "Add a valid doctype at the start: <!DOCTYPE html>";
  }
  
  return {
    title: "HTML Validation Issue",
    explanation: `The W3C validator found an issue: "${rawMessage}"`,
    fix: fallbackFix,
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

function extractCssContext(cssLines: string[], lineNumber?: number): string {
  if (!lineNumber || lineNumber < 1 || lineNumber > cssLines.length) {
    return '';
  }
  
  // Get a few lines around the error for context
  const startLine = Math.max(0, lineNumber - 2);
  const endLine = Math.min(cssLines.length, lineNumber + 2);
  const contextLines = cssLines.slice(startLine, endLine);
  
  return contextLines.join('\n').trim();
}

export function translateCss(message: any, cssLines?: string[], lineNumber?: number): TranslatedMessage {
  const rawMessage = message.message || '';
  const context = message.context || '';
  const skippedString = message.skippedstring || '';
  
  // Extract actual code from user's CSS
  const userCode = cssLines && lineNumber ? extractCssContext(cssLines, lineNumber) : '';
  const errorLine = cssLines && lineNumber ? cssLines[lineNumber - 1]?.trim() : '';
  
  // Try to match against known patterns
  for (const pattern of cssTranslationMap) {
    if (pattern.matcher(rawMessage, message)) {
      let contextualSnippet = pattern.snippet;
      
      // Try to provide contextual snippets based on error type
      if (userCode) {
        // For property errors, show the actual property with a fix
        if (rawMessage.toLowerCase().includes('property') && rawMessage.toLowerCase().includes("doesn't exist")) {
          const propertyMatch = errorLine.match(/([a-zA-Z-]+)\s*:/);
          if (propertyMatch) {
            const wrongProperty = propertyMatch[1];
            contextualSnippet = `/* Your CSS: */\n${errorLine}\n\n/* Issue: '${wrongProperty}' is not a valid CSS property */\n/* Check spelling or use a standard CSS property */`;
          }
        }
        // For parse errors and missing semicolons, show the problematic line
        else if (rawMessage.toLowerCase().includes('parse error') || rawMessage.toLowerCase().includes('missing a semicolon')) {
          contextualSnippet = `/* Problem on this line: */\n${errorLine}\n\n/* Check for: */\n/* - Missing semicolons (;) */\n/* - Missing closing braces (}) */\n/* - Missing commas in selectors */`;
        }
        // For value errors, show the property and value with helpful guidance
        else if (rawMessage.toLowerCase().includes('value error') || 
                 rawMessage.toLowerCase().includes('is not') || 
                 rawMessage.toLowerCase().includes('too many values')) {
          if (errorLine) {
            // Try to extract the property name and provide specific guidance
            const propMatch = errorLine.match(/([a-zA-Z-]+)\s*:/);
            const propName = propMatch ? propMatch[1].toLowerCase() : '';
            let guidance = '/* Check the CSS specification for valid values */';
            
            // Provide specific guidance based on common properties
            if (['margin', 'padding', 'border-width', 'gap'].includes(propName)) {
              guidance = '/* Valid: 1-4 values (e.g., 10px or 10px 20px 10px 20px) */';
            } else if (['width', 'height', 'min-width', 'max-width', 'min-height', 'max-height'].includes(propName)) {
              guidance = '/* Valid: length (100px, 50%, 10em) or auto */';
            } else if (['display'].includes(propName)) {
              guidance = '/* Valid: block, inline, inline-block, flex, grid, none, contents */';
            } else if (['position'].includes(propName)) {
              guidance = '/* Valid: static, relative, absolute, fixed, sticky */';
            } else if (['float'].includes(propName)) {
              guidance = '/* Valid: left, right, none */';
            } else if (['text-align', 'text-align-last'].includes(propName)) {
              guidance = '/* Valid: left, right, center, justify, start, end */';
            } else if (['vertical-align'].includes(propName)) {
              guidance = '/* Valid: baseline, top, middle, bottom, sub, super, text-top, text-bottom */';
            }
            
            contextualSnippet = `/* Your CSS: */\n${errorLine}\n\n${guidance}`;
          }
        }
        // For color/colour errors, show the fix
        else if (rawMessage.toLowerCase().includes('colour')) {
          if (errorLine) {
            const fixed = errorLine.replace(/colour/gi, 'color');
            contextualSnippet = `/* Original: */\n${errorLine}\n\n/* Fixed: */\n${fixed}`;
          }
        }
        // Default: show context if we have it
        else if (!contextualSnippet && userCode) {
          contextualSnippet = `/* Context around line ${lineNumber}: */\n${userCode}`;
        }
      }
      
      return {
        title: pattern.title,
        explanation: pattern.explanation,
        fix: pattern.fix,
        snippet: contextualSnippet
      };
    }
  }
  
  // Fallback for unknown messages - provide context if available
  let fallbackSnippet = undefined;
  if (userCode) {
    fallbackSnippet = `/* Code context: */\n${userCode}`;
  } else if (context) {
    fallbackSnippet = `/* Context: */\n${context}`;
  }
  
  return {
    title: "CSS Validation Issue",
    explanation: "The validator found an issue with your CSS code.",
    fix: "Review the error message and check the CSS specification for guidance.",
    snippet: fallbackSnippet
  };
}
