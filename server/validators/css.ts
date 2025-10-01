import { NormalizedIssue, ValidationResult } from "@shared/schema";
import { translateCss } from "../translator";

interface CSSError {
  line: string;
  message: string;
  type: string;
  context?: string;
  skippedstring?: string;
}

interface CSSWarning {
  line: string;
  message: string;
  level: string;
}

interface CSSResponse {
  cssvalidation: {
    errors: CSSError[];
    warnings: CSSWarning[];
  };
}

export async function validateCss(cssContent: string): Promise<ValidationResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

  try {
    let attempt = 0;
    const maxAttempts = 3;
    
    while (attempt < maxAttempts) {
      try {
        const encodedCss = encodeURIComponent(cssContent);
        const url = `https://jigsaw.w3.org/css-validator/validator?text=${encodedCss}&profile=css3svg&output=json`;
        
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'User-Agent': 'Markup Medic Validator/1.0'
          },
          signal: controller.signal
        });

        if (!response.ok) {
          if (response.status === 429 || response.status >= 500) {
            // Retry for rate limits and server errors
            attempt++;
            if (attempt < maxAttempts) {
              const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
              await new Promise(resolve => setTimeout(resolve, delay));
              continue;
            }
          }
          throw new Error(`CSS Validator API error: ${response.status}`);
        }

        const data: CSSResponse = await response.json();
        clearTimeout(timeoutId);
        
        return processCssResponse(data, cssContent);
      } catch (error: any) {
        attempt++;
        if (attempt >= maxAttempts) {
          throw error;
        }
        
        // Exponential backoff for retries
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw new Error('Max retry attempts reached');
  } finally {
    clearTimeout(timeoutId);
  }
}

function processCssResponse(data: CSSResponse, cssContent: string): ValidationResult {
  const issues: NormalizedIssue[] = [];
  const counts = { errors: 0, warnings: 0, info: 0 };
  
  // Split CSS into lines for context extraction
  const cssLines = cssContent.split('\n');

  // Process errors (handle cases where errors might not be an array)
  const errors = Array.isArray(data.cssvalidation.errors) ? data.cssvalidation.errors : [];
  for (const error of errors) {
    const location = {
      line: parseInt(error.line) || undefined,
      col: undefined // CSS validator doesn't provide column info
    };

    const translated = translateCss({ ...error, type: 'error' }, cssLines, location.line);
    
    issues.push({
      severity: 'error',
      location,
      rawMessage: error.message,
      friendlyTitle: translated.title,
      explanation: translated.explanation,
      fix: translated.fix,
      snippet: translated.snippet
    });

    counts.errors++;
  }

  // Process warnings (handle cases where warnings might not be an array)
  const warnings = Array.isArray(data.cssvalidation.warnings) ? data.cssvalidation.warnings : [];
  for (const warning of warnings) {
    const location = {
      line: parseInt(warning.line) || undefined,
      col: undefined
    };

    const translated = translateCss({ ...warning, type: 'warning' }, cssLines, location.line);
    
    issues.push({
      severity: 'warning',
      location,
      rawMessage: warning.message,
      friendlyTitle: translated.title,
      explanation: translated.explanation,
      fix: translated.fix,
      snippet: translated.snippet
    });

    counts.warnings++;
  }

  return { issues, counts };
}
