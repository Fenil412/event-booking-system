import ApiResponse from '../../utils/ApiResponse.js';
import asyncHandler from '../../utils/asyncHandler.js';
import {
  clearAuthCookies,
  generateCsrfToken,
  REFRESH_COOKIE_NAME,
  setAuthCookies,
  setCsrfCookie,
} from '../../utils/cookie.js';
import * as authService from './auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.registerUser(
    req.validated.body
  );

  setAuthCookies(res, { accessToken, refreshToken, req });

  const response = new ApiResponse(201, 'User registered successfully', { user });
  return res.status(response.statusCode).json(response.toJSON());
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(
    req.validated.body
  );

  setAuthCookies(res, { accessToken, refreshToken, req });

  const response = new ApiResponse(200, 'Login successful', { user });
  return res.status(response.statusCode).json(response.toJSON());
});

export const refresh = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

  try {
    const { user, accessToken, refreshToken } =
      await authService.refreshSession(rawRefreshToken);

    setAuthCookies(res, { accessToken, refreshToken, req });

    const response = new ApiResponse(200, 'Session refreshed successfully', {
      user,
    });
    return res.status(response.statusCode).json(response.toJSON());
  } catch (error) {
    clearAuthCookies(res, req);
    throw error;
  }
});

export const logout = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
  await authService.logoutSession(rawRefreshToken);
  clearAuthCookies(res, req);

  const response = new ApiResponse(200, 'Logged out successfully', null);
  return res.status(response.statusCode).json(response.toJSON());
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  const response = new ApiResponse(200, 'Authenticated user retrieved', { user });
  return res.status(response.statusCode).json(response.toJSON());
});

export const getCsrfToken = asyncHandler(async (req, res) => {
  const csrfToken = setCsrfCookie(res, generateCsrfToken(), req);

  const response = new ApiResponse(200, 'CSRF token issued', { csrfToken });
  return res.status(response.statusCode).json(response.toJSON());
});
