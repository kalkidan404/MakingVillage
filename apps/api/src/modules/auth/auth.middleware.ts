import type { NextFunction, Request, Response } from 'express';
import { ERROR_CODES } from '@makevillage/shared';
import { AppError } from '../../http/errors.js';
import { prisma } from '../../platform/db.js';
import { ACCESS_COOKIE, verifyAccessToken } from './auth.utils.js';

async function resolveUserFromRequest(req: Request) {
  let token = req.cookies?.[ACCESS_COOKIE] as string | undefined;
  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.slice(7);
  }
  if (!token) return null;

  const payload = verifyAccessToken(token);
  if (!payload) return null;

  const session = await prisma.session.findUnique({
    where: { id: payload.sid },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          status: true,
          tokenVersion: true,
        },
      },
    },
  });

  if (
    !session ||
    session.revokedAt !== null ||
    session.expiresAt < new Date() ||
    session.user.status === 'DELETED' ||
    session.user.tokenVersion !== payload.tv
  ) {
    return null;
  }

  return {
    id: session.user.id,
    sessionId: session.id,
    email: session.user.email,
    status: session.user.status,
  };
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const user = await resolveUserFromRequest(req);
    if (user) req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const user = await resolveUserFromRequest(req);
    if (!user) {
      next(AppError.unauthenticated());
      return;
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireVerified(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    next(AppError.unauthenticated());
    return;
  }
  if (req.user.status !== 'ACTIVE') {
    next(new AppError(ERROR_CODES.EMAIL_UNVERIFIED, 403, 'Please verify your email address first'));
    return;
  }
  next();
}
