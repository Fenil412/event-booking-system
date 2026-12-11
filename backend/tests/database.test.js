import {
  checkDatabaseHealth,
  connectDatabase,
  disconnectDatabase,
  getPrismaClient,
} from '../src/config/database.js';

describe('Phase 2: Prisma & Database Configuration', () => {
  afterAll(async () => {
    await disconnectDatabase();
  });

  it('initializes singleton PrismaClient with expected models', () => {
    const prismaA = getPrismaClient();
    const prismaB = getPrismaClient();

    expect(prismaA).toBe(prismaB);
    expect(prismaA.user).toBeDefined();
    expect(prismaA.event).toBeDefined();
    expect(prismaA.booking).toBeDefined();
    expect(prismaA.refreshToken).toBeDefined();
    expect(prismaA.auditLog).toBeDefined();
  });

  it('connects and verifies database health against TEST_DATABASE_URL', async () => {
    await connectDatabase();
    const health = await checkDatabaseHealth();

    expect(health).toEqual({
      status: 'connected',
      orm: 'prisma',
      supabaseHosted: false,
    });
  });
});
