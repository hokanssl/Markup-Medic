import { Request, Response, NextFunction } from "express";

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

class RateLimiter {
  private clients: Map<string, RateLimitEntry> = new Map();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests = 30, windowMs = 5 * 60 * 1000) { // 30 requests per 5 minutes
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    
    // Clean up expired entries every minute
    setInterval(() => this.cleanup(), 60 * 1000);
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [ip, entry] of Array.from(this.clients.entries())) {
      if (now > entry.resetTime) {
        this.clients.delete(ip);
      }
    }
  }

  private getClientIp(req: Request): string {
    return req.ip || req.connection.remoteAddress || req.socket.remoteAddress || 'unknown';
  }

  public middleware = (req: Request, res: Response, next: NextFunction): void => {
    const clientIp = this.getClientIp(req);
    const now = Date.now();
    
    let entry = this.clients.get(clientIp);
    
    if (!entry || now > entry.resetTime) {
      // First request or window expired
      entry = {
        count: 1,
        resetTime: now + this.windowMs
      };
      this.clients.set(clientIp, entry);
      return next();
    }
    
    if (entry.count >= this.maxRequests) {
      res.status(429).json({
        message: "Too many validation requests. Please wait before trying again.",
        retryAfter: Math.ceil((entry.resetTime - now) / 1000)
      });
      return;
    }
    
    entry.count++;
    next();
  };
}

export const rateLimiter = new RateLimiter();
