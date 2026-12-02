import { Router } from 'express';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendCodeSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '@makevillage/shared';
import { validateBody } from '../../http/middleware.js';
import { requireAuth, optionalAuth } from './auth.middleware.js';
import { createRateLimiter } from '../../http/security.js';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clearAuthCookies,
  setAuthCookies,
} from './auth.utils.js';
import {
  changePassword,
  loginUser,
  logoutSession,
  refreshUserSession,
  registerUser,
  requestPasswordReset,
  resendVerificationCode,
  resetPasswordWithCode,
  verifyEmailCode,
} from './auth.service.js';
import { env } from '../../config/env.js';

export const authRouter = Router();

const authWriteLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  keyPrefix: 'auth',
});

authRouter.post('/register', authWriteLimiter, validateBody(registerSchema), async (req, res, next) => {
  try {
    const result = await registerUser(req.body);
    res.status(202).json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.post('/verify', authWriteLimiter, validateBody(verifyEmailSchema), async (req, res, next) => {
  try {
    const { user, tokens } = await verifyEmailCode(req.body, req.headers['user-agent']);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/resend-code', authWriteLimiter, validateBody(resendCodeSchema), async (req, res, next) => {
  try {
    const result = await resendVerificationCode(req.body.email);
    res.status(202).json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', authWriteLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const { user, tokens } = await loginUser(req.body, req.headers['user-agent']);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/refresh', async (req, res, next) => {
  try {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    const { user, tokens } = await refreshUserSession(rawRefresh, req.headers['user-agent']);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    res.json({ user });
  } catch (err) {
    clearAuthCookies(res);
    next(err);
  }
});

authRouter.post('/logout', optionalAuth, async (req, res, next) => {
  try {
    if (req.user) {
      await logoutSession(req.user.sessionId);
    }
    clearAuthCookies(res);
    res.json({ status: 'logged_out' });
  } catch (err) {
    clearAuthCookies(res);
    next(err);
  }
});

authRouter.post('/password/forgot', authWriteLimiter, validateBody(forgotPasswordSchema), async (req, res, next) => {
  try {
    const result = await requestPasswordReset(req.body.email);
    res.status(202).json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.post('/password/reset', authWriteLimiter, validateBody(resetPasswordSchema), async (req, res, next) => {
  try {
    const result = await resetPasswordWithCode(req.body);
    clearAuthCookies(res);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

authRouter.post(
  '/password/change',
  authWriteLimiter,
  requireAuth,
  validateBody(changePasswordSchema),
  async (req, res, next) => {
    try {
      const { accessToken } = await changePassword(req.user!.id, req.user!.sessionId, req.body);
      res.cookie(ACCESS_COOKIE, accessToken, {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: 'lax',
        path: '/',
        maxAge: 15 * 60 * 1000,
      });
      res.json({ status: 'password_changed' });
    } catch (err) {
      next(err);
    }
  }
);
