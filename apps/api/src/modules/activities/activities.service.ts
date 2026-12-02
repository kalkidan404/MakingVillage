import {
  ERROR_CODES,
  snapToGrid,
  type CancelActivityInput,
  type CreateActivityInput,
  type UpdateActivityInput,
} from '@makevillage/shared';
import { AppError } from '../../http/errors.js';
import { prisma } from '../../platform/db.js';

export function deriveActivityState(activity: {
  status: string;
  startAt: Date;
  endAt: Date;
  joinPaused: boolean;
  allowLateJoin: boolean;
  spotsNeeded: number;
  acceptedCount: number;
}) {
  const now = new Date();
  if (activity.status === 'CANCELLED') return 'CANCELLED';
  if (activity.status === 'COMPLETED' || activity.endAt <= now) return 'ENDED';
  if (activity.startAt <= now) {
    if (!activity.allowLateJoin) return 'IN_PROGRESS';
  }
  if (activity.joinPaused) return 'CLOSED';
  if (activity.acceptedCount >= activity.spotsNeeded) return 'FULL';
  return 'OPEN';
}

export async function createActivity(hostId: string, input: CreateActivityInput) {
  const startAt = new Date(input.startAt);
  const endAt = input.endAt ? new Date(input.endAt) : new Date(startAt.getTime() + 2 * 60 * 60 * 1000);
  const now = new Date();

  if (startAt.getTime() < now.getTime() - 5 * 60 * 1000) {
    throw AppError.validation('Start time cannot be in the past');
  }
  if (startAt.getTime() > now.getTime() + 90 * 24 * 60 * 60 * 1000) {
    throw AppError.validation('Start time must be within 90 days');
  }
  if (endAt <= startAt) {
    throw AppError.validation('End time must be after start time');
  }

  const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
  if (!category) {
    throw AppError.validation('Selected category does not exist');
  }

  const upcomingCount = await prisma.activity.count({
    where: { hostId, status: 'PUBLISHED', endAt: { gt: now } },
  });
  if (upcomingCount >= 10) {
    throw new AppError(
      ERROR_CODES.LIMIT_REACHED,
      400,
      'You can have at most 10 upcoming hosted activities'
    );
  }

  const snapped = snapToGrid(input.exactLat, input.exactLng);

  const created = await prisma.$transaction(async (tx) => {
    const activity = await tx.activity.create({
      data: {
        hostId,
        categoryId: input.categoryId,
        title: input.title,
        description: input.description,
        requirements: input.requirements ?? null,
        startAt,
        endAt,
        timezone: input.timezone,
        areaLabel: input.areaLabel,
        publicLat: snapped.lat,
        publicLng: snapped.lng,
        existingCount: input.existingCount,
        spotsNeeded: input.spotsNeeded,
        hostGender: input.hostGender ?? null,
        preferredGender: input.preferredGender,
        allowLateJoin: input.allowLateJoin,
        coverUrl: input.coverUrl ?? null,
      },
    });

    await tx.activityPrivateLocation.create({
      data: {
        activityId: activity.id,
        exactLat: input.exactLat,
        exactLng: input.exactLng,
        address: input.exactAddress ?? null,
        instructions: input.instructions ?? null,
      },
    });

    await tx.$executeRaw`
      UPDATE activities
      SET public_point = ST_SetSRID(ST_MakePoint(${snapped.lng}, ${snapped.lat}), 4326)::geography
      WHERE id = ${activity.id}::uuid
    `;

    await tx.$executeRaw`
      UPDATE activity_private_locations
      SET exact_point = ST_SetSRID(ST_MakePoint(${input.exactLng}, ${input.exactLat}), 4326)::geography
      WHERE activity_id = ${activity.id}::uuid
    `;

    return activity;
  });

  return getActivityDetail(created.id, hostId);
}

export async function getActivityDetail(activityId: string, viewerId?: string) {
  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    include: {
      category: true,
      host: {
        include: {
          profile: true,
          _count: { select: { hostedActivities: { where: { status: 'COMPLETED' } } } },
        },
      },
      participations: {
        where: { status: 'ACCEPTED' },
        include: {
          user: { include: { profile: true } },
        },
        orderBy: { decidedAt: 'asc' },
      },
    },
  });

  if (!activity) {
    throw AppError.notFound('Activity not found');
  }

  let viewerParticipation: { id: string; status: string; note: string | null } | null = null;
  if (viewerId) {
    viewerParticipation = await prisma.participation.findUnique({
      where: { activityId_userId: { activityId, userId: viewerId } },
      select: { id: true, status: true, note: true },
    });
  }

  const isHost = viewerId === activity.hostId;
  const isAccepted = viewerParticipation?.status === 'ACCEPTED';
  const state = deriveActivityState(activity);
  const now = new Date();
  const joinCutoff = activity.allowLateJoin ? activity.endAt : activity.startAt;
  const canJoin =
    !isHost &&
    activity.status === 'PUBLISHED' &&
    !activity.joinPaused &&
    now < joinCutoff &&
    activity.acceptedCount < activity.spotsNeeded &&
    (!viewerParticipation ||
      viewerParticipation.status === 'WITHDRAWN' ||
      viewerParticipation.status === 'LEFT');

  return {
    id: activity.id,
    title: activity.title,
    description: activity.description,
    requirements: activity.requirements,
    category: {
      id: activity.category.id,
      slug: activity.category.slug,
      name: activity.category.name,
      iconKey: activity.category.iconKey,
    },
    startAt: activity.startAt.toISOString(),
    endAt: activity.endAt.toISOString(),
    timezone: activity.timezone,
    areaLabel: activity.areaLabel,
    publicPoint: { lat: activity.publicLat, lng: activity.publicLng },
    existingCount: activity.existingCount,
    spotsNeeded: activity.spotsNeeded,
    acceptedCount: activity.acceptedCount,
    spotsLeft: Math.max(0, activity.spotsNeeded - activity.acceptedCount),
    hostGender: activity.hostGender,
    preferredGender: activity.preferredGender,
    joinPaused: activity.joinPaused,
    allowLateJoin: activity.allowLateJoin,
    coverUrl: activity.coverUrl,
    status: activity.status,
    state,
    cancelReason: activity.cancelReason,
    materialUpdatedAt: activity.materialUpdatedAt?.toISOString() ?? null,
    host: {
      id: activity.host.id,
      displayName: activity.host.profile?.displayName ?? 'Host',
      username: activity.host.profile?.username ?? 'host',
      avatarUrl: activity.host.profile?.avatarUrl ?? null,
      bio: activity.host.profile?.bio ?? null,
      hostedCount: activity.host._count.hostedActivities,
    },
    participants:
      isHost || isAccepted
        ? activity.participations.map((p) => ({
            id: p.user.id,
            displayName: p.user.profile?.displayName ?? 'Member',
            username: p.user.profile?.username ?? 'member',
            avatarUrl: p.user.profile?.avatarUrl ?? null,
          }))
        : [],
    viewer: {
      isHost,
      isAccepted,
      participationId: viewerParticipation?.id ?? null,
      participationStatus: viewerParticipation?.status ?? null,
      canJoin,
    },
  };
}

export async function getPrivateLocation(activityId: string, viewerId: string) {
  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    include: { privateLocation: true },
  });

  if (!activity || !activity.privateLocation) {
    throw AppError.notFound('Activity not found');
  }

  const isHost = activity.hostId === viewerId;
  if (!isHost) {
    if (activity.status === 'CANCELLED') {
      throw AppError.forbidden('Exact location is no longer available for cancelled activities');
    }
    const expiry = new Date(activity.endAt.getTime() + 24 * 60 * 60 * 1000);
    if (new Date() > expiry) {
      throw AppError.forbidden('Exact location is only available up to 24 hours after the activity');
    }
    const participation = await prisma.participation.findUnique({
      where: { activityId_userId: { activityId, userId: viewerId } },
    });
    if (!participation || participation.status !== 'ACCEPTED') {
      throw AppError.forbidden('Only approved participants and the host can view the exact meeting point');
    }
  }

  return {
    lat: activity.privateLocation.exactLat,
    lng: activity.privateLocation.exactLng,
    address: activity.privateLocation.address,
    instructions: activity.privateLocation.instructions,
  };
}

export async function updateActivity(activityId: string, hostId: string, input: UpdateActivityInput) {
  const existing = await prisma.activity.findUnique({
    where: { id: activityId },
    include: { privateLocation: true },
  });

  if (!existing) throw AppError.notFound('Activity not found');
  if (existing.hostId !== hostId) throw AppError.forbidden('Only the host can edit this activity');
  if (existing.status !== 'PUBLISHED') {
    throw new AppError(ERROR_CODES.INVALID_STATE, 400, 'Cannot edit a cancelled or completed activity');
  }

  if (input.spotsNeeded !== undefined && input.spotsNeeded < existing.acceptedCount) {
    throw AppError.validation(
      `Spots needed cannot be less than currently accepted participants (${existing.acceptedCount})`
    );
  }

  const nextStart = input.startAt ? new Date(input.startAt) : existing.startAt;
  const nextEnd = input.endAt ? new Date(input.endAt) : existing.endAt;
  if (nextEnd <= nextStart) {
    throw AppError.validation('End time must be after start time');
  }

  const timeChanged =
    (input.startAt && nextStart.getTime() !== existing.startAt.getTime()) ||
    (input.endAt && nextEnd.getTime() !== existing.endAt.getTime());
  const locationChanged =
    (input.exactLat !== undefined && input.exactLat !== existing.privateLocation?.exactLat) ||
    (input.exactLng !== undefined && input.exactLng !== existing.privateLocation?.exactLng) ||
    (input.exactAddress !== undefined && input.exactAddress !== existing.privateLocation?.address);

  const isMaterialChange = Boolean(timeChanged || locationChanged);

  await prisma.$transaction(async (tx) => {
    const snapped =
      input.exactLat !== undefined && input.exactLng !== undefined
        ? snapToGrid(input.exactLat, input.exactLng)
        : null;

    await tx.activity.update({
      where: { id: activityId },
      data: {
        title: input.title,
        description: input.description,
        requirements: input.requirements,
        categoryId: input.categoryId,
        startAt: nextStart,
        endAt: nextEnd,
        timezone: input.timezone,
        areaLabel: input.areaLabel,
        ...(snapped ? { publicLat: snapped.lat, publicLng: snapped.lng } : {}),
        existingCount: input.existingCount,
        spotsNeeded: input.spotsNeeded,
        preferredGender: input.preferredGender,
        allowLateJoin: input.allowLateJoin,
        joinPaused: input.joinPaused,
        coverUrl: input.coverUrl,
        ...(isMaterialChange ? { materialUpdatedAt: new Date() } : {}),
        version: { increment: 1 },
      },
    });

    if (snapped) {
      await tx.$executeRaw`
        UPDATE activities
        SET public_point = ST_SetSRID(ST_MakePoint(${snapped.lng}, ${snapped.lat}), 4326)::geography
        WHERE id = ${activityId}::uuid
      `;
    }

    if (
      input.exactLat !== undefined ||
      input.exactLng !== undefined ||
      input.exactAddress !== undefined ||
      input.instructions !== undefined
    ) {
      const nextLat = input.exactLat ?? existing.privateLocation?.exactLat ?? existing.publicLat;
      const nextLng = input.exactLng ?? existing.privateLocation?.exactLng ?? existing.publicLng;
      await tx.activityPrivateLocation.update({
        where: { activityId },
        data: {
          exactLat: nextLat,
          exactLng: nextLng,
          address: input.exactAddress,
          instructions: input.instructions,
        },
      });
      await tx.$executeRaw`
        UPDATE activity_private_locations
        SET exact_point = ST_SetSRID(ST_MakePoint(${nextLng}, ${nextLat}), 4326)::geography
        WHERE activity_id = ${activityId}::uuid
      `;
    }

    if (isMaterialChange) {
      const recipients = await tx.participation.findMany({
        where: { activityId, status: { in: ['ACCEPTED', 'PENDING'] } },
        select: { userId: true },
      });
      if (recipients.length > 0) {
        await tx.notification.createMany({
          data: recipients.map((r) => ({
            userId: r.userId,
            type: 'ACTIVITY_UPDATED',
            actorId: hostId,
            activityId,
            title: 'Activity updated',
            body: `"${input.title ?? existing.title}" has updated time or meeting details.`,
          })),
        });
      }
    }
  });

  return getActivityDetail(activityId, hostId);
}

export async function cancelActivity(activityId: string, hostId: string, input: CancelActivityInput) {
  const existing = await prisma.activity.findUnique({ where: { id: activityId } });
  if (!existing) throw AppError.notFound('Activity not found');
  if (existing.hostId !== hostId) throw AppError.forbidden('Only the host can cancel this activity');
  if (existing.status !== 'PUBLISHED') {
    throw new AppError(ERROR_CODES.INVALID_STATE, 400, 'Activity is already cancelled or completed');
  }

  await prisma.$transaction(async (tx) => {
    await tx.activity.update({
      where: { id: activityId },
      data: {
        status: 'CANCELLED',
        cancelReason: input.reason ?? null,
        cancelledAt: new Date(),
      },
    });

    const affected = await tx.participation.findMany({
      where: { activityId, status: { in: ['ACCEPTED', 'PENDING'] } },
      select: { id: true, userId: true, status: true },
    });

    const pendingIds = affected.filter((p) => p.status === 'PENDING').map((p) => p.id);
    if (pendingIds.length > 0) {
      await tx.participation.updateMany({
        where: { id: { in: pendingIds } },
        data: { status: 'EXPIRED', decidedAt: new Date() },
      });
    }

    if (affected.length > 0) {
      await tx.notification.createMany({
        data: affected.map((p) => ({
          userId: p.userId,
          type: 'ACTIVITY_CANCELLED',
          actorId: hostId,
          activityId,
          title: 'Activity cancelled',
          body: input.reason
            ? `"${existing.title}" was cancelled: ${input.reason}`
            : `"${existing.title}" was cancelled by the host.`,
        })),
      });
    }
  });

  return getActivityDetail(activityId, hostId);
}

export async function completeEndedActivities() {
  const now = new Date();
  const ended = await prisma.activity.findMany({
    where: { status: 'PUBLISHED', endAt: { lte: now } },
    select: { id: true },
  });
  if (ended.length === 0) return 0;

  const ids = ended.map((a) => a.id);
  await prisma.$transaction(async (tx) => {
    await tx.activity.updateMany({
      where: { id: { in: ids }, status: 'PUBLISHED' },
      data: { status: 'COMPLETED' },
    });
    await tx.participation.updateMany({
      where: { activityId: { in: ids }, status: 'PENDING' },
      data: { status: 'EXPIRED', decidedAt: now },
    });
  });

  return ids.length;
}
