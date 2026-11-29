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

    hostCookies = await registerAndVerify('host.test@makevillage.local', 'host_test_u', 'Host Test');
    guestCookies = await registerAndVerify('guest.test@makevillage.local', 'guest_test_u', 'Guest Test');
    extraCookies = await registerAndVerify('extra.test@makevillage.local', 'extra_test_u', 'Extra Test');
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

    // Public detail must NOT leak exactAddress or instructions
    const publicRes = await request(app).get(`/api/v1/activities/${activityId}`);
    expect(publicRes.status).toBe(200);
    expect(JSON.stringify(publicRes.body)).not.toContain('Secret Studio 42');
    expect(JSON.stringify(publicRes.body)).not.toContain('51.54321');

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
