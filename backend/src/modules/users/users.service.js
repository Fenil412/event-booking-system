import bcrypt from 'bcrypt';
import { getPrismaClient } from '../../config/database.js';
import logger from '../../config/logger.js';
import ApiError from '../../utils/ApiError.js';

const BCRYPT_ROUNDS = 12;

export const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export async function getMyProfile(userId) {
  const prisma = getPrismaClient();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: USER_PUBLIC_SELECT,
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return user;
}

export async function updateMyProfile(userId, updates) {
  const prisma = getPrismaClient();

  if (updates.email) {
    const existingWithEmail = await prisma.user.findFirst({
      where: {
        email: updates.email,
        NOT: { id: userId },
      },
      select: { id: true },
    });

    if (existingWithEmail) {
      throw new ApiError(409, 'Email is already in use');
    }
  }

  try {
    const updatedUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: {
          ...(updates.name !== undefined ? { name: updates.name } : {}),
          ...(updates.email !== undefined ? { email: updates.email } : {}),
        },
        select: USER_PUBLIC_SELECT,
      });

      await tx.auditLog.create({
        data: {
          actorId: userId,
          action: 'USER_PROFILE_UPDATED',
          entityType: 'User',
          entityId: userId,
          metadata: {
            updatedFields: Object.keys(updates),
          },
        },
      });

      return user;
    });

    logger.info({ userId }, 'User profile updated');
    return updatedUser;
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new ApiError(409, 'Email is already in use');
    }
    throw error;
  }
}

export async function listUsers({
  page,
  limit,
  role,
  isActive,
  q,
  sortBy,
  sortOrder,
}) {
  const prisma = getPrismaClient();
  const where = {
    ...(role !== undefined ? { role } : {}),
    ...(isActive !== undefined ? { isActive } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: USER_PUBLIC_SELECT,
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getUserById(userId) {
  const prisma = getPrismaClient();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: USER_PUBLIC_SELECT,
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return user;
}

export async function createManagedUser(actorId, { name, email, password, role }) {
  const prisma = getPrismaClient();

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    throw new ApiError(409, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  try {
    const createdUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          role,
          isActive: true,
        },
        select: USER_PUBLIC_SELECT,
      });

      await tx.auditLog.create({
        data: {
          actorId,
          action: 'ADMIN_ACCOUNT_CREATED',
          entityType: 'User',
          entityId: user.id,
          metadata: { role: user.role },
        },
      });

      return user;
    });

    logger.info(
      { actorId, targetUserId: createdUser.id, role: createdUser.role },
      'Managed user account created'
    );
    return createdUser;
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new ApiError(409, 'Email is already registered');
    }
    throw error;
  }
}

export async function updateUserStatus(actorId, targetUserId, isActive) {
  if (actorId === targetUserId) {
    throw new ApiError(400, 'Cannot change your own account status');
  }

  const prisma = getPrismaClient();

  const existing = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: USER_PUBLIC_SELECT,
  });

  if (!existing) {
    throw new ApiError(404, 'User not found');
  }

  const updatedUser = await prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: targetUserId },
      data: { isActive },
      select: USER_PUBLIC_SELECT,
    });

    if (!isActive) {
      await tx.refreshToken.updateMany({
        where: { userId: targetUserId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    await tx.auditLog.create({
      data: {
        actorId,
        action: 'USER_STATUS_UPDATED',
        entityType: 'User',
        entityId: targetUserId,
        metadata: {
          previousStatus: existing.isActive,
          newStatus: isActive,
        },
      },
    });

    return user;
  });

  logger.info(
    { actorId, targetUserId, isActive },
    'User account status updated'
  );
  return updatedUser;
}

export async function updateUserRole(actorId, targetUserId, role) {
  if (actorId === targetUserId) {
    throw new ApiError(400, 'Cannot change your own role');
  }

  const prisma = getPrismaClient();

  const existing = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: USER_PUBLIC_SELECT,
  });

  if (!existing) {
    throw new ApiError(404, 'User not found');
  }

  const updatedUser = await prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: targetUserId },
      data: { role },
      select: USER_PUBLIC_SELECT,
    });

    await tx.auditLog.create({
      data: {
        actorId,
        action: 'USER_ROLE_UPDATED',
        entityType: 'User',
        entityId: targetUserId,
        metadata: {
          previousRole: existing.role,
          newRole: role,
        },
      },
    });

    return user;
  });

  logger.info(
    { actorId, targetUserId, previousRole: existing.role, newRole: role },
    'User role updated'
  );
  return updatedUser;
}
