import { apiRequest } from "./queryClient";
import { 
  ValidationResult, 
  BothValidationResult, 
  HistoryItem,
  type ValidateHtmlRequest,
  type ValidateCssRequest,
  type ValidateBothRequest 
} from "./types";

export const validateHtml = async (inputHtml: string): Promise<ValidationResult> => {
  const response = await apiRequest('POST', '/api/validate/html', { inputHtml });
  return await response.json();
};

export const validateCss = async (inputCss: string): Promise<ValidationResult> => {
  const response = await apiRequest('POST', '/api/validate/css', { inputCss });
  return await response.json();
};

export const validateBoth = async (inputHtml: string, inputCss: string): Promise<BothValidationResult> => {
  const response = await apiRequest('POST', '/api/validate/both', { inputHtml, inputCss });
  return await response.json();
};

export const getHistory = async (): Promise<HistoryItem[]> => {
  const response = await apiRequest('GET', '/api/history');
  return await response.json();
};
