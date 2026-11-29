import crypto from 'node:crypto';
import {
  ERROR_CODES,
  isAtLeast18,
  type ChangePasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput,
  type VerifyEmailInput,
} from '@makevillage/shared';
import { env } from '../../config/env.js';
import { AppError } from '../../http/errors.js';
import { prisma } from '../../platform/db.js';
import { logger } from '../../platform/logger.js';
import {
  generateRefreshToken,
  generateSixDigitCode,
  hashPassword,
  hashSecret,
  signAccessToken,
  verifyPassword,
} from './auth.utils.js';

export async function getMePayload(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      settings: {
        include: {
          user: {
            select: {
              categorySubscriptions: { select: { categoryId: true } },
            },
          },
        },
      },
      _count: {
        select: {
          notifications: { where: { readAt: null } },
        },
      },
    },
  });

  if (!user || user.status === 'DELETED') {
    throw AppError.unauthenticated();
  }

  return {
    id: user.id,
    email: user.email,
    status: user.status,
    createdAt: user.createdAt.toISOString(),
    profile: user.profile
      ? {
          userId: user.profile.userId,
          displayName: user.profile.displayName,
          username: user.profile.username,
          bio: user.profile.bio,
          avatarUrl: user.profile.avatarUrl,
          interests: user.profile.interests,
          gender: user.profile.gender,
          genderSelfText: user.profile.genderSelfText,
          genderVisibility: user.profile.genderVisibility,
        }
      : null,
    settings: user.settings
      ? {
          theme: user.settings.theme,
          homeLabel: user.settings.homeLabel,
          homeLat: user.settings.homeLat,
          homeLng: user.settings.homeLng,
          radiusKm: user.settings.radiusKm,
          nearbyEnabled: user.settings.nearbyEnabled,
          nearbyAllCategories: user.settings.nearbyAllCategories,
          emailActivityUpdates: user.settings.emailActivityUpdates,
          categoryIds: user.settings.user.categorySubscriptions.map((c) => c.categoryId),
        }
      : null,
    unreadNotifications: user._count.notifications,
  };
}

async function createSessionForUser(userId: string, tokenVersion: number, userAgent?: string) {
  const refreshToken = generateRefreshToken();
  const refreshTokenHash = hashSecret(refreshToken);
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const session = await prisma.session.create({
    data: {
      userId,
      familyId: crypto.randomUUID(),
      refreshTokenHash,
      expiresAt,
      userAgent: userAgent?.slice(0, 255) ?? null,
    },
  });

  const accessToken = signAccessToken({
    sub: userId,
    sid: session.id,
    tv: tokenVersion,
  });

  return { accessToken, refreshToken };
}

export async function registerUser(input: RegisterInput) {
  if (!isAtLeast18(input.dateOfBirth)) {
    throw new AppError(
      ERROR_CODES.UNDER_AGE,
      422,
      'You must be at least 18 years old to create a MakeVillage account'
    );
  }

  const existingEmail = await prisma.user.findUnique({ where: { email: input.email } });
  if (existingEmail && existingEmail.status !== 'DELETED') {
    throw AppError.conflict(ERROR_CODES.EMAIL_TAKEN, 'An account with this email already exists');
  }

  const existingUsername = await prisma.profile.findUnique({
    where: { username: input.username },
  });
  if (existingUsername) {
    throw AppError.conflict(ERROR_CODES.USERNAME_TAKEN, 'That username is already taken');
  }

  const passwordHash = await hashPassword(input.password);
  const code = generateSixDigitCode();
  const emailHash = hashSecret(input.email);
  const codeHash = hashSecret(code);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        status: 'PENDING_VERIFICATION',
        dateOfBirth: new Date(input.dateOfBirth),
        termsAcceptedAt: new Date(),
        profile: {
          create: {
            displayName: input.displayName,
            username: input.username,
          },
        },
        settings: {
          create: {
            theme: 'SYSTEM',
            radiusKm: 10,
          },
        },
      },
    });

    await tx.authCode.create({
      data: {
        userId: created.id,
        emailHash,
        purpose: 'VERIFY',
        codeHash,
        expiresAt,
      },
    });

    return created;
  });

  logger.info({ userId: user.id, devCode: env.NODE_ENV !== 'production' ? code : undefined }, 'Verification code issued');

  return {
    status: 'verification_sent' as const,
    email: user.email,
    ...(env.NODE_ENV !== 'production' ? { devCode: code } : {}),
  };
}

export async function verifyEmailCode(input: VerifyEmailInput, userAgent?: string) {
  const emailHash = hashSecret(input.email);
  const authCode = await prisma.authCode.findFirst({
    where: {
      emailHash,
      purpose: 'VERIFY',
      consumedAt: null,
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!authCode) {
    throw new AppError(ERROR_CODES.CODE_INVALID, 400, 'Invalid or missing verification code');
  }

  if (authCode.expiresAt < new Date()) {
    throw new AppError(ERROR_CODES.CODE_EXPIRED, 400, 'Verification code has expired');
  }

  if (authCode.attempts >= 5) {
    throw new AppError(ERROR_CODES.CODE_EXPIRED, 400, 'Too many attempts; please request a new code');
  }

  const expectedHash = hashSecret(input.code);
  if (expectedHash !== authCode.codeHash) {
    await prisma.authCode.update({
      where: { id: authCode.id },
      data: { attempts: { increment: 1 } },
    });
    throw new AppError(ERROR_CODES.CODE_INVALID, 400, 'Invalid verification code');
  }

  const user = await prisma.$transaction(async (tx) => {
    await tx.authCode.update({
      where: { id: authCode.id },
      data: { consumedAt: new Date() },
    });
    return tx.user.update({
      where: { email: input.email },
      data: {
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
      },
    });
  });

  const tokens = await createSessionForUser(user.id, user.tokenVersion, userAgent);
  const me = await getMePayload(user.id);
  return { user: me, tokens };
}

export async function resendVerificationCode(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.status !== 'PENDING_VERIFICATION') {
    return { status: 'verification_sent' as const };
  }

  const code = generateSixDigitCode();
  await prisma.authCode.create({
    data: {
      userId: user.id,
      emailHash: hashSecret(email),
      purpose: 'VERIFY',
      codeHash: hashSecret(code),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  logger.info({ userId: user.id, devCode: env.NODE_ENV !== 'production' ? code : undefined }, 'Verification code resent');

  return {
    status: 'verification_sent' as const,
    ...(env.NODE_ENV !== 'production' ? { devCode: code } : {}),
  };
}

export async function loginUser(input: LoginInput, userAgent?: string) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || user.status === 'DELETED') {
    throw new AppError(ERROR_CODES.BAD_CREDENTIALS, 401, 'Invalid email or password');
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError(ERROR_CODES.BAD_CREDENTIALS, 401, 'Invalid email or password');
  }

  if (user.status === 'PENDING_VERIFICATION') {
    throw new AppError(
      ERROR_CODES.EMAIL_UNVERIFIED,
      403,
      'Please verify your email address before signing in'
    );
  }

  const tokens = await createSessionForUser(user.id, user.tokenVersion, userAgent);
  const me = await getMePayload(user.id);
  return { user: me, tokens };
}

export async function refreshUserSession(rawRefreshToken: string | undefined, userAgent?: string) {
  if (!rawRefreshToken) {
    throw AppError.unauthenticated('Missing refresh token');
  }

  const refreshTokenHash = hashSecret(rawRefreshToken);
  const existing = await prisma.session.findUnique({
    where: { refreshTokenHash },
    include: { user: true },
  });

  if (!existing) {
    throw AppError.unauthenticated('Invalid refresh token');
  }

  if (existing.revokedAt !== null || existing.rotatedAt !== null) {
    await prisma.session.updateMany({
      where: { familyId: existing.familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw AppError.unauthenticated('Session revoked due to token reuse');
  }

  if (existing.expiresAt < new Date() || existing.user.status === 'DELETED') {
    throw AppError.unauthenticated('Session expired');
  }

  const nextRefresh = generateRefreshToken();
  const nextRefreshHash = hashSecret(nextRefresh);

  const nextSession = await prisma.$transaction(async (tx) => {
    await tx.session.update({
      where: { id: existing.id },
      data: { rotatedAt: new Date(), lastUsedAt: new Date() },
    });
    return tx.session.create({
      data: {
        userId: existing.userId,
        familyId: existing.familyId,
        refreshTokenHash: nextRefreshHash,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        userAgent: userAgent?.slice(0, 255) ?? existing.userAgent,
      },
    });
  });

  const accessToken = signAccessToken({
    sub: existing.userId,
    sid: nextSession.id,
    tv: existing.user.tokenVersion,
  });

  const me = await getMePayload(existing.userId);
  return { user: me, tokens: { accessToken, refreshToken: nextRefresh } };
}

export async function logoutSession(sessionId: string) {
  await prisma.session.updateMany({
    where: { id: sessionId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.status === 'DELETED') {
    return { status: 'reset_sent' as const };
  }

  const code = generateSixDigitCode();
  await prisma.authCode.create({
    data: {
      userId: user.id,
      emailHash: hashSecret(email),
      purpose: 'RESET',
      codeHash: hashSecret(code),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    },
  });

  return {
    status: 'reset_sent' as const,
    ...(env.NODE_ENV !== 'production' ? { devCode: code } : {}),
  };
}

export async function resetPasswordWithCode(input: ResetPasswordInput) {
  const emailHash = hashSecret(input.email);
  const authCode = await prisma.authCode.findFirst({
    where: { emailHash, purpose: 'RESET', consumedAt: null },
    orderBy: { createdAt: 'desc' },
  });

  if (!authCode || authCode.expiresAt < new Date() || authCode.attempts >= 5) {
    throw new AppError(ERROR_CODES.CODE_EXPIRED, 400, 'Reset code is invalid or expired');
  }

  if (hashSecret(input.code) !== authCode.codeHash) {
    await prisma.authCode.update({
      where: { id: authCode.id },
      data: { attempts: { increment: 1 } },
    });
    throw new AppError(ERROR_CODES.CODE_INVALID, 400, 'Invalid reset code');
  }

  const passwordHash = await hashPassword(input.newPassword);

  await prisma.$transaction(async (tx) => {
    await tx.authCode.update({
      where: { id: authCode.id },
      data: { consumedAt: new Date() },
    });
    const user = await tx.user.update({
      where: { email: input.email },
      data: {
        passwordHash,
        tokenVersion: { increment: 1 },
      },
    });
    await tx.session.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  });

  return { status: 'password_reset' as const };
}

export async function changePassword(
  userId: string,
  currentSessionId: string,
  input: ChangePasswordInput
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw AppError.unauthenticated();

  const valid = await verifyPassword(input.currentPassword, user.passwordHash);
  if (!valid) {
    throw new AppError(ERROR_CODES.BAD_CREDENTIALS, 400, 'Current password is incorrect');
  }

  const passwordHash = await hashPassword(input.newPassword);
  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { passwordHash, tokenVersion: { increment: 1 } },
    });
    await tx.session.updateMany({
      where: { userId, id: { not: currentSessionId }, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  });

  const updatedUser = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const accessToken = signAccessToken({
    sub: userId,
    sid: currentSessionId,
    tv: updatedUser.tokenVersion,
  });

  return { accessToken };
}
