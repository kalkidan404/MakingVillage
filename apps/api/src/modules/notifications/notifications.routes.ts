import { Router } from 'express';
import { markNotificationsReadSchema } from '@makevillage/shared';
import { validateBody } from '../../http/middleware.js';
import { prisma } from '../../platform/db.js';
import { requireAuth } from '../auth/auth.middleware.js';

export const notificationsRouter = Router();

notificationsRouter.get('/notifications', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const items = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        actor: { include: { profile: { select: { displayName: true, avatarUrl: true } } } },
        activity: { select: { id: true, title: true } },
      },
    });

    const unreadCount = await prisma.notification.count({
      where: { userId, readAt: null },
    });

    res.json({
      items: items.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        body: n.body,
        activityId: n.activityId,
        activityTitle: n.activity?.title ?? null,
        actorName: n.actor?.profile?.displayName ?? null,
        actorAvatarUrl: n.actor?.profile?.avatarUrl ?? null,
        readAt: n.readAt?.toISOString() ?? null,
        createdAt: n.createdAt.toISOString(),
      })),
      unreadCount,
    });
  } catch (err) {
    next(err);
  }
});

notificationsRouter.post(
  '/notifications/read',
  requireAuth,
  validateBody(markNotificationsReadSchema),
  async (req, res, next) => {
    try {
      const userId = req.user!.id;
      const now = new Date();
      if (req.body.notificationId) {
        await prisma.notification.updateMany({
          where: { id: req.body.notificationId, userId, readAt: null },
          data: { readAt: now },
        });
      } else {
        await prisma.notification.updateMany({
          where: { userId, readAt: null },
          data: { readAt: now },
        });
      }
      res.json({ status: 'ok' });
    } catch (err) {
      next(err);
    }
  }
);
