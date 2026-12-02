import { Router } from 'express';
import { joinRequestSchema, removeParticipantSchema } from '@makevillage/shared';
import { AppError } from '../../http/errors.js';
import { validateBody, validateUuidParam } from '../../http/middleware.js';
import { prisma } from '../../platform/db.js';
import { requireAuth, requireVerified } from '../auth/auth.middleware.js';
import { deriveActivityState } from '../activities/activities.service.js';
import {
  acceptRequest,
  leaveActivity,
  rejectRequest,
  removeParticipant,
  requestToJoin,
  withdrawRequest,
} from './participation.service.js';

export const participationRouter = Router();

participationRouter.param('id', (req, res, next) => validateUuidParam('id')(req, res, next));

participationRouter.post(
  '/activities/:id/join-requests',
  requireAuth,
  requireVerified,
  validateBody(joinRequestSchema),
  async (req, res, next) => {
    try {
      const participation = await requestToJoin(
        String(req.params.id),
        req.user!.id,
        req.body.note
      );
      res.status(201).json(participation);
    } catch (err) {
      next(err);
    }
  }
);

participationRouter.get('/activities/:id/join-requests', requireAuth, async (req, res, next) => {
  try {
    const activityId = String(req.params.id);
    const activity = await prisma.activity.findUnique({ where: { id: activityId } });
    if (!activity) throw AppError.notFound('Activity not found');
    if (activity.hostId !== req.user!.id) {
      throw AppError.forbidden('Only the host can view join requests');
    }

    const requests = await prisma.participation.findMany({
      where: { activityId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          include: {
            profile: true,
            _count: { select: { hostedActivities: { where: { status: 'COMPLETED' } } } },
          },
        },
      },
    });

    res.json({
      items: requests.map((r) => ({
        id: r.id,
        activityId: r.activityId,
        status: r.status,
        note: r.note,
        createdAt: r.createdAt.toISOString(),
        decidedAt: r.decidedAt?.toISOString() ?? null,
        applicant: {
          id: r.user.id,
          displayName: r.user.profile?.displayName ?? 'Member',
          username: r.user.profile?.username ?? 'member',
          avatarUrl: r.user.profile?.avatarUrl ?? null,
          bio: r.user.profile?.bio ?? null,
          gender:
            r.user.profile?.genderVisibility === 'ON_PROFILE' ? r.user.profile.gender : null,
          memberSince: r.user.createdAt.toISOString(),
          completedCount: r.user._count.hostedActivities,
        },
      })),
    });
  } catch (err) {
    next(err);
  }
});

participationRouter.get('/activities/:id/participants', requireAuth, async (req, res, next) => {
  try {
    const activityId = String(req.params.id);
    const activity = await prisma.activity.findUnique({ where: { id: activityId } });
    if (!activity) throw AppError.notFound('Activity not found');

    const isHost = activity.hostId === req.user!.id;
    if (!isHost) {
      const myPart = await prisma.participation.findUnique({
        where: { activityId_userId: { activityId, userId: req.user!.id } },
      });
      if (!myPart || myPart.status !== 'ACCEPTED') {
        throw AppError.forbidden('Only host and approved participants can view the participant list');
      }
    }

    const accepted = await prisma.participation.findMany({
      where: { activityId, status: 'ACCEPTED' },
      include: { user: { include: { profile: true } } },
      orderBy: { decidedAt: 'asc' },
    });

    res.json({
      items: accepted.map((p) => ({
        participationId: p.id,
        userId: p.user.id,
        displayName: p.user.profile?.displayName ?? 'Member',
        username: p.user.profile?.username ?? 'member',
        avatarUrl: p.user.profile?.avatarUrl ?? null,
        joinedAt: p.decidedAt?.toISOString() ?? p.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    next(err);
  }
});

participationRouter.post(
  '/participations/:id/withdraw',
  requireAuth,
  requireVerified,
  async (req, res, next) => {
    try {
      const updated = await withdrawRequest(String(req.params.id), req.user!.id);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  }
);

participationRouter.post(
  '/participations/:id/accept',
  requireAuth,
  requireVerified,
  async (req, res, next) => {
    try {
      const updated = await acceptRequest(String(req.params.id), req.user!.id);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  }
);

participationRouter.post(
  '/participations/:id/reject',
  requireAuth,
  requireVerified,
  async (req, res, next) => {
    try {
      const updated = await rejectRequest(String(req.params.id), req.user!.id);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  }
);

participationRouter.post(
  '/participations/:id/leave',
  requireAuth,
  requireVerified,
  async (req, res, next) => {
    try {
      const updated = await leaveActivity(String(req.params.id), req.user!.id);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  }
);

participationRouter.post(
  '/participations/:id/remove',
  requireAuth,
  requireVerified,
  validateBody(removeParticipantSchema),
  async (req, res, next) => {
    try {
      const updated = await removeParticipant(
        String(req.params.id),
        req.user!.id,
        req.body.reason
      );
      res.json(updated);
    } catch (err) {
      next(err);
    }
  }
);

participationRouter.get('/me/activities', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;

    const [hosted, participations] = await Promise.all([
      prisma.activity.findMany({
        where: { hostId: userId },
        orderBy: { startAt: 'asc' },
        include: {
          category: true,
          _count: {
            select: { participations: { where: { status: 'PENDING' } } },
          },
        },
      }),
      prisma.participation.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: {
          activity: {
            include: {
              category: true,
              host: { include: { profile: true } },
            },
          },
        },
      }),
    ]);

    res.json({
      hosting: hosted.map((a) => ({
        id: a.id,
        title: a.title,
        startAt: a.startAt.toISOString(),
        endAt: a.endAt.toISOString(),
        areaLabel: a.areaLabel,
        coverUrl: a.coverUrl,
        existingCount: a.existingCount,
        spotsNeeded: a.spotsNeeded,
        acceptedCount: a.acceptedCount,
        spotsLeft: Math.max(0, a.spotsNeeded - a.acceptedCount),
        status: a.status,
        state: deriveActivityState(a),
        pendingRequestsCount: a._count.participations,
        category: a.category,
      })),
      participations: participations.map((p) => ({
        participationId: p.id,
        status: p.status,
        note: p.note,
        createdAt: p.createdAt.toISOString(),
        activity: {
          id: p.activity.id,
          title: p.activity.title,
          startAt: p.activity.startAt.toISOString(),
          endAt: p.activity.endAt.toISOString(),
          areaLabel: p.activity.areaLabel,
          coverUrl: p.activity.coverUrl,
          spotsNeeded: p.activity.spotsNeeded,
          acceptedCount: p.activity.acceptedCount,
          spotsLeft: Math.max(0, p.activity.spotsNeeded - p.activity.acceptedCount),
          status: p.activity.status,
          state: deriveActivityState(p.activity),
          category: p.activity.category,
          host: {
            id: p.activity.host.id,
            displayName: p.activity.host.profile?.displayName ?? 'Host',
            username: p.activity.host.profile?.username ?? 'host',
          },
        },
      })),
    });
  } catch (err) {
    next(err);
  }
});
