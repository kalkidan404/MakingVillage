import { z } from 'zod';

export const participationStatusEnum = z.enum([
  'PENDING',
  'ACCEPTED',
  'REJECTED',
  'WITHDRAWN',
  'LEFT',
  'REMOVED',
  'EXPIRED',
]);

export const joinRequestSchema = z.object({
  note: z.string().trim().max(300, 'Note must be 300 characters or less').optional(),
  confirmAdult: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm you are 18+ and agree to the guidelines' }),
  }),
});

export const removeParticipantSchema = z.object({
  reason: z.string().trim().max(300).optional(),
});

export type ParticipationStatus = z.infer<typeof participationStatusEnum>;
export type JoinRequestInput = z.infer<typeof joinRequestSchema>;
export type RemoveParticipantInput = z.infer<typeof removeParticipantSchema>;
