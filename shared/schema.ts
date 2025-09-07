import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Validation schemas for API requests
export const validateHtmlSchema = z.object({
  inputHtml: z.string().min(1, "HTML input is required").max(204800, "Input too large (max 200KB)"),
});

export const validateCssSchema = z.object({
  inputCss: z.string().min(1, "CSS input is required").max(204800, "Input too large (max 200KB)"),
});

export const validateBothSchema = z.object({
  inputHtml: z.string().min(1, "HTML input is required").max(204800, "HTML input too large (max 200KB)"),
  inputCss: z.string().min(1, "CSS input is required").max(204800, "CSS input too large (max 200KB)"),
});

// Types for validation results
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

// Types for validation history
export interface HistoryItem {
  id: string;
  timestamp: number;
  mode: 'html' | 'css' | 'both';
  counts: ValidationCounts;
  totalIssues: number;
}

// Request/Response types
export type ValidateHtmlRequest = z.infer<typeof validateHtmlSchema>;
export type ValidateCssRequest = z.infer<typeof validateCssSchema>;
export type ValidateBothRequest = z.infer<typeof validateBothSchema>;
