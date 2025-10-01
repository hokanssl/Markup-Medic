export interface ValidationLocation {
  line?: number;
  col?: number;
}

export interface NormalizedIssue {
  severity: "error" | "warning" | "info";
  location: ValidationLocation;
  rawMessage: string;
  friendlyTitle: string;
  explanation: string;
  fix: string;
  snippet?: string;
}

export interface ValidationCounts {
  errors: number;
  warnings: number;
  info: number;
}

export interface ValidationResult {
  issues: NormalizedIssue[];
  counts: ValidationCounts;
}

export interface BothValidationResult {
  html: ValidationResult;
  css: ValidationResult;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  mode: 'html' | 'css' | 'both';
  counts: ValidationCounts;
  totalIssues: number;
}

export type ValidationMode = 'html' | 'css' | 'both';
export type FilterMode = 'all' | 'errors' | 'warnings' | 'info';
export type SourceFilter = 'all' | 'html' | 'css';

export interface LocalValidationHistory {
  timestamp: number;
  mode: ValidationMode;
  htmlInput?: string;
  cssInput?: string;
  counts: ValidationCounts;
}
