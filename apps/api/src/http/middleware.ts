import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { ZodError, z, type ZodTypeAny } from 'zod';
import { ERROR_CODES } from '@makevillage/shared';
import { AppError } from './errors.js';
import { logger } from '../platform/logger.js';

export interface AuthUser {
  id: string;
  sessionId: string;
  email: string;
  status: string;
}

declare global {
  namespace Express {
    interface Request {
      requestId: string;
      user?: AuthUser;
    }
  }
}

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  const id = (req.headers['x-request-id'] as string | undefined) || crypto.randomUUID();
  req.requestId = id;
  res.setHeader('x-request-id', id);
  next();
}

export function validateBody<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const fields = err.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        }));
        next(AppError.validation(fields[0]?.message ?? 'Invalid input', fields));
        return;
      }
      next(err);
    }
  };
}

export function validateQuery<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse(req.query);
      (req as Request & { validatedQuery?: unknown }).validatedQuery = parsed;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const fields = err.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        }));
        next(AppError.validation(fields[0]?.message ?? 'Invalid query parameters', fields));
        return;
      }
      next(err);
    }
  };
}

const uuidParamSchema = z.string().uuid();

export function validateUuidParam(paramName = 'id') {
  return (req: Request, _res: Response, next: NextFunction) => {
    const val = req.params[paramName];
    if (!uuidParamSchema.safeParse(val).success) {
      next(AppError.badRequest(`Invalid ${paramName} format`));
      return;
    }
    next();
  };
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.status).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.fields ? { fields: err.fields } : {}),
        requestId: req.requestId,
      },
    });
    return;
  }

  logger.error({ err, requestId: req.requestId, path: req.path }, 'Unhandled error');
  res.status(500).json({
    error: {
      code: ERROR_CODES.INTERNAL,
      message: 'An unexpected error occurred',
      requestId: req.requestId,
    },
  });
}
