import jwt from 'jsonwebtoken';
import env from '../../src/config/env.js';
import {
  hashToken,
  parseDurationToMs,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '../../src/utils/jwt.js';
import {
  registerSchema,
  loginSchema,
} from '../../src/modules/auth/auth.validation.js';

describe('Phase 3 (Unit): JWT Utilities & Auth Validation', () => {
  describe('JWT & Token Hashing', () => {
    it('signs and verifies access token with minimal payload (sub, role, type)', () => {
      const token = signAccessToken({ userId: 'user-123', role: 'USER' });
      const decoded = verifyAccessToken(token);

      expect(decoded.sub).toBe('user-123');
      expect(decoded.role).toBe('USER');
      expect(decoded.type).toBe('access');
      expect(decoded.password).toBeUndefined();
      expect(decoded.email).toBeUndefined();
    });

    it('rejects expired access tokens', () => {
      const expiredToken = jwt.sign(
        { sub: 'user-123', role: 'USER', type: 'access' },
        env.JWT_ACCESS_SECRET,
        { expiresIn: '-1s' }
      );

      expect(() => verifyAccessToken(expiredToken)).toThrow(/expired/i);
    });

    it('rejects access tokens signed with wrong secret', () => {
      const badToken = jwt.sign(
        { sub: 'user-123', role: 'USER', type: 'access' },
        'wrong-secret-key-that-does-not-match-32-chars'
      );

      expect(() => verifyAccessToken(badToken)).toThrow();
    });

    it('signs and verifies refresh tokens and produces deterministic SHA-256 hashes', () => {
      const token = signRefreshToken({ userId: 'user-123', tokenId: 'tok-1' });
      const decoded = verifyRefreshToken(token);

      expect(decoded.sub).toBe('user-123');
      expect(decoded.jti).toBe('tok-1');
      expect(decoded.type).toBe('refresh');

      const hashA = hashToken(token);
      const hashB = hashToken(token);
      expect(hashA).toBe(hashB);
      expect(hashA).toHaveLength(64);
    });

    it('parses duration strings to milliseconds accurately and rejects invalid formats', () => {
      expect(parseDurationToMs('15m')).toBe(15 * 60 * 1000);
      expect(parseDurationToMs('7d')).toBe(7 * 24 * 60 * 60 * 1000);
      expect(parseDurationToMs('30s')).toBe(30 * 1000);
      expect(parseDurationToMs('2h')).toBe(2 * 60 * 60 * 1000);
      expect(parseDurationToMs(60)).toBe(60 * 1000);
      expect(() => parseDurationToMs('invalid')).toThrow(/Unsupported token duration/);
    });

    it('rejects tokens with mismatched type claims', () => {
      const refreshAsAccess = signRefreshToken({ userId: 'u1', tokenId: 't1' });
      expect(() => verifyAccessToken(refreshAsAccess)).toThrow();

      const wrongTypeAccess = jwt.sign(
        { sub: 'u1', type: 'refresh' },
        env.JWT_ACCESS_SECRET
      );
      expect(() => verifyAccessToken(wrongTypeAccess)).toThrow();

      const wrongTypeRefresh = jwt.sign(
        { sub: 'u1', jti: 't1', type: 'access' },
        env.JWT_REFRESH_SECRET
      );
      expect(() => verifyRefreshToken(wrongTypeRefresh)).toThrow();
    });
  });

  describe('Auth Zod Validation Schemas', () => {
    it('accepts valid registration payload and normalizes email', () => {
      const parsed = registerSchema.parse({
        name: '  Alice Example  ',
        email: 'Alice@Example.com',
        password: 'StrongPassword123!',
      });

      expect(parsed).toEqual({
        name: 'Alice Example',
        email: 'alice@example.com',
        password: 'StrongPassword123!',
      });
    });

    it('rejects unexpected role field without key during public registration and accepts elevated role with key', () => {
      const result = registerSchema.safeParse({
        name: 'Bob',
        email: 'bob@example.com',
        password: 'StrongPassword123!',
        role: 'SUPER_ADMIN',
      });

      expect(result.success).toBe(false);

      const adminWithKey = registerSchema.safeParse({
        name: 'Admin Bob',
        email: 'adminbob@example.com',
        password: 'StrongPassword123!',
        role: 'ADMIN',
        registrationKey: 'some-admin-invite-key',
      });
      expect(adminWithKey.success).toBe(true);

      const userWithExtraKey = registerSchema.safeParse({
        name: 'User Bob',
        email: 'userbob@example.com',
        password: 'StrongPassword123!',
        role: 'USER',
        registrationKey: 'should-not-send-for-user',
      });
      expect(userWithExtraKey.success).toBe(false);
    });

    it('rejects weak passwords and invalid emails', () => {
      expect(
        registerSchema.safeParse({
          name: 'Bob',
          email: 'not-an-email',
          password: 'short',
        }).success
      ).toBe(false);

      expect(
        loginSchema.safeParse({
          email: 'bob@example.com',
          password: '',
        }).success
      ).toBe(false);
    });
  });
});
