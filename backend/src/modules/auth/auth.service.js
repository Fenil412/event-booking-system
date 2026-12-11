import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import { getPrismaClient } from '../../config/database.js';
import env from '../../config/env.js';
import logger from '../../config/logger.js';
import ApiError from '../../utils/ApiError.js';
import {
  hashToken,
  parseDurationToMs,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../utils/jwt.js';

const BCRYPT_ROUNDS = 12;
const DUMMY_PASSWORD_HASH =
  '$2b$12$C6UzMDM.H6dfI/f/IKcEe.6R9N2aP2f5Q/8nV9h2K5G7y1Z6b9Q1y';

const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

async function issueSessionTokens(tx, user) {
  const tokenId = crypto.randomUUID();
  const accessToken = signAccessToken({ userId: user.id, role: user.role });
  const refreshToken = signRefreshToken({ userId: user.id, tokenId });
  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date(
    Date.now() + parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN)
  );

  await tx.refreshToken.create({
    data: {
      id: tokenId,
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  return { tokenId, accessToken, refreshToken };
}

function constantTimeSecretMatch(provided, expected) {
  if (!provided || !expected) return false;
  const providedDigest = crypto.createHash('sha256').update(String(provided), 'utf8').digest();
  const expectedDigest = crypto.createHash('sha256').update(String(expected), 'utf8').digest();
  return crypto.timingSafeEqual(providedDigest, expectedDigest);
}

export async function registerUser({
  name,
  email,
  password,
  role = 'USER',
  registrationKey,
}) {
  const assignedRole = role || 'USER';

  if (assignedRole === 'ADMIN') {
    if (!constantTimeSecretMatch(registrationKey, env.ADMIN_REGISTRATION_KEY)) {
      logger.warn(
        { event: 'auth_elevated_register_denied', requestedRole: 'ADMIN' },
        'Rejected admin registration due to invalid authorization key'
      );
      throw new ApiError(403, 'Invalid authorization key for requested role');
    }
  } else if (assignedRole === 'SUPER_ADMIN') {
    if (!constantTimeSecretMatch(registrationKey, env.SUPER_ADMIN_REGISTRATION_KEY)) {
      logger.warn(
        { event: 'auth_elevated_register_denied', requestedRole: 'SUPER_ADMIN' },
        'Rejected super admin registration due to invalid authorization key'
      );
      throw new ApiError(403, 'Invalid authorization key for requested role');
    }
  }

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
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: assignedRole,
          isActive: true,
        },
        select: USER_PUBLIC_SELECT,
      });

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: 'USER_REGISTERED',
          entityType: 'User',
          entityId: user.id,
          metadata: {
            role: user.role,
            elevatedViaKey: assignedRole !== 'USER',
          },
        },
      });

      const tokens = await issueSessionTokens(tx, user);
      return { user, ...tokens };
    });

    logger.info({ userId: result.user.id, role: result.user.role }, 'User registered successfully');
    return result;
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new ApiError(409, 'Email is already registered');
    }
    throw error;
  }
}

export async function loginUser({ email, password }) {
  const prisma = getPrismaClient();

  const userRecord = await prisma.user.findUnique({
    where: { email },
    select: {
      ...USER_PUBLIC_SELECT,
      passwordHash: true,
    },
  });

  const hashToVerify = userRecord ? userRecord.passwordHash : DUMMY_PASSWORD_HASH;
  const isPasswordValid = await bcrypt.compare(password, hashToVerify);

  if (!userRecord || !isPasswordValid) {
    logger.warn({ event: 'auth_login_failed' }, 'Failed login attempt');
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!userRecord.isActive) {
    logger.warn(
      { userId: userRecord.id, event: 'auth_login_deactivated' },
      'Login blocked for deactivated account'
    );
    throw new ApiError(403, 'Account is deactivated');
  }

  const { passwordHash: _omitted, ...user } = userRecord;

  const tokens = await prisma.$transaction((tx) => issueSessionTokens(tx, user));

  logger.info({ userId: user.id, role: user.role }, 'User logged in');
  return { user, ...tokens };
}

export async function refreshSession(rawRefreshToken) {
  if (!rawRefreshToken) {
    throw new ApiError(401, 'Refresh token required');
  }

  try {
    verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const prisma = getPrismaClient();
  const tokenHash = hashToken(rawRefreshToken);

  const storedToken = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: USER_PUBLIC_SELECT,
      },
    },
  });

  if (!storedToken) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  if (storedToken.revokedAt !== null || storedToken.replacedByTokenId !== null) {
    await prisma.refreshToken.updateMany({
      where: {
        userId: storedToken.userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    logger.warn(
      { userId: storedToken.userId, event: 'auth_refresh_reuse_detected' },
      'Refresh token reuse detected; revoked all user sessions'
    );
    throw new ApiError(401, 'Refresh token reuse detected');
  }

  if (storedToken.expiresAt <= new Date()) {
    throw new ApiError(401, 'Refresh token expired');
  }

  if (!storedToken.user.isActive) {
    await prisma.refreshToken.updateMany({
      where: { userId: storedToken.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new ApiError(403, 'Account is deactivated');
  }

  const result = await prisma.$transaction(async (tx) => {
    const rotated = await issueSessionTokens(tx, storedToken.user);

    const updatedOld = await tx.refreshToken.updateMany({
      where: {
        id: storedToken.id,
        revokedAt: null,
        replacedByTokenId: null,
      },
      data: {
        revokedAt: new Date(),
        replacedByTokenId: rotated.tokenId,
      },
    });

    if (updatedOld.count === 0) {
      throw new ApiError(401, 'Refresh token reuse detected');
    }

    return {
      user: storedToken.user,
      accessToken: rotated.accessToken,
      refreshToken: rotated.refreshToken,
    };
  });

  logger.info({ userId: result.user.id }, 'Refresh token rotated');
  return result;
}

export async function logoutSession(rawRefreshToken) {
  if (!rawRefreshToken) {
    return;
  }

  const prisma = getPrismaClient();
  const tokenHash = hashToken(rawRefreshToken);

  await prisma.$transaction(async (tx) => {
    await tx.refreshToken.updateMany({
      where: {
        tokenHash,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  });

  logger.info({ event: 'auth_logout' }, 'User logged out');
}

export async function getCurrentUser(userId) {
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
