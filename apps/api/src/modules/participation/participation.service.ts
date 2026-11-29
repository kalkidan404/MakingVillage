import { ERROR_CODES } from '@makevillage/shared';
import { AppError } from '../../http/errors.js';
import { prisma } from '../../platform/db.js';

export async function requestToJoin(activityId: string, userId: string, note?: string) {
  return prisma.$transaction(async (tx) => {
    const lockedRows = await tx.$queryRaw<
      Array<{
        id: string;
        host_id: string;
        title: string;
        status: string;
        start_at: Date;
        end_at: Date;
        join_paused: boolean;
        allow_late_join: boolean;
        spots_needed: number;
        accepted_count: number;
      }>
    >`
      SELECT id, host_id, title, status::text, start_at, end_at, join_paused, allow_late_join, spots_needed, accepted_count
      FROM activities
      WHERE id = ${activityId}::uuid
      FOR UPDATE
    `;

    const activity = lockedRows[0];
    if (!activity) throw AppError.notFound('Activity not found');
    if (activity.host_id === userId) {
      throw new AppError(ERROR_CODES.INVALID_STATE, 400, 'Hosts cannot request to join their own activity');
    }
    if (activity.status !== 'PUBLISHED') {
      throw new AppError(ERROR_CODES.INVALID_STATE, 400, 'This activity is no longer open');
    }
    if (activity.join_paused) {
      throw new AppError(ERROR_CODES.JOIN_CLOSED, 400, 'The host has paused new requests');
    }

    const now = new Date();
    const joinCutoff = activity.allow_late_join ? activity.end_at : activity.start_at;
    if (now >= joinCutoff) {
      throw new AppError(ERROR_CODES.JOIN_CLOSED, 400, 'Joining has closed for this activity');
    }
    if (activity.accepted_count >= activity.spots_needed) {
      throw new AppError(ERROR_CODES.ACTIVITY_FULL, 409, 'This activity is already full');
    }

    const pendingTotal = await tx.participation.count({
      where: { userId, status: 'PENDING' },
    });
    if (pendingTotal >= 20) {
      throw new AppError(ERROR_CODES.LIMIT_REACHED, 400, 'You can have at most 20 pending requests');
    }

    const existing = await tx.participation.findUnique({
      where: { activityId_userId: { activityId, userId } },
    });

    const requesterProfile = await tx.profile.findUnique({
      where: { userId },
      select: { displayName: true },
    });
    const requesterName = requesterProfile?.displayName ?? 'Someone';

    let participation;
    if (!existing) {
      participation = await tx.participation.create({
        data: {
          activityId,
          userId,
          status: 'PENDING',
          note: note ?? null,
          requestCount: 1,
        },
      });
      await tx.participationEvent.create({
        data: {
          participationId: participation.id,
          fromStatus: null,
          toStatus: 'PENDING',
          actorId: userId,
        },
      });
    } else if (existing.status === 'WITHDRAWN' || existing.status === 'LEFT') {
      if (existing.requestCount >= 3) {
        throw new AppError(
          ERROR_CODES.LIMIT_REACHED,
          400,
          'You have reached the maximum number of requests for this activity'
        );
      }
      participation = await tx.participation.update({
        where: { id: existing.id },
        data: {
          status: 'PENDING',
          note: note ?? existing.note,
          requestCount: { increment: 1 },
          decidedBy: null,
          decidedAt: null,
        },
      });
      await tx.participationEvent.create({
        data: {
          participationId: participation.id,
          fromStatus: existing.status,
          toStatus: 'PENDING',
          actorId: userId,
        },
      });
    } else if (existing.status === 'PENDING') {
      throw AppError.conflict(ERROR_CODES.CONFLICT, 'You already have a pending request for this activity');
    } else if (existing.status === 'ACCEPTED') {
      throw AppError.conflict(ERROR_CODES.CONFLICT, 'You are already an approved participant');
    } else {
      throw new AppError(
        ERROR_CODES.INVALID_STATE,
        400,
        'You cannot request to join this activity again'
      );
    }

    await tx.notification.create({
      data: {
        userId: activity.host_id,
        type: 'JOIN_REQUESTED',
        actorId: userId,
        activityId,
        title: 'New join request',
        body: `${requesterName} requested to join "${activity.title}".`,
      },
    });

    return participation;
  });
}

export async function withdrawRequest(participationId: string, userId: string) {
  return prisma.$transaction(async (tx) => {
    const participation = await tx.participation.findUnique({
      where: { id: participationId },
      include: { activity: { select: { id: true, hostId: true, title: true } } },
    });
    if (!participation) throw AppError.notFound('Participation request not found');
    if (participation.userId !== userId) throw AppError.forbidden();
    if (participation.status !== 'PENDING') {
      throw new AppError(ERROR_CODES.INVALID_STATE, 400, 'Only pending requests can be withdrawn');
    }

    const updated = await tx.participation.update({
      where: { id: participationId },
      data: { status: 'WITHDRAWN', decidedAt: new Date() },
    });

    await tx.participationEvent.create({
      data: {
        participationId,
        fromStatus: 'PENDING',
        toStatus: 'WITHDRAWN',
        actorId: userId,
      },
    });

    await tx.notification.create({
      data: {
        userId: participation.activity.hostId,
        type: 'PARTICIPANT_WITHDRAWN',
        actorId: userId,
        activityId: participation.activityId,
        title: 'Request withdrawn',
        body: `A join request for "${participation.activity.title}" was withdrawn.`,
      },
    });

    return updated;
  });
}

export async function acceptRequest(participationId: string, hostId: string) {
  return prisma.$transaction(async (tx) => {
    const pLookup = await tx.participation.findUnique({
      where: { id: participationId },
      select: { activityId: true },
    });
    if (!pLookup) throw AppError.notFound('Participation request not found');

    const lockedActivities = await tx.$queryRaw<
      Array<{
        id: string;
        host_id: string;
        title: string;
        status: string;
        start_at: Date;
        end_at: Date;
        allow_late_join: boolean;
        spots_needed: number;
        accepted_count: number;
      }>
    >`
      SELECT id, host_id, title, status::text, start_at, end_at, allow_late_join, spots_needed, accepted_count
      FROM activities
      WHERE id = ${pLookup.activityId}::uuid
      FOR UPDATE
    `;

    const activity = lockedActivities[0];
    if (!activity) throw AppError.notFound('Activity not found');
    if (activity.host_id !== hostId) {
      throw AppError.forbidden('Only the host can accept requests');
    }
    if (activity.status !== 'PUBLISHED') {
      throw new AppError(ERROR_CODES.INVALID_STATE, 400, 'Activity is not published');
    }

    const now = new Date();
    const joinCutoff = activity.allow_late_join ? activity.end_at : activity.start_at;
    if (now >= joinCutoff) {
      throw new AppError(ERROR_CODES.JOIN_CLOSED, 400, 'Joining window has closed');
    }
    if (activity.accepted_count >= activity.spots_needed) {
      throw new AppError(ERROR_CODES.ACTIVITY_FULL, 409, 'This activity is now full');
    }

    const lockedParticipations = await tx.$queryRaw<
      Array<{ id: string; user_id: string; status: string }>
    >`
      SELECT id, user_id, status::text
      FROM participations
      WHERE id = ${participationId}::uuid
      FOR UPDATE
    `;

    const participation = lockedParticipations[0];
    if (!participation) throw AppError.notFound('Participation request not found');
    if (participation.status !== 'PENDING') {
      throw new AppError(ERROR_CODES.INVALID_STATE, 400, 'Only pending requests can be accepted');
    }

    const updated = await tx.participation.update({
      where: { id: participationId },
      data: {
        status: 'ACCEPTED',
        decidedBy: hostId,
        decidedAt: now,
      },
    });

    await tx.activity.update({
      where: { id: activity.id },
      data: { acceptedCount: { increment: 1 } },
    });

    await tx.participationEvent.create({
      data: {
        participationId,
        fromStatus: 'PENDING',
        toStatus: 'ACCEPTED',
        actorId: hostId,
      },
    });

    await tx.notification.create({
      data: {
        userId: participation.user_id,
        type: 'JOIN_ACCEPTED',
        actorId: hostId,
        activityId: activity.id,
        title: 'You’re in!',
        body: `Your request to join "${activity.title}" was accepted. The exact meeting point is now unlocked.`,
      },
    });

    return updated;
  });
}

export async function rejectRequest(participationId: string, hostId: string) {
  return prisma.$transaction(async (tx) => {
    const participation = await tx.participation.findUnique({
      where: { id: participationId },
      include: { activity: { select: { id: true, hostId: true, title: true } } },
    });
    if (!participation) throw AppError.notFound('Participation request not found');
    if (participation.activity.hostId !== hostId) {
      throw AppError.forbidden('Only the host can reject requests');
    }
    if (participation.status !== 'PENDING') {
      throw new AppError(ERROR_CODES.INVALID_STATE, 400, 'Only pending requests can be rejected');
    }

    const updated = await tx.participation.update({
      where: { id: participationId },
      data: {
        status: 'REJECTED',
        decidedBy: hostId,
        decidedAt: new Date(),
      },
    });

    await tx.participationEvent.create({
      data: {
        participationId,
        fromStatus: 'PENDING',
        toStatus: 'REJECTED',
        actorId: hostId,
      },
    });

    await tx.notification.create({
      data: {
        userId: participation.userId,
        type: 'JOIN_REJECTED',
        actorId: hostId,
        activityId: participation.activityId,
        title: 'Request update',
        body: `Your request to join "${participation.activity.title}" was not accepted this time.`,
      },
    });

    return updated;
  });
}

export async function leaveActivity(participationId: string, userId: string) {
  return prisma.$transaction(async (tx) => {
    const pLookup = await tx.participation.findUnique({
      where: { id: participationId },
      select: { activityId: true, userId: true, status: true },
    });
    if (!pLookup) throw AppError.notFound('Participation not found');
    if (pLookup.userId !== userId) throw AppError.forbidden();

    const lockedActivities = await tx.$queryRaw<
      Array<{ id: string; host_id: string; title: string; end_at: Date }>
    >`
      SELECT id, host_id, title, end_at
      FROM activities
      WHERE id = ${pLookup.activityId}::uuid
      FOR UPDATE
    `;
    const activity = lockedActivities[0];
    if (!activity) throw AppError.notFound('Activity not found');
    if (new Date() >= activity.end_at) {
      throw new AppError(ERROR_CODES.INVALID_STATE, 400, 'Cannot leave an activity that has already ended');
    }

    const lockedParticipations = await tx.$queryRaw<
      Array<{ id: string; status: string }>
    >`
      SELECT id, status::text
      FROM participations
      WHERE id = ${participationId}::uuid
      FOR UPDATE
    `;
    if (lockedParticipations[0]?.status !== 'ACCEPTED') {
      throw new AppError(ERROR_CODES.INVALID_STATE, 400, 'Only approved participants can leave');
    }

    const updated = await tx.participation.update({
      where: { id: participationId },
      data: { status: 'LEFT', decidedAt: new Date() },
    });

    await tx.activity.update({
      where: { id: activity.id },
      data: { acceptedCount: { decrement: 1 } },
    });

    await tx.participationEvent.create({
      data: {
        participationId,
        fromStatus: 'ACCEPTED',
        toStatus: 'LEFT',
        actorId: userId,
      },
    });

    const profile = await tx.profile.findUnique({ where: { userId }, select: { displayName: true } });

    await tx.notification.create({
      data: {
        userId: activity.host_id,
        type: 'PARTICIPANT_LEFT',
        actorId: userId,
        activityId: activity.id,
        title: 'Participant left',
        body: `${profile?.displayName ?? 'A participant'} left "${activity.title}". A spot is open again.`,
      },
    });

    return updated;
  });
}

export async function removeParticipant(participationId: string, hostId: string, reason?: string) {
  return prisma.$transaction(async (tx) => {
    const pLookup = await tx.participation.findUnique({
      where: { id: participationId },
      select: { activityId: true, userId: true },
    });
    if (!pLookup) throw AppError.notFound('Participation not found');

    const lockedActivities = await tx.$queryRaw<
      Array<{ id: string; host_id: string; title: string; end_at: Date }>
    >`
      SELECT id, host_id, title, end_at
      FROM activities
      WHERE id = ${pLookup.activityId}::uuid
      FOR UPDATE
    `;
    const activity = lockedActivities[0];
    if (!activity) throw AppError.notFound('Activity not found');
    if (activity.host_id !== hostId) {
      throw AppError.forbidden('Only the host can remove participants');
    }

    const lockedParticipations = await tx.$queryRaw<
      Array<{ id: string; status: string }>
    >`
      SELECT id, status::text
      FROM participations
      WHERE id = ${participationId}::uuid
      FOR UPDATE
    `;
    if (lockedParticipations[0]?.status !== 'ACCEPTED') {
      throw new AppError(ERROR_CODES.INVALID_STATE, 400, 'Only approved participants can be removed');
    }

    const updated = await tx.participation.update({
      where: { id: participationId },
      data: {
        status: 'REMOVED',
        decidedBy: hostId,
        decidedAt: new Date(),
        removalReason: reason ?? null,
      },
    });

    await tx.activity.update({
      where: { id: activity.id },
      data: { acceptedCount: { decrement: 1 } },
    });

    await tx.participationEvent.create({
      data: {
        participationId,
        fromStatus: 'ACCEPTED',
        toStatus: 'REMOVED',
        actorId: hostId,
      },
    });

    await tx.notification.create({
      data: {
        userId: pLookup.userId,
        type: 'PARTICIPANT_REMOVED',
        actorId: hostId,
        activityId: activity.id,
        title: 'Removed from activity',
        body: `You were removed from "${activity.title}".`,
      },
    });

    return updated;
  });
}
