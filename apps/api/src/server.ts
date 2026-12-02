import { env } from './config/env.js';
import { createApp } from './app.js';
import { logger } from './platform/logger.js';
import { prisma } from './platform/db.js';
import { completeEndedActivities } from './modules/activities/activities.service.js';

const app = createApp();

const lifecycleTimer = setInterval(() => {
  completeEndedActivities().catch((err) => {
    logger.warn({ err }, 'Failed to run activity lifecycle sweep');
  });
}, 5 * 60 * 1000);
lifecycleTimer.unref();

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV }, 'MakeVillage API server listening');
});

async function shutdown(signal: string) {
  logger.info({ signal }, 'Shutting down API server');
  clearInterval(lifecycleTimer);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
