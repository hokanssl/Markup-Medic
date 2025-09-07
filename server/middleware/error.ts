import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction): void {
  console.error("Error occurred:", err);

  // Zod validation errors
  if (err instanceof ZodError) {
    const errors = err.errors.map(error => ({
      field: error.path.join('.'),
      message: error.message
    }));
    
    res.status(400).json({
      message: "Validation failed",
      errors
    });
    return;
  }

  // Rate limit errors (already handled by middleware, but just in case)
  if (err.status === 429) {
    res.status(429).json({
      message: "Too many requests",
      retryAfter: err.retryAfter
    });
    return;
  }

  // Network/API errors
  if (err.code === 'ENOTFOUND' || err.code === 'ECONNREFUSED') {
    res.status(503).json({
      message: "Validation service temporarily unavailable. Please try again later."
    });
    return;
  }

  // Timeout errors
  if (err.code === 'TIMEOUT' || err.name === 'TimeoutError') {
    res.status(504).json({
      message: "Validation request timed out. Please try again with smaller input."
    });
    return;
  }

  // Default error
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  
  res.status(status).json({ message });
}
