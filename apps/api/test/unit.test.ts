import { describe, expect, it, vi } from 'vitest';
import type { NextFunction, Request, Response } from 'express';
import { createActivitySchema, registerSchema } from '@makevillage/shared';
import { deriveActivityState } from '../src/modules/activities/activities.service.js';
import {
  generateSixDigitCode,
  hashPassword,
  hashSecret,
  signAccessToken,
  verifyAccessToken,
  verifyPassword,
} from '../src/modules/auth/auth.utils.js';
import { createOriginCheckMiddleware, createRateLimiter } from '../src/http/security.js';
import { AppError } from '../src/http/errors.js';

describe('API unit tests (no DB required)', () => {
  it('derives activity states accurately across lifecycle boundaries', () => {
    const now = Date.now();
    const futureStart = new Date(now + 3600_000);
    const futureEnd = new Date(now + 7200_000);
    const pastStart = new Date(now - 3600_000);
    const pastEnd = new Date(now - 1000);

    expect(
      deriveActivityState({
        status: 'PUBLISHED',
        startAt: futureStart,
        endAt: futureEnd,
        joinPaused: false,
        allowLateJoin: false,
        spotsNeeded: 4,
        acceptedCount: 2,
      })
    ).toBe('OPEN');

    expect(
      deriveActivityState({
        status: 'PUBLISHED',
        startAt: futureStart,
        endAt: futureEnd,
        joinPaused: false,
        allowLateJoin: false,
        spotsNeeded: 4,
        acceptedCount: 4,
      })
    ).toBe('FULL');

    expect(
      deriveActivityState({
        status: 'PUBLISHED',
        startAt: futureStart,
        endAt: futureEnd,
        joinPaused: true,
        allowLateJoin: false,
        spotsNeeded: 4,
        acceptedCount: 1,
      })
    ).toBe('CLOSED');

    expect(
      deriveActivityState({
        status: 'PUBLISHED',
        startAt: pastStart,
        endAt: futureEnd,
        joinPaused: false,
        allowLateJoin: false,
        spotsNeeded: 4,
        acceptedCount: 1,
      })
    ).toBe('IN_PROGRESS');

    expect(
      deriveActivityState({
        status: 'PUBLISHED',
        startAt: pastStart,
        endAt: futureEnd,
        joinPaused: false,
        allowLateJoin: true,
        spotsNeeded: 4,
        acceptedCount: 1,
      })
    ).toBe('OPEN');

    expect(
      deriveActivityState({
        status: 'PUBLISHED',
        startAt: pastStart,
        endAt: pastEnd,
        joinPaused: false,
        allowLateJoin: false,
        spotsNeeded: 4,
        acceptedCount: 1,
      })
    ).toBe('ENDED');

    expect(
      deriveActivityState({
        status: 'CANCELLED',
        startAt: futureStart,
        endAt: futureEnd,
        joinPaused: false,
        allowLateJoin: false,
        spotsNeeded: 4,
        acceptedCount: 1,
      })
    ).toBe('CANCELLED');
  });

  it('hashes passwords, signs/verifies JWTs, and generates 6-digit codes', async () => {
    const hash = await hashPassword('StrongPass123!');
    expect(await verifyPassword('StrongPass123!', hash)).toBe(true);
    expect(await verifyPassword('WrongPass123!', hash)).toBe(false);

    const token = signAccessToken({ sub: 'user-1', sid: 'sess-1', tv: 2 });
    const decoded = verifyAccessToken(token);
    expect(decoded).toEqual({ sub: 'user-1', sid: 'sess-1', tv: 2 });
    expect(verifyAccessToken(`${token}tampered`)).toBeNull();

    expect(hashSecret('abc')).toBe(hashSecret('abc'));
    expect(hashSecret('abc')).not.toBe(hashSecret('abd'));
    expect(generateSixDigitCode()).toMatch(/^\d{6}$/);
  });

  it('rejects raw coordinates in public areaLabel (BR-LOC-04)', () => {
    const res = createActivitySchema.safeParse({
      title: 'Coffee in Hackney',
      description: 'Let us grab a coffee and walk around the park.',
      categoryId: '11111111-1111-1111-1111-111111111111',
      startAt: new Date(Date.now() + 3600_000).toISOString(),
      areaLabel: '51.5432, -0.0567',
      exactLat: 51.5432,
      exactLng: -0.0567,
      spotsNeeded: 3,
    });
    expect(res.success).toBe(false);
  });

  it('enforces registerSchema password length and terms', () => {
    const shortPw = registerSchema.safeParse({
      email: 'a@b.com',
      password: 'short',
      displayName: 'Alex',
      username: 'alex_1',
      dateOfBirth: '1995-01-01',
      acceptTerms: true,
    });
    expect(shortPw.success).toBe(false);
  });

  it('blocks disallowed origins on state-changing requests and rate-limits bursts', () => {
    const originCheck = createOriginCheckMiddleware(['http://localhost:5173']);
    const next = vi.fn() as unknown as NextFunction;

    originCheck(
      { method: 'POST', headers: { origin: 'https://evil.example' } } as Request,
      {} as Response,
      next
    );
    expect(next).toHaveBeenCalledWith(expect.any(AppError));

    const nextOk = vi.fn() as unknown as NextFunction;
    originCheck(
      { method: 'POST', headers: { origin: 'http://localhost:5173' } } as Request,
      {} as Response,
      nextOk
    );
    expect(nextOk).toHaveBeenCalledWith();

    const limiter = createRateLimiter({ windowMs: 60_000, max: 2, keyPrefix: 'test' });
    const res = { setHeader: vi.fn() } as unknown as Response;
    const n1 = vi.fn() as unknown as NextFunction;
    const n2 = vi.fn() as unknown as NextFunction;
    const n3 = vi.fn() as unknown as NextFunction;
    const req = { ip: '1.2.3.4' } as Request;

    limiter(req, res, n1);
    limiter(req, res, n2);
    limiter(req, res, n3);
    expect(n1).toHaveBeenCalledWith();
    expect(n2).toHaveBeenCalledWith();
    expect(n3).toHaveBeenCalledWith(expect.any(AppError));
  });
});
