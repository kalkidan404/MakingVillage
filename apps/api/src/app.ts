import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { errorHandler, requestIdMiddleware } from './http/middleware.js';
import { createOriginCheckMiddleware } from './http/security.js';
import { prisma } from './platform/db.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { profileRouter } from './modules/profile/profile.routes.js';
import { discoveryRouter } from './modules/discovery/discovery.routes.js';
import { activitiesRouter } from './modules/activities/activities.routes.js';
import { participationRouter } from './modules/participation/participation.routes.js';
import { notificationsRouter } from './modules/notifications/notifications.routes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(requestIdMiddleware);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  const allowedOrigins = env.APP_ORIGIN.split(',').map((s) => s.trim());
  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    })
  );
  app.use(createOriginCheckMiddleware(allowedOrigins));
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  app.get('/api/v1/health', async (_req, res, next) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    } catch (err) {
      next(err);
    }
  });

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1', profileRouter);
  app.use('/api/v1', discoveryRouter);
  app.use('/api/v1/activities', activitiesRouter);
  app.use('/api/v1', participationRouter);
  app.use('/api/v1', notificationsRouter);

  app.use(errorHandler);
  return app;
}
