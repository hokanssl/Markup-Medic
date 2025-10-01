import { NormalizedIssue, ValidationResult } from "@shared/schema";
import { translateHtml, consolidateHtmlIssues } from "../translator";

interface W3CMessage {
  type: string;
  message: string;
  extract?: string;
  lastLine?: number;
  lastColumn?: number;
  firstLine?: number;
  firstColumn?: number;
}

interface W3CResponse {
  messages: W3CMessage[];
}

export async function validateHtml(htmlContent: string): Promise<ValidationResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

  try {
    let attempt = 0;
    const maxAttempts = 3;
    
    while (attempt < maxAttempts) {
      try {
        const response = await fetch('https://validator.w3.org/nu/?out=json', {
          method: 'POST',
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'User-Agent': 'Markup Medic Validator/1.0'
          },
          body: htmlContent,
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
          throw new Error(`Validator API error: ${response.status}`);
        }

        const data: W3CResponse = await response.json();
        clearTimeout(timeoutId);
        
        return processHtmlResponse(data);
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

function processHtmlResponse(data: W3CResponse): ValidationResult {
  const issues: NormalizedIssue[] = [];
  const counts = { errors: 0, warnings: 0, info: 0 };

  // Consolidate related errors first
  const consolidatedMessages = consolidateHtmlIssues(data.messages);

  for (const message of consolidatedMessages) {
    const location = {
      line: message.lastLine || message.firstLine,
      col: message.lastColumn || message.firstColumn
    };

    const translated = translateHtml(message);
    
    // Use severity from translation if available, otherwise fall back to W3C type
    const severity = translated.severity || getSeverity(message.type);
    
    issues.push({
      severity,
      location,
      rawMessage: (message as any).originalMessages || message.message,
      friendlyTitle: translated.title,
      explanation: translated.explanation,
      fix: translated.fix,
      snippet: translated.snippet
    });

    // Increment counts based on severity
    if (severity === 'error') {
      counts.errors++;
    } else if (severity === 'warning') {
      counts.warnings++;
    } else if (severity === 'info') {
      counts.info++;
    }
  }

  return { issues, counts };
}

function getSeverity(type: string): "error" | "warning" | "info" {
  switch (type.toLowerCase()) {
    case 'error':
      return 'error';
    case 'warning':
      return 'warning';
    case 'info':
      return 'info';
    default:
      return 'error'; // Default to error for unknown types
  }
}
