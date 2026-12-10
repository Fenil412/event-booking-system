import bcrypt from 'bcrypt';
import { disconnectDatabase, getPrismaClient } from '../src/config/database.js';
import env from '../src/config/env.js';
import logger from '../src/config/logger.js';

const BCRYPT_ROUNDS = 12;

async function seedSuperAdmin() {
  const prisma = getPrismaClient();
  const normalizedEmail = env.SEED_SUPER_ADMIN_EMAIL.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true, email: true, role: true },
  });

  if (existingUser) {
    logger.info(
      { userId: existingUser.id, role: existingUser.role },
      'Initial SUPER_ADMIN already exists; skipping seed creation'
    );
    return existingUser;
  }

  const passwordHash = await bcrypt.hash(env.SEED_SUPER_ADMIN_PASSWORD, BCRYPT_ROUNDS);

  const superAdmin = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name: env.SEED_SUPER_ADMIN_NAME.trim(),
        email: normalizedEmail,
        passwordHash,
        role: 'SUPER_ADMIN',
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: created.id,
        action: 'SYSTEM_SEED_SUPER_ADMIN',
        entityType: 'User',
        entityId: created.id,
        metadata: {
          email: created.email,
          role: created.role,
        },
      },
    });

    return created;
  });

  logger.info({ userId: superAdmin.id }, 'Initial SUPER_ADMIN created via seed');
  return superAdmin;
}

async function main() {
  try {
    await seedSuperAdmin();
  } catch (error) {
    logger.error({ err: error }, 'Database seed failed');
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

main();
