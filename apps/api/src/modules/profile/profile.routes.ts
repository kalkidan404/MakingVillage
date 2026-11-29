import { Router } from 'express';
import {
  ERROR_CODES,
  homeAreaSchema,
  snapToGrid,
  updateProfileSchema,
  updateSettingsSchema,
} from '@makevillage/shared';
import { AppError } from '../../http/errors.js';
import { validateBody } from '../../http/middleware.js';
import { prisma } from '../../platform/db.js';
import { requireAuth } from '../auth/auth.middleware.js';
import { getMePayload } from '../auth/auth.service.js';

export const profileRouter = Router();

profileRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const me = await getMePayload(req.user!.id);
    res.json(me);
  } catch (err) {
    next(err);
  }
});

profileRouter.patch(
  '/me/profile',
  requireAuth,
  validateBody(updateProfileSchema),
  async (req, res, next) => {
    try {
      const userId = req.user!.id;
      const { username, ...rest } = req.body;

      if (username) {
        const conflict = await prisma.profile.findFirst({
          where: { username, userId: { not: userId } },
        });
        if (conflict) {
          throw AppError.conflict(ERROR_CODES.USERNAME_TAKEN, 'That username is already taken');
        }
      }

      await prisma.profile.update({
        where: { userId },
        data: {
          ...rest,
          ...(username ? { username } : {}),
        },
      });

      const me = await getMePayload(userId);
      res.json(me);
    } catch (err) {
      next(err);
    }
  }
);

profileRouter.get('/me/settings', requireAuth, async (req, res, next) => {
  try {
    const me = await getMePayload(req.user!.id);
    res.json(me.settings);
  } catch (err) {
    next(err);
  }
});

profileRouter.patch(
  '/me/settings',
  requireAuth,
  validateBody(updateSettingsSchema),
  async (req, res, next) => {
    try {
      const userId = req.user!.id;
      const { categoryIds, ...settingsData } = req.body;

      await prisma.$transaction(async (tx) => {
        await tx.userSettings.update({
          where: { userId },
          data: settingsData,
        });

        if (Array.isArray(categoryIds)) {
          await tx.categorySubscription.deleteMany({ where: { userId } });
          if (categoryIds.length > 0) {
            await tx.categorySubscription.createMany({
              data: categoryIds.map((categoryId: string) => ({ userId, categoryId })),
              skipDuplicates: true,
            });
          }
        }
      });

      const me = await getMePayload(userId);
      res.json(me.settings);
    } catch (err) {
      next(err);
    }
  }
);

profileRouter.put(
  '/me/settings/home-area',
  requireAuth,
  validateBody(homeAreaSchema),
  async (req, res, next) => {
    try {
      const userId = req.user!.id;
      const snapped = snapToGrid(req.body.lat, req.body.lng);

      await prisma.userSettings.update({
        where: { userId },
        data: {
          homeLabel: req.body.label,
          homeLat: snapped.lat,
          homeLng: snapped.lng,
        },
      });

      const me = await getMePayload(userId);
      res.json(me.settings);
    } catch (err) {
      next(err);
    }
  }
);

profileRouter.get('/users/:username', async (req, res, next) => {
  try {
    const profile = await prisma.profile.findUnique({
      where: { username: req.params.username.toLowerCase() },
      include: {
        user: {
          select: {
            id: true,
            createdAt: true,
            status: true,
            _count: {
              select: {
                hostedActivities: { where: { status: 'COMPLETED' } },
              },
            },
          },
        },
      },
    });

    if (!profile || profile.user.status === 'DELETED') {
      throw AppError.notFound('User not found');
    }

    const upcomingHosted = await prisma.activity.findMany({
      where: {
        hostId: profile.userId,
        status: 'PUBLISHED',
        endAt: { gt: new Date() },
      },
      orderBy: { startAt: 'asc' },
      take: 6,
      include: {
        category: true,
      },
    });

    res.json({
      id: profile.userId,
      displayName: profile.displayName,
      username: profile.username,
      bio: profile.bio,
      avatarUrl: profile.avatarUrl,
      interests: profile.interests,
      gender: profile.genderVisibility === 'ON_PROFILE' ? profile.gender : null,
      memberSince: profile.user.createdAt.toISOString(),
      completedCount: profile.user._count.hostedActivities,
      upcomingHosted: upcomingHosted.map((a) => ({
        id: a.id,
        title: a.title,
        category: a.category,
        startAt: a.startAt.toISOString(),
        endAt: a.endAt.toISOString(),
        areaLabel: a.areaLabel,
        spotsLeft: Math.max(0, a.spotsNeeded - a.acceptedCount),
        coverUrl: a.coverUrl,
      })),
    });
  } catch (err) {
    next(err);
  }
});
