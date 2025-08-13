const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@clockapp.com' },
    update: {},
    create: {
      email: 'admin@clockapp.com',
      name: 'Admin User',
      role: 'ADMIN',
    },
  });

  // Create worker user
  const workerUser = await prisma.user.upsert({
    where: { email: 'worker@clockapp.com' },
    update: {},
    create: {
      email: 'worker@clockapp.com',
      name: 'Worker User',
      role: 'WORKER',
    },
  });

  // Create a sample perimeter (New York City coordinates)
  const perimeter = await prisma.perimeter.upsert({
    where: { id: 'sample-perimeter' },
    update: {},
    create: {
      id: 'sample-perimeter',
      lat: 40.7128,
      lng: -74.0060,
      radius: 500, // 500 meters
      createdBy: adminUser.id,
    },
  });

  // Create sample clock events
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  await prisma.clockEvent.createMany({
    data: [
      {
        userId: workerUser.id,
        clockType: 'IN',
        lat: 40.7128,
        lng: -74.0060,
        timestamp: new Date(yesterday.setHours(9, 0, 0, 0)),
        note: 'Morning clock in',
      },
      {
        userId: workerUser.id,
        clockType: 'OUT',
        lat: 40.7128,
        lng: -74.0060,
        timestamp: new Date(yesterday.setHours(17, 30, 0, 0)),
        note: 'End of day',
      },
    ],
    skipDuplicates: true,
  });

  // Create sample analytics
  await prisma.analytics.upsert({
    where: {
      userId_date: {
        userId: workerUser.id,
        date: yesterday,
      },
    },
    update: {},
    create: {
      userId: workerUser.id,
      date: yesterday,
      totalHours: 8.5,
      clockIns: 1,
      clockOuts: 1,
      weeklyHours: 42.5,
      monthlyHours: 170,
    },
  });

  console.log('Database seeded successfully!');
  console.log('Admin user:', adminUser);
  console.log('Worker user:', workerUser);
  console.log('Perimeter:', perimeter);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });