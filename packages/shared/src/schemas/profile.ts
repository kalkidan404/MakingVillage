import { z } from 'zod';
import { usernameSchema } from './auth.js';

export const genderEnum = z.enum(['WOMAN', 'MAN', 'NON_BINARY', 'SELF_DESCRIBED']);
export const genderVisibilityEnum = z.enum(['PRIVATE', 'ON_PROFILE']);
export const themeEnum = z.enum(['SYSTEM', 'LIGHT', 'DARK']);

export const updateProfileSchema = z.object({
  displayName: z.string().trim().min(2).max(60).optional(),
  username: usernameSchema.optional(),
  bio: z.string().trim().max(280).nullable().optional(),
  avatarUrl: z.string().trim().url().max(500).nullable().optional(),
  interests: z.array(z.string().trim().min(1).max(32)).max(12).optional(),
  gender: genderEnum.nullable().optional(),
  genderSelfText: z.string().trim().max(40).nullable().optional(),
  genderVisibility: genderVisibilityEnum.optional(),
});

export const updateSettingsSchema = z.object({
  theme: themeEnum.optional(),
  radiusKm: z.number().int().min(1).max(100).optional(),
  nearbyEnabled: z.boolean().optional(),
  nearbyAllCategories: z.boolean().optional(),
  categoryIds: z.array(z.string().uuid()).max(30).optional(),
  emailActivityUpdates: z.boolean().optional(),
});

export const homeAreaSchema = z.object({
  label: z.string().trim().min(2).max(80),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
export type HomeAreaInput = z.infer<typeof homeAreaSchema>;
