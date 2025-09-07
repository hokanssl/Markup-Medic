import { htmlTranslationMap } from './htmlMap.js';
import { cssTranslationMap } from './cssMap.js';

export interface TranslatedMessage {
  title: string;
  explanation: string;
  fix: string;
  snippet?: string;
}

export function translateHtml(message: any): TranslatedMessage {
  const rawMessage = message.message || '';
  
  // Try to match against known patterns
  for (const pattern of htmlTranslationMap) {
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
    title: "HTML Validation Issue",
    explanation: "The validator found an issue with your HTML code.",
    fix: "Review the error message and check the HTML specification for guidance.",
    snippet: undefined
  };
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
