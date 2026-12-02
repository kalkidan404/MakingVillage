import { Router } from 'express';
import {
  cancelActivitySchema,
  createActivitySchema,
  updateActivitySchema,
} from '@makevillage/shared';
import { validateBody, validateUuidParam } from '../../http/middleware.js';
import { optionalAuth, requireAuth, requireVerified } from '../auth/auth.middleware.js';
import {
  cancelActivity,
  createActivity,
  getActivityDetail,
  getPrivateLocation,
  updateActivity,
} from './activities.service.js';

export const activitiesRouter = Router();

activitiesRouter.param('id', (req, res, next) => validateUuidParam('id')(req, res, next));

activitiesRouter.post(
  '/',
  requireAuth,
  requireVerified,
  validateBody(createActivitySchema),
  async (req, res, next) => {
    try {
      const detail = await createActivity(req.user!.id, req.body);
      res.status(201).json(detail);
    } catch (err) {
      next(err);
    }
  }
);

activitiesRouter.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const detail = await getActivityDetail(String(req.params.id), req.user?.id);
    res.json(detail);
  } catch (err) {
    next(err);
  }
});

activitiesRouter.get('/:id/manage', requireAuth, async (req, res, next) => {
  try {
    const detail = await getActivityDetail(String(req.params.id), req.user!.id);
    if (!detail.viewer.isHost) {
      res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Only the host can manage this activity' },
      });
      return;
    }
    const privateLocation = await getPrivateLocation(String(req.params.id), req.user!.id);
    res.json({ ...detail, privateLocation });
  } catch (err) {
    next(err);
  }
});

activitiesRouter.get('/:id/private-location', requireAuth, async (req, res, next) => {
  try {
    const loc = await getPrivateLocation(String(req.params.id), req.user!.id);
    res.setHeader('Cache-Control', 'no-store');
    res.json(loc);
  } catch (err) {
    next(err);
  }
});

activitiesRouter.patch(
  '/:id',
  requireAuth,
  requireVerified,
  validateBody(updateActivitySchema),
  async (req, res, next) => {
    try {
      const detail = await updateActivity(String(req.params.id), req.user!.id, req.body);
      res.json(detail);
    } catch (err) {
      next(err);
    }
  }
);

activitiesRouter.post(
  '/:id/cancel',
  requireAuth,
  requireVerified,
  validateBody(cancelActivitySchema),
  async (req, res, next) => {
    try {
      const detail = await cancelActivity(String(req.params.id), req.user!.id, req.body);
      res.json(detail);
    } catch (err) {
      next(err);
    }
  }
);
