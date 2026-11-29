import { env } from './config/env.js';
import { createApp } from './app.js';
import { logger } from './platform/logger.js';
import { completeEndedActivities } from './modules/activities/activities.service.js';

const app = createApp();

const lifecycleTimer = setInterval(() => {
  completeEndedActivities().catch((err) => {
    logger.warn({ err }, 'Failed to run activity lifecycle sweep');
  });
}, 5 * 60 * 1000);
lifecycleTimer.unref();

app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV }, 'MakeVillage API server listening');
});
