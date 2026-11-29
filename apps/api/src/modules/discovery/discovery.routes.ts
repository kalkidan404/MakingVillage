import { Router } from 'express';
import { Prisma } from '@prisma/client';
import {
  discoverActivitiesQuerySchema,
  roundDistanceKm,
  type DiscoverActivitiesQuery,
} from '@makevillage/shared';
import { validateQuery } from '../../http/middleware.js';
import { prisma } from '../../platform/db.js';
import { deriveActivityState } from '../activities/activities.service.js';

export const discoveryRouter = Router();

discoveryRouter.get('/categories', async (_req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: {
            activities: {
              where: { status: 'PUBLISHED', endAt: { gt: new Date() } },
            },
          },
        },
      },
    });
    res.json({
      items: categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        iconKey: c.iconKey,
        upcomingCount: c._count.activities,
      })),
    });
  } catch (err) {
    next(err);
  }
});

interface RawDiscoveryRow {
  id: string;
  title: string;
  description: string;
  start_at: Date;
  end_at: Date;
  timezone: string;
  area_label: string;
  public_lat: number;
  public_lng: number;
  existing_count: number;
  spots_needed: number;
  accepted_count: number;
  preferred_gender: string;
  join_paused: boolean;
  allow_late_join: boolean;
  cover_url: string | null;
  status: string;
  category_id: string;
  category_slug: string;
  category_name: string;
  category_icon_key: string;
  host_id: string;
  host_display_name: string;
  host_username: string;
  host_avatar_url: string | null;
  distance_m: number | null;
}

discoveryRouter.get(
  '/activities',
  validateQuery(discoverActivitiesQuerySchema),
  async (req, res, next) => {
    try {
      const q = (req as typeof req & { validatedQuery: DiscoverActivitiesQuery }).validatedQuery;
      const now = new Date();

      const conditions: Prisma.Sql[] = [
        Prisma.sql`a.status = 'PUBLISHED'`,
        Prisma.sql`a.end_at > ${now}`,
      ];

      if (q.hasSpots) {
        conditions.push(Prisma.sql`a.accepted_count < a.spots_needed`);
        conditions.push(Prisma.sql`a.join_paused = false`);
      }

      if (q.q) {
        const pattern = `%${q.q}%`;
        conditions.push(
          Prisma.sql`(a.title ILIKE ${pattern} OR a.description ILIKE ${pattern} OR a.area_label ILIKE ${pattern})`
        );
      }

      if (q.category) {
        const slugs = q.category
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        if (slugs.length > 0) {
          conditions.push(
            Prisma.sql`(c.slug = ANY(${slugs}::text[]) OR c.id::text = ANY(${slugs}::text[]))`
          );
        }
      }

      if (q.preferredGender) {
        conditions.push(Prisma.sql`a.preferred_gender = ${q.preferredGender}::"PreferredGender"`);
      }

      if (q.datePreset === 'spontaneous') {
        const threeHours = new Date(now.getTime() + 3 * 60 * 60 * 1000);
        conditions.push(Prisma.sql`a.start_at >= ${now} AND a.start_at <= ${threeHours}`);
      } else if (q.datePreset === 'today') {
        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);
        conditions.push(Prisma.sql`a.start_at <= ${endOfDay}`);
      } else if (q.datePreset === 'tomorrow') {
        const startTomorrow = new Date(now);
        startTomorrow.setDate(startTomorrow.getDate() + 1);
        startTomorrow.setHours(0, 0, 0, 0);
        const endTomorrow = new Date(startTomorrow);
        endTomorrow.setHours(23, 59, 59, 999);
        conditions.push(Prisma.sql`a.start_at >= ${startTomorrow} AND a.start_at <= ${endTomorrow}`);
      } else if (q.datePreset === 'this_week') {
        const endWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        conditions.push(Prisma.sql`a.start_at <= ${endWeek}`);
      }

      if (q.from) {
        conditions.push(Prisma.sql`a.start_at >= ${new Date(q.from)}`);
      }
      if (q.to) {
        conditions.push(Prisma.sql`a.start_at <= ${new Date(q.to)}`);
      }

      if (q.timeOfDay) {
        const hourExpr = Prisma.sql`EXTRACT(HOUR FROM (a.start_at AT TIME ZONE a.timezone))`;
        if (q.timeOfDay === 'morning') {
          conditions.push(Prisma.sql`${hourExpr} >= 5 AND ${hourExpr} < 12`);
        } else if (q.timeOfDay === 'afternoon') {
          conditions.push(Prisma.sql`${hourExpr} >= 12 AND ${hourExpr} < 17`);
        } else if (q.timeOfDay === 'evening') {
          conditions.push(Prisma.sql`${hourExpr} >= 17 AND ${hourExpr} < 22`);
        } else if (q.timeOfDay === 'night') {
          conditions.push(Prisma.sql`(${hourExpr} >= 22 OR ${hourExpr} < 5)`);
        }
      }

      const hasCoords = q.lat !== undefined && q.lng !== undefined;
      if (hasCoords) {
        const radiusMeters = q.radiusKm * 1000;
        conditions.push(
          Prisma.sql`a.public_point IS NOT NULL AND ST_DWithin(a.public_point, ST_SetSRID(ST_MakePoint(${q.lng!}, ${q.lat!}), 4326)::geography, ${radiusMeters})`
        );
      }

      const whereSql = Prisma.join(conditions, ' AND ');

      const distanceSelect = hasCoords
        ? Prisma.sql`ST_Distance(a.public_point, ST_SetSRID(ST_MakePoint(${q.lng!}, ${q.lat!}), 4326)::geography) AS distance_m`
        : Prisma.sql`NULL::double precision AS distance_m`;

      const orderBy =
        q.sort === 'nearest' && hasCoords
          ? Prisma.sql`distance_m ASC, a.start_at ASC`
          : q.sort === 'newest'
            ? Prisma.sql`a.created_at DESC`
            : Prisma.sql`a.start_at ASC`;

      const rows = await prisma.$queryRaw<RawDiscoveryRow[]>`
        SELECT
          a.id,
          a.title,
          a.description,
          a.start_at,
          a.end_at,
          a.timezone,
          a.area_label,
          a.public_lat,
          a.public_lng,
          a.existing_count,
          a.spots_needed,
          a.accepted_count,
          a.preferred_gender::text,
          a.join_paused,
          a.allow_late_join,
          a.cover_url,
          a.status::text,
          c.id AS category_id,
          c.slug AS category_slug,
          c.name AS category_name,
          c.icon_key AS category_icon_key,
          u.id AS host_id,
          p.display_name AS host_display_name,
          p.username AS host_username,
          p.avatar_url AS host_avatar_url,
          ${distanceSelect}
        FROM activities a
        JOIN categories c ON c.id = a.category_id
        JOIN users u ON u.id = a.host_id
        JOIN profiles p ON p.user_id = u.id
        WHERE ${whereSql}
        ORDER BY ${orderBy}
        LIMIT ${q.limit}
        OFFSET ${q.offset}
      `;

      const countRows = await prisma.$queryRaw<Array<{ total: bigint }>>`
        SELECT COUNT(*)::bigint AS total
        FROM activities a
        JOIN categories c ON c.id = a.category_id
        WHERE ${whereSql}
      `;

      const total = Number(countRows[0]?.total ?? 0n);

      res.json({
        items: rows.map((r) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          startAt: r.start_at.toISOString(),
          endAt: r.end_at.toISOString(),
          timezone: r.timezone,
          areaLabel: r.area_label,
          publicPoint: { lat: r.public_lat, lng: r.public_lng },
          distanceKmRounded: r.distance_m !== null ? roundDistanceKm(r.distance_m) : null,
          existingCount: r.existing_count,
          spotsNeeded: r.spots_needed,
          acceptedCount: r.accepted_count,
          spotsLeft: Math.max(0, r.spots_needed - r.accepted_count),
          preferredGender: r.preferred_gender,
          coverUrl: r.cover_url,
          state: deriveActivityState({
            status: r.status,
            startAt: r.start_at,
            endAt: r.end_at,
            joinPaused: r.join_paused,
            allowLateJoin: r.allow_late_join,
            spotsNeeded: r.spots_needed,
            acceptedCount: r.accepted_count,
          }),
          category: {
            id: r.category_id,
            slug: r.category_slug,
            name: r.category_name,
            iconKey: r.category_icon_key,
          },
          host: {
            id: r.host_id,
            displayName: r.host_display_name,
            username: r.host_username,
            avatarUrl: r.host_avatar_url,
          },
        })),
        total,
        limit: q.limit,
        offset: q.offset,
      });
    } catch (err) {
      next(err);
    }
  }
);
