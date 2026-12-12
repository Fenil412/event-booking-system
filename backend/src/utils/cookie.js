import crypto from 'node:crypto';
import env from '../config/env.js';
import { parseDurationToMs } from './jwt.js';

export const ACCESS_COOKIE_NAME = 'accessToken';
export const REFRESH_COOKIE_NAME = 'refreshToken';

export function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

function isCrossOriginHttpsRequest(req) {
  if (!req) return false;
  const origin = req.get?.('Origin');
  const host = req.get?.('Host');
  if (!origin || !host) return false;

  const isHttps =
    Boolean(req.secure) ||
    String(req.get?.('x-forwarded-proto') || '').split(',')[0].trim() === 'https' ||
    env.cookieSecure;

  if (!isHttps) return false;

  try {
    const parsedOrigin = new URL(origin);
    const originHost = parsedOrigin.host.toLowerCase();
    const requestHost = host.toLowerCase();
    return originHost !== requestHost;
  } catch {
    return false;
  }
}

export function resolveCookieOptions(req) {
  const crossOriginHttps = isCrossOriginHttpsRequest(req);
  const secure = crossOriginHttps ? true : env.cookieSecure;
  const sameSite = crossOriginHttps ? 'none' : env.COOKIE_SAME_SITE;
  const partitioned = Boolean(secure && sameSite === 'none');

  return {
    secure,
    sameSite,
    path: '/',
    partitioned,
  };
}

function appendPartitionedAttribute(res, partitioned) {
  if (!partitioned) return;
  const existing = res.getHeader('Set-Cookie');
  if (!existing) return;

  const list = Array.isArray(existing) ? existing : [String(existing)];
  const updated = list.map((entry) =>
    /;\s*Partitioned\b/i.test(entry) ? entry : `${entry}; Partitioned`
  );
  res.setHeader('Set-Cookie', updated);
}

export function setCsrfCookie(res, csrfToken, req = null) {
  const { partitioned, ...cookieBase } = resolveCookieOptions(req);
  const refreshMaxAge = parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN);

  res.cookie(env.CSRF_COOKIE_NAME, csrfToken, {
    ...cookieBase,
    httpOnly: false,
    maxAge: refreshMaxAge,
  });
  appendPartitionedAttribute(res, partitioned);
  res.setHeader('X-CSRF-Token', csrfToken);
  return csrfToken;
}

export function setAuthCookies(res, { accessToken, refreshToken, csrfToken, req = null }) {
  const accessMaxAge = parseDurationToMs(env.JWT_ACCESS_EXPIRES_IN);
  const refreshMaxAge = parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN);
  const { partitioned, ...cookieBase } = resolveCookieOptions(req);

  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...cookieBase,
    httpOnly: true,
    maxAge: accessMaxAge,
  });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...cookieBase,
    httpOnly: true,
    maxAge: refreshMaxAge,
  });

  const tokenForCsrf = csrfToken || generateCsrfToken();
  res.cookie(env.CSRF_COOKIE_NAME, tokenForCsrf, {
    ...cookieBase,
    httpOnly: false,
    maxAge: refreshMaxAge,
  });

  appendPartitionedAttribute(res, partitioned);
  res.setHeader('X-CSRF-Token', tokenForCsrf);

  return tokenForCsrf;
}

export function clearAuthCookies(res, req = null) {
  const { partitioned, ...cookieBase } = resolveCookieOptions(req);

  res.clearCookie(ACCESS_COOKIE_NAME, {
    ...cookieBase,
    httpOnly: true,
  });

  res.clearCookie(REFRESH_COOKIE_NAME, {
    ...cookieBase,
    httpOnly: true,
  });

  res.clearCookie(env.CSRF_COOKIE_NAME, {
    ...cookieBase,
    httpOnly: false,
  });

  appendPartitionedAttribute(res, partitioned);
}
