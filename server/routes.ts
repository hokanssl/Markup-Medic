import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { validateHtml } from "./validators/html";
import { validateCss } from "./validators/css";
import { rateLimiter } from "./middleware/rateLimit";
import { errorHandler } from "./middleware/error";
import { 
  validateHtmlSchema, 
  validateCssSchema, 
  validateBothSchema,
  type ValidateHtmlRequest,
  type ValidateCssRequest,
  type ValidateBothRequest
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Apply rate limiting to validation endpoints
  app.use('/api/validate', rateLimiter.middleware);

  // HTML validation endpoint
  app.post('/api/validate/html', async (req, res, next) => {
    try {
      const { inputHtml }: ValidateHtmlRequest = validateHtmlSchema.parse(req.body);
      
      const result = await validateHtml(inputHtml);
      
      // Store in history
      await storage.addHistoryItem({
        timestamp: Date.now(),
        mode: 'html',
        counts: result.counts,
        totalIssues: result.issues.length
      });
      
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  // CSS validation endpoint
  app.post('/api/validate/css', async (req, res, next) => {
    try {
      const { inputCss }: ValidateCssRequest = validateCssSchema.parse(req.body);
      
      const result = await validateCss(inputCss);
      
      // Store in history
      await storage.addHistoryItem({
        timestamp: Date.now(),
        mode: 'css',
        counts: result.counts,
        totalIssues: result.issues.length
      });
      
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  // Both validation endpoint
  app.post('/api/validate/both', async (req, res, next) => {
    try {
      const { inputHtml }: ValidateBothRequest = validateBothSchema.parse(req.body);
      
      // Extract CSS from <style> tags
      const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
      const cssMatches = inputHtml.matchAll(styleRegex);
      const cssContent = Array.from(cssMatches)
        .map(match => match[1])
        .join('\n');
      
      // Validate both in parallel
      const [htmlResult, cssResult] = await Promise.all([
        validateHtml(inputHtml),
        cssContent.trim() ? validateCss(cssContent) : Promise.resolve({ issues: [], counts: { errors: 0, warnings: 0, info: 0 } })
      ]);
      
      // Store in history with combined counts
      const combinedCounts = {
        errors: htmlResult.counts.errors + cssResult.counts.errors,
        warnings: htmlResult.counts.warnings + cssResult.counts.warnings,
        info: htmlResult.counts.info + cssResult.counts.info
      };
      
      await storage.addHistoryItem({
        timestamp: Date.now(),
        mode: 'both',
        counts: combinedCounts,
        totalIssues: htmlResult.issues.length + cssResult.issues.length
      });
      
      res.json({
        html: htmlResult,
        css: cssResult
      });
    } catch (error) {
      next(error);
    }
  });

  // History endpoint
  app.get('/api/history', async (req, res, next) => {
    try {
      const history = await storage.getRecentHistory(3);
      res.json(history);
    } catch (error) {
      next(error);
    }
  });

  // Error handling middleware
  app.use(errorHandler);

  const httpServer = createServer(app);
  return httpServer;
}
