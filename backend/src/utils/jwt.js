import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

const UNIT_TO_MS = {
  ms: 1,
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

/**
 * Parses duration strings such as '15m', '7d', '30s', '2h' into milliseconds.
 * @param {string} duration
 * @returns {number}
 */
export function parseDurationToMs(duration) {
  if (typeof duration === 'number' && Number.isFinite(duration)) {
    return duration * 1000;
  }

  const match = String(duration)
    .trim()
    .match(/^(\d+)(ms|s|m|h|d)$/i);

  if (!match) {
    throw new Error(`Unsupported token duration format: ${duration}`);
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  return amount * UNIT_TO_MS[unit];
}

export function signAccessToken({ userId, role }) {
  return jwt.sign(
    {
      sub: userId,
      role,
      type: 'access',
    },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    }
  );
}

export function verifyAccessToken(token) {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
  if (decoded?.type !== 'access' || !decoded?.sub) {
    throw new jwt.JsonWebTokenError('Invalid access token payload');
  }
  return decoded;
}

export function signRefreshToken({ userId, tokenId }) {
  return jwt.sign(
    {
      sub: userId,
      jti: tokenId,
      type: 'refresh',
    },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    }
  );
}

export function verifyRefreshToken(token) {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
  if (decoded?.type !== 'refresh' || !decoded?.sub || !decoded?.jti) {
    throw new jwt.JsonWebTokenError('Invalid refresh token payload');
  }
  return decoded;
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}
