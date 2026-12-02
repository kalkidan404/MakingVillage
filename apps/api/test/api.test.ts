import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/platform/db.js';

const app = createApp();

describe('MakeVillage API integration', () => {
  let categoryId: string;
  let hostCookies: string[];
  let guestCookies: string[];
  let extraCookies: string[];
  let activityId: string;
  let participationId: string;

  beforeAll(async () => {
    await prisma.$executeRaw`CREATE EXTENSION IF NOT EXISTS postgis`;
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [
            'host.test@makevillage.local',
            'guest.test@makevillage.local',
            'extra.test@makevillage.local',
            'minor.test@makevillage.local',
          ],
        },
      },
    });
    const cat = await prisma.category.upsert({
      where: { slug: 'test-outdoors' },
      update: {},
      create: { slug: 'test-outdoors', name: 'Test Outdoors', iconKey: 'trees', sortOrder: 99 },
    });
    categoryId = cat.id;
  });

  afterAll(async () => {
    if (activityId) {
      await prisma.activity.deleteMany({ where: { id: activityId } });
    }
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [
            'host.test@makevillage.local',
            'guest.test@makevillage.local',
            'extra.test@makevillage.local',
            'minor.test@makevillage.local',
          ],
        },
      },
    });
    await prisma.category.deleteMany({ where: { slug: 'test-outdoors' } });
    await prisma.$disconnect();
  });

  it('returns healthy status from /api/v1/health', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('rejects under-18 registration with UNDER_AGE', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'minor.test@makevillage.local',
      password: 'Password123!',
      displayName: 'Young User',
      username: 'young_user_test',
      dateOfBirth: '2015-01-01',
      acceptTerms: true,
    });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('UNDER_AGE');
  });

  it('registers, verifies, and logs in host and participants', async () => {
    const registerAndVerify = async (email: string, username: string, displayName: string) => {
      const reg = await request(app).post('/api/v1/auth/register').send({
        email,
        password: 'Password123!',
        displayName,
        username,
        dateOfBirth: '1994-05-10',
        acceptTerms: true,
      });
      expect(reg.status).toBe(202);
      expect(reg.body.devCode).toMatch(/^\d{6}$/);

      const ver = await request(app).post('/api/v1/auth/verify').send({
        email,
        code: reg.body.devCode,
      });
      expect(ver.status).toBe(200);
      return ver.headers['set-cookie'] as unknown as string[];
    };

    [hostCookies, guestCookies, extraCookies] = await Promise.all([
      registerAndVerify('host.test@makevillage.local', 'host_test_u', 'Host Test'),
      registerAndVerify('guest.test@makevillage.local', 'guest_test_u', 'Guest Test'),
      registerAndVerify('extra.test@makevillage.local', 'extra_test_u', 'Extra Test'),
    ]);
  });

  it('creates an activity, snaps public location, and hides exact location from non-accepted users', async () => {
    const start = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const res = await request(app)
      .post('/api/v1/activities')
      .set('Cookie', hostCookies)
      .send({
        title: 'Hackney Canal Morning Walk',
        description: 'A relaxed morning walk along the canal with coffee afterwards.',
        categoryId,
        startAt: start,
        timezone: 'Europe/London',
        areaLabel: 'Hackney Central',
        exactLat: 51.54321,
        exactLng: -0.05678,
        exactAddress: 'Secret Studio 42, Hackney',
        instructions: 'Buzz 42 at the red door',
        existingCount: 1,
        spotsNeeded: 1,
      });

    expect(res.status).toBe(201);
    activityId = res.body.id;

    // Public detail must NOT leak exactAddress, instructions, or participant identities
    const publicRes = await request(app).get(`/api/v1/activities/${activityId}`);
    expect(publicRes.status).toBe(200);
    expect(JSON.stringify(publicRes.body)).not.toContain('Secret Studio 42');
    expect(JSON.stringify(publicRes.body)).not.toContain('51.54321');
    expect(publicRes.body.participants).toEqual([]);

    // Malformed UUID returns 400 BAD_REQUEST instead of 500
    const badUuid = await request(app).get('/api/v1/activities/not-a-uuid');
    expect(badUuid.status).toBe(400);

    // Non-host cannot edit or cancel another user's activity
    const editDenied = await request(app)
      .patch(`/api/v1/activities/${activityId}`)
      .set('Cookie', guestCookies)
      .send({ title: 'Hijacked Title' });
    expect(editDenied.status).toBe(403);

    const cancelDenied = await request(app)
      .post(`/api/v1/activities/${activityId}/cancel`)
      .set('Cookie', guestCookies)
      .send({});
    expect(cancelDenied.status).toBe(403);

    // Non-accepted user cannot read private-location
    const privDenied = await request(app)
      .get(`/api/v1/activities/${activityId}/private-location`)
      .set('Cookie', guestCookies);
    expect(privDenied.status).toBe(403);
  });

  it('discovers the activity via PostGIS radius query', async () => {
    const res = await request(app).get(
      '/api/v1/activities?lat=51.545&lng=-0.055&radiusKm=5&q=Canal'
    );
    expect(res.status).toBe(200);
    expect(res.body.items.some((a: { id: string }) => a.id === activityId)).toBe(true);
  });

  it('prevents overbooking when multiple requests are accepted concurrently for 1 spot', async () => {
    const req1 = await request(app)
      .post(`/api/v1/activities/${activityId}/join-requests`)
      .set('Cookie', guestCookies)
      .send({ note: 'Excited to join!', confirmAdult: true });
    expect(req1.status).toBe(201);
    participationId = req1.body.id;

    const req2 = await request(app)
      .post(`/api/v1/activities/${activityId}/join-requests`)
      .set('Cookie', extraCookies)
      .send({ note: 'Me too!', confirmAdult: true });
    expect(req2.status).toBe(201);

    // Non-host cannot accept or reject requests
    const nonHostAccept = await request(app)
      .post(`/api/v1/participations/${participationId}/accept`)
      .set('Cookie', guestCookies);
    expect(nonHostAccept.status).toBe(403);

    const [accept1, accept2] = await Promise.all([
      request(app)
        .post(`/api/v1/participations/${participationId}/accept`)
        .set('Cookie', hostCookies),
      request(app)
        .post(`/api/v1/participations/${req2.body.id}/accept`)
        .set('Cookie', hostCookies),
    ]);

    const statuses = [accept1.status, accept2.status].sort();
    expect(statuses).toEqual([200, 409]);

    const acceptedUserCookies = accept1.status === 200 ? guestCookies : extraCookies;
    const privAllowed = await request(app)
      .get(`/api/v1/activities/${activityId}/private-location`)
      .set('Cookie', acceptedUserCookies);
    expect(privAllowed.status).toBe(200);
    expect(privAllowed.body.address).toBe('Secret Studio 42, Hackney');

    // Notifications check
    const notifRes = await request(app)
      .get('/api/v1/notifications')
      .set('Cookie', acceptedUserCookies);
    expect(notifRes.status).toBe(200);
    expect(notifRes.body.items.some((n: { type: string }) => n.type === 'JOIN_ACCEPTED')).toBe(true);
  });

  it('allows host to reject a pending request and notifies applicant', async () => {
    const start = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
    const actRes = await request(app)
      .post('/api/v1/activities')
      .set('Cookie', hostCookies)
      .send({
        title: 'Rejection Flow Test Walk',
        description: 'Testing host rejection and notification flow cleanly.',
        categoryId,
        startAt: start,
        timezone: 'Europe/London',
        areaLabel: 'Hackney Central',
        exactLat: 51.54321,
        exactLng: -0.05678,
        spotsNeeded: 2,
      });
    expect(actRes.status).toBe(201);
    const rejActId = actRes.body.id;

    const reqRes = await request(app)
      .post(`/api/v1/activities/${rejActId}/join-requests`)
      .set('Cookie', guestCookies)
      .send({ note: 'Can I join?', confirmAdult: true });
    expect(reqRes.status).toBe(201);

    const rejRes = await request(app)
      .post(`/api/v1/participations/${reqRes.body.id}/reject`)
      .set('Cookie', hostCookies);
    expect(rejRes.status).toBe(200);
    expect(rejRes.body.status).toBe('REJECTED');

    const notifRes = await request(app)
      .get('/api/v1/notifications')
      .set('Cookie', guestCookies);
    expect(notifRes.status).toBe(200);
    expect(notifRes.body.items.some((n: { type: string }) => n.type === 'JOIN_REJECTED')).toBe(true);

    await prisma.activity.delete({ where: { id: rejActId } });
  });

  it('supports password reset code flow and login with new password', async () => {
    const forgotRes = await request(app)
      .post('/api/v1/auth/password/forgot')
      .send({ email: 'extra.test@makevillage.local' });
    expect(forgotRes.status).toBe(202);
    expect(forgotRes.body.devCode).toMatch(/^\d{6}$/);

    const resetRes = await request(app)
      .post('/api/v1/auth/password/reset')
      .send({
        email: 'extra.test@makevillage.local',
        code: forgotRes.body.devCode,
        newPassword: 'NewStrongPassword123!',
      });
    expect(resetRes.status).toBe(200);

    const badLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'extra.test@makevillage.local', password: 'Password123!' });
    expect(badLogin.status).toBe(401);

    const goodLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'extra.test@makevillage.local', password: 'NewStrongPassword123!' });
    expect(goodLogin.status).toBe(200);
    expect(goodLogin.body.user.email).toBe('extra.test@makevillage.local');
  });

  it('revokes exact location when activity is cancelled', async () => {
    const cancelRes = await request(app)
      .post(`/api/v1/activities/${activityId}/cancel`)
      .set('Cookie', hostCookies)
      .send({ reason: 'Heavy rain' });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe('CANCELLED');

    const privAfterCancel = await request(app)
      .get(`/api/v1/activities/${activityId}/private-location`)
      .set('Cookie', guestCookies);
    expect(privAfterCancel.status).toBe(403);
  });
});
