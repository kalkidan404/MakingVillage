import { z } from 'zod';

export const notificationTypeEnum = z.enum([
  'JOIN_REQUESTED',
  'JOIN_ACCEPTED',
  'JOIN_REJECTED',
  'PARTICIPANT_WITHDRAWN',
  'PARTICIPANT_LEFT',
  'PARTICIPANT_REMOVED',
  'ACTIVITY_UPDATED',
  'ACTIVITY_CANCELLED',
]);

export const markNotificationsReadSchema = z.object({
  notificationId: z.string().uuid().optional(),
  all: z.boolean().optional(),
});

export type NotificationType = z.infer<typeof notificationTypeEnum>;
export type MarkNotificationsReadInput = z.infer<typeof markNotificationsReadSchema>;
