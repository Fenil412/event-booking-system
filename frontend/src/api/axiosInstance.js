import axios from 'axios';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL = (rawBaseUrl === undefined ? 'http://localhost:4000' : rawBaseUrl).replace(
  /\/+$/,
  ''
);
const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);
const SKIP_REFRESH_PATHS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/logout',
];

let memoryCsrfToken = null;
let refreshPromise = null;
let unauthorizedHandler = null;
let lastAuthSuccessAt = 0;

export function markSessionEstablished() {
  lastAuthSuccessAt = Date.now();
}

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function setMemoryCsrfToken(token) {
  memoryCsrfToken = token || null;
}

export function readCsrfCookie() {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith('csrfToken='));
  if (!match) return null;
  return decodeURIComponent(match.slice('csrfToken='.length));
}

export function clearMemoryCsrfToken() {
  memoryCsrfToken = null;
}

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

async function ensureCsrfToken() {
  const fromCookie = readCsrfCookie();
  if (fromCookie) {
    memoryCsrfToken = fromCookie;
    return fromCookie;
  }

  if (memoryCsrfToken) {
    return memoryCsrfToken;
  }

  const res = await axios.get(`${API_BASE_URL}/api/auth/csrf-token`, {
    withCredentials: true,
  });
  const issued = res.data?.data?.csrfToken || readCsrfCookie();
  memoryCsrfToken = issued || null;
  return memoryCsrfToken;
}

axiosInstance.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  const url = config.url || '';

  if (
    MUTATING_METHODS.has(method) &&
    !url.includes('/api/auth/login') &&
    !url.includes('/api/auth/register')
  ) {
    const token = await ensureCsrfToken();
    if (token) {
      config.headers['X-CSRF-Token'] = token;
    }
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => {
    const headerCsrf = response?.headers?.['x-csrf-token'];
    if (headerCsrf) {
      memoryCsrfToken = headerCsrf;
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || '';

    const shouldAttemptRefresh =
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !SKIP_REFRESH_PATHS.some((path) => url.includes(path));

    if (shouldAttemptRefresh) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = (async () => {
            const csrf = await ensureCsrfToken();
            const refreshRes = await axios.post(
              `${API_BASE_URL}/api/auth/refresh`,
              {},
              {
                withCredentials: true,
                headers: csrf ? { 'X-CSRF-Token': csrf } : {},
              }
            );
            const updatedCsrf =
              refreshRes?.headers?.['x-csrf-token'] || readCsrfCookie();
            if (updatedCsrf) memoryCsrfToken = updatedCsrf;
          })().finally(() => {
            refreshPromise = null;
          });
        }

        await refreshPromise;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        clearMemoryCsrfToken();
        const justSignedIn = lastAuthSuccessAt > 0 && Date.now() - lastAuthSuccessAt < 8000;
        lastAuthSuccessAt = 0;
        if (unauthorizedHandler) {
          unauthorizedHandler({ cookieBlocked: justSignedIn });
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error, fallback = 'Something went wrong') {
  const data = error?.response?.data;
  if (data?.errors?.length) {
    return data.errors.map((e) => e.message).join(' · ');
  }
  return data?.message || error?.message || fallback;
}

export default axiosInstance;
