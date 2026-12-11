import crypto from 'node:crypto';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from '../utils/cookie.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function tokensMatch(cookieToken, headerToken) {
  const cookieBuf = Buffer.from(String(cookieToken), 'utf8');
  const headerBuf = Buffer.from(String(headerToken), 'utf8');

  if (cookieBuf.length !== headerBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(cookieBuf, headerBuf);
}

/**
 * Double-submit cookie CSRF protection for state-changing requests
 * that carry cookie-based authentication credentials.
 */
export default function csrfProtection(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const hasAuthCookie = Boolean(
    req.cookies?.[ACCESS_COOKIE_NAME] || req.cookies?.[REFRESH_COOKIE_NAME]
  );

  if (!hasAuthCookie) {
    next();
    return;
  }

  const csrfCookie = req.cookies?.[env.CSRF_COOKIE_NAME];
  const csrfHeader = req.get('X-CSRF-Token');

  if (!csrfCookie || !csrfHeader || !tokensMatch(csrfCookie, csrfHeader)) {
    next(new ApiError(403, 'Invalid or missing CSRF token'));
    return;
  }

  next();
}
