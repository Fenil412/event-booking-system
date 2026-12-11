import crypto from 'node:crypto';
import env from '../config/env.js';
import { parseDurationToMs } from './jwt.js';

export const ACCESS_COOKIE_NAME = 'accessToken';
export const REFRESH_COOKIE_NAME = 'refreshToken';

export function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

function baseCookieOptions() {
  return {
    secure: env.cookieSecure,
    sameSite: env.COOKIE_SAME_SITE,
    path: '/',
  };
}

export function setAuthCookies(res, { accessToken, refreshToken, csrfToken }) {
  const accessMaxAge = parseDurationToMs(env.JWT_ACCESS_EXPIRES_IN);
  const refreshMaxAge = parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN);

  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...baseCookieOptions(),
    httpOnly: true,
    maxAge: accessMaxAge,
  });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...baseCookieOptions(),
    httpOnly: true,
    maxAge: refreshMaxAge,
  });

  const tokenForCsrf = csrfToken || generateCsrfToken();
  res.cookie(env.CSRF_COOKIE_NAME, tokenForCsrf, {
    ...baseCookieOptions(),
    httpOnly: false,
    maxAge: refreshMaxAge,
  });

  return tokenForCsrf;
}

export function clearAuthCookies(res) {
  res.clearCookie(ACCESS_COOKIE_NAME, {
    ...baseCookieOptions(),
    httpOnly: true,
  });

  res.clearCookie(REFRESH_COOKIE_NAME, {
    ...baseCookieOptions(),
    httpOnly: true,
  });

  res.clearCookie(env.CSRF_COOKIE_NAME, {
    ...baseCookieOptions(),
    httpOnly: false,
  });
}
