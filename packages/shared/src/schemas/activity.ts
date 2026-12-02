import { z } from 'zod';

export const preferredGenderEnum = z.enum(['EVERYONE', 'WOMEN', 'MEN']);
export const activityStatusEnum = z.enum(['PUBLISHED', 'COMPLETED', 'CANCELLED']);
export const timeOfDayEnum = z.enum(['morning', 'afternoon', 'evening', 'night']);
export const sortByEnum = z.enum(['soonest', 'nearest', 'newest']);

const coordinatePattern = /-?\d{1,3}\.\d{3,}\s*,\s*-?\d{1,3}\.\d{3,}/;

const areaLabelSchema = z
  .string()
  .trim()
  .min(3, 'Public area label must be 3–80 characters')
  .max(80)
  .refine((val) => !coordinatePattern.test(val), {
    message: 'Public area label must be a neighbourhood name, not raw coordinates',
  });

export const createActivitySchema = z.object({
  title: z.string().trim().min(5, 'Title must be 5–80 characters').max(80),
  description: z.string().trim().min(10, 'Description must be 10–2000 characters').max(2000),
  requirements: z.string().trim().max(500).nullable().optional(),
  categoryId: z.string().uuid('Please select a category'),
  startAt: z.string().datetime({ message: 'Valid ISO start date/time required' }),
  endAt: z.string().datetime({ message: 'Valid ISO end date/time required' }).optional(),
  timezone: z.string().trim().min(1).max(64).default('UTC'),
  areaLabel: areaLabelSchema,
  exactLat: z.number().min(-90).max(90),
  exactLng: z.number().min(-180).max(180),
  exactAddress: z.string().trim().max(200).nullable().optional(),
  instructions: z.string().trim().max(300).nullable().optional(),
  existingCount: z.number().int().min(1).max(50).default(1),
  spotsNeeded: z.number().int().min(1).max(50),
  hostGender: z.string().trim().max(40).nullable().optional(),
  preferredGender: preferredGenderEnum.default('EVERYONE'),
  allowLateJoin: z.boolean().default(false),
  coverUrl: z.string().trim().max(500).nullable().optional(),
});

export const updateActivitySchema = z.object({
  title: z.string().trim().min(5).max(80).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  requirements: z.string().trim().max(500).nullable().optional(),
  categoryId: z.string().uuid().optional(),
  startAt: z.string().datetime().optional(),
  endAt: z.string().datetime().optional(),
  timezone: z.string().trim().min(1).max(64).optional(),
  areaLabel: areaLabelSchema.optional(),
  exactLat: z.number().min(-90).max(90).optional(),
  exactLng: z.number().min(-180).max(180).optional(),
  exactAddress: z.string().trim().max(200).nullable().optional(),
  instructions: z.string().trim().max(300).nullable().optional(),
  existingCount: z.number().int().min(1).max(50).optional(),
  spotsNeeded: z.number().int().min(1).max(50).optional(),
  preferredGender: preferredGenderEnum.optional(),
  allowLateJoin: z.boolean().optional(),
  joinPaused: z.boolean().optional(),
  coverUrl: z.string().trim().max(500).nullable().optional(),
});

export const cancelActivitySchema = z.object({
  reason: z.string().trim().max(300).optional(),
});

export const discoverActivitiesQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(100).optional(), // comma-separated slugs or ids
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().min(1).max(100).default(25),
  datePreset: z.enum(['any', 'today', 'tomorrow', 'this_week', 'spontaneous']).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  timeOfDay: timeOfDayEnum.optional(),
  hasSpots: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .transform((v) => v === true || v === 'true')
    .default(true),
  preferredGender: preferredGenderEnum.optional(),
  sort: sortByEnum.default('soonest'),
  limit: z.coerce.number().int().min(1).max(50).default(24),
  offset: z.coerce.number().int().min(0).default(0),
});

export type CreateActivityInput = z.infer<typeof createActivitySchema>;
export type UpdateActivityInput = z.infer<typeof updateActivitySchema>;
export type CancelActivityInput = z.infer<typeof cancelActivitySchema>;
export type DiscoverActivitiesQuery = z.infer<typeof discoverActivitiesQuerySchema>;
