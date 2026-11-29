import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { snapToGrid } from '@makevillage/shared';

const prisma = new PrismaClient();

async function main() {
  const categories = [
    { slug: 'outdoors', name: 'Outdoors', iconKey: 'trees', sortOrder: 1 },
    { slug: 'food-drink', name: 'Food & drink', iconKey: 'utensils', sortOrder: 2 },
    { slug: 'coffee-chats', name: 'Coffee & chats', iconKey: 'coffee', sortOrder: 3 },
    { slug: 'creative', name: 'Creative', iconKey: 'palette', sortOrder: 4 },
    { slug: 'sport', name: 'Sport', iconKey: 'trophy', sortOrder: 5 },
    { slug: 'music-culture', name: 'Music & culture', iconKey: 'music', sortOrder: 6 },
    { slug: 'study-work', name: 'Study & work', iconKey: 'book', sortOrder: 7 },
    { slug: 'gaming', name: 'Gaming', iconKey: 'gamepad', sortOrder: 8 },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categories) {
    const upserted = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, iconKey: cat.iconKey, sortOrder: cat.sortOrder },
      create: cat,
    });
    categoryMap.set(cat.slug, upserted.id);
  }

  const passwordHash = await bcrypt.hash('Password123!', 12);

  const demoUsers = [
    {
      email: 'alex@makevillage.local',
      displayName: 'Alex Morgan',
      username: 'alex_morgan',
      bio: 'Always up for slow Sunday coffee, neighbourhood walks, and casual five-a-side.',
      interests: ['Coffee', 'Hiking', 'Live music', 'Food'],
      avatarUrl:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    },
    {
      email: 'maya@makevillage.local',
      displayName: 'Maya K.',
      username: 'maya_k',
      bio: 'Pottery beginner, neighbourhood host, and believer in long-table dinners.',
      interests: ['Creative', 'Food & drink', 'Coffee'],
      avatarUrl:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    },
    {
      email: 'theo@makevillage.local',
      displayName: 'Theo Bennett',
      username: 'theo_b',
      bio: 'Chasing golden hour walks and good bookshops.',
      interests: ['Outdoors', 'Photography', 'Walking'],
      avatarUrl:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    },
    {
      email: 'amari@makevillage.local',
      displayName: 'Amari Okafor',
      username: 'amari_o',
      bio: 'Midweek football, weekend trail runs, and post-match espresso.',
      interests: ['Sport', 'Running', 'Coffee'],
      avatarUrl:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    },
  ];

  const userMap = new Map<string, string>();
  for (const u of demoUsers) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        passwordHash,
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
        dateOfBirth: new Date('1995-06-15'),
        termsAcceptedAt: new Date(),
        profile: {
          create: {
            displayName: u.displayName,
            username: u.username,
            bio: u.bio,
            interests: u.interests,
            avatarUrl: u.avatarUrl,
          },
        },
        settings: {
          create: {
            theme: 'LIGHT',
            homeLabel: 'East London',
            homeLat: 51.545,
            homeLng: -0.055,
            radiusKm: 15,
          },
        },
      },
    });
    userMap.set(u.username, user.id);
  }

  const existingActivities = await prisma.activity.count();
  if (existingActivities === 0) {
    const now = Date.now();
    const hours = (h: number) => new Date(now + h * 60 * 60 * 1000);

    const sampleActivities = [
      {
        hostUsername: 'maya_k',
        categorySlug: 'creative',
        title: 'Sunday pottery & slow coffee',
        description:
          "Let's get a little messy, make something imperfect, and have a proper coffee after. Beginner-friendly hand-building table at a quiet studio — no experience needed.",
        requirements: 'Just bring yourself; clay and firing are covered at the studio.',
        startAt: hours(26),
        endAt: hours(29),
        areaLabel: 'London Fields, Hackney',
        exactLat: 51.5412,
        exactLng: -0.0589,
        exactAddress: 'Unit 4, Martello Street Kiln Studio, E8 3PE',
        instructions: 'Buzz #4 at the courtyard gate; studio is on the ground floor.',
        existingCount: 4,
        spotsNeeded: 2,
        coverUrl:
          'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=80',
      },
      {
        hostUsername: 'theo_b',
        categorySlug: 'outdoors',
        title: 'Sunset walk, no rush',
        description:
          'An easy-paced evening loop up to the viewpoint and back down along the canal. Good conversation, zero fitness pressure.',
        requirements: 'Comfortable walking shoes.',
        startAt: hours(5),
        endAt: hours(7),
        areaLabel: 'Primrose Hill',
        exactLat: 51.5396,
        exactLng: -0.1604,
        exactAddress: 'Regents Park Road entrance gate, NW1',
        instructions: 'Look for Theo in the olive jacket by the wooden bench.',
        existingCount: 4,
        spotsNeeded: 3,
        coverUrl:
          'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80',
      },
      {
        hostUsername: 'amari_o',
        categorySlug: 'sport',
        title: 'Five-a-side after work',
        description:
          'Friendly casual five-a-side game on the floodlit astro pitch. Mixed abilities welcome — we rotate keepers and keep it fun.',
        requirements: 'Astro trainers (no metal studs).',
        startAt: hours(52),
        endAt: hours(53.5),
        areaLabel: 'Shoreditch',
        exactLat: 51.5265,
        exactLng: -0.0785,
        exactAddress: 'Haggerston Park Pitch 2, E2 8NP',
        instructions: 'Meet 10 minutes before kickoff by the pitch gate.',
        existingCount: 8,
        spotsNeeded: 2,
        coverUrl:
          'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=900&q=80',
      },
      {
        hostUsername: 'alex_morgan',
        categorySlug: 'food-drink',
        title: 'Dinner at the tiny place',
        description:
          'Booked a long-table corner for sharing plates and natural wine. Great way to meet a small group over good food without small talk.',
        requirements: null,
        startAt: hours(76),
        endAt: hours(79),
        areaLabel: 'Clerkenwell',
        exactLat: 51.5229,
        exactLng: -0.1043,
        exactAddress: '18 Exmouth Market, EC1R 4QE',
        instructions: 'Table is booked under Alex.',
        existingCount: 5,
        spotsNeeded: 3,
        coverUrl:
          'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
      },
      {
        hostUsername: 'maya_k',
        categorySlug: 'coffee-chats',
        title: 'Coffee and a wander',
        description:
          'Grabbing an espresso and walking through the flower market area for an hour. Spontaneous plan for anyone free this afternoon.',
        requirements: null,
        startAt: hours(1.5),
        endAt: hours(3),
        areaLabel: 'Columbia Road, E2',
        exactLat: 51.529,
        exactLng: -0.0705,
        exactAddress: 'Bakers & Roasters corner, Columbia Rd',
        instructions: 'Waiting outside the café bench.',
        existingCount: 2,
        spotsNeeded: 3,
        coverUrl:
          'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80',
      },
      {
        hostUsername: 'amari_o',
        categorySlug: 'sport',
        title: 'Casual basketball shootaround',
        description:
          'Half-court 3v3 and shootaround at the outdoor hoops. Bring water and good energy.',
        requirements: null,
        startAt: hours(2.2),
        endAt: hours(4),
        areaLabel: 'Victoria Park',
        exactLat: 51.5364,
        exactLng: -0.0391,
        exactAddress: 'Victoria Park East Courts, E9',
        instructions: 'North-east basketball court near the pavilion.',
        existingCount: 3,
        spotsNeeded: 3,
        coverUrl:
          'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80',
      },
      {
        hostUsername: 'theo_b',
        categorySlug: 'study-work',
        title: 'Quiet co-working & afternoon tea',
        description:
          'Two focused 50-minute work blocks with a 15-minute chat break in between. Ideal if you are tired of working from home alone.',
        requirements: 'Bring your laptop and headphones.',
        startAt: hours(20),
        endAt: hours(23),
        areaLabel: 'Stoke Newington',
        exactLat: 51.5612,
        exactLng: -0.0745,
        exactAddress: '112 Church Street Reading Room, N16',
        instructions: 'Large oak table in the back conservatory.',
        existingCount: 2,
        spotsNeeded: 4,
        coverUrl:
          'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
      },
      {
        hostUsername: 'maya_k',
        categorySlug: 'music-culture',
        title: 'Acoustic jazz in the courtyard',
        description:
          'Small outdoor quartet playing acoustic jazz sets. Standing/lawn seating — bring a light layer for after sundown.',
        requirements: null,
        startAt: hours(98),
        endAt: hours(101),
        areaLabel: 'Dalston',
        exactLat: 51.5481,
        exactLng: -0.0752,
        exactAddress: 'Dalston Curve Garden, E8 3DF',
        instructions: 'Meet near the wooden lantern entrance.',
        existingCount: 3,
        spotsNeeded: 4,
        coverUrl:
          'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=900&q=80',
      },
    ];

    for (const item of sampleActivities) {
      const hostId = userMap.get(item.hostUsername)!;
      const categoryId = categoryMap.get(item.categorySlug)!;
      const snapped = snapToGrid(item.exactLat, item.exactLng);

      const created = await prisma.activity.create({
        data: {
          hostId,
          categoryId,
          title: item.title,
          description: item.description,
          requirements: item.requirements,
          startAt: item.startAt,
          endAt: item.endAt,
          timezone: 'Europe/London',
          areaLabel: item.areaLabel,
          publicLat: snapped.lat,
          publicLng: snapped.lng,
          existingCount: item.existingCount,
          spotsNeeded: item.spotsNeeded,
          coverUrl: item.coverUrl,
          privateLocation: {
            create: {
              exactLat: item.exactLat,
              exactLng: item.exactLng,
              address: item.exactAddress,
              instructions: item.instructions,
            },
          },
        },
      });

      await prisma.$executeRaw`
        UPDATE activities
        SET public_point = ST_SetSRID(ST_MakePoint(${snapped.lng}, ${snapped.lat}), 4326)::geography
        WHERE id = ${created.id}::uuid
      `;
      await prisma.$executeRaw`
        UPDATE activity_private_locations
        SET exact_point = ST_SetSRID(ST_MakePoint(${item.exactLng}, ${item.exactLat}), 4326)::geography
        WHERE activity_id = ${created.id}::uuid
      `;
    }
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
