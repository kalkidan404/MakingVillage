import type { NextFunction, Request, Response } from 'express';
import { ERROR_CODES } from '@makevillage/shared';
import { AppError } from './errors.js';

interface Bucket {
  count: number;
  resetAt: number;
}

export function createRateLimiter(options: { windowMs: number; max: number; keyPrefix: string }) {
  const buckets = new Map<string, Bucket>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const ip = req.ip || 'unknown';
    const key = `${options.keyPrefix}:${ip}`;
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    if (existing.count >= options.max) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      next(new AppError(ERROR_CODES.RATE_LIMITED, 429, 'Too many requests, please try again later'));
      return;
    }

    existing.count += 1;
    next();
  };
}

export function createOriginCheckMiddleware(allowedOrigins: string[]) {
  const allowed = new Set(allowedOrigins.map((o) => o.trim()).filter(Boolean));

  return (req: Request, _res: Response, next: NextFunction) => {
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
      next();
      return;
    }
    const origin = req.headers.origin;
    if (origin && !allowed.has(origin)) {
      next(new AppError(ERROR_CODES.CSRF, 403, 'Origin not allowed'));
      return;
    }
    next();
  };
}
