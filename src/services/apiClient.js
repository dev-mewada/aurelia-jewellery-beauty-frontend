import axios from 'axios';

export const LIVE_BACKEND_API_URL = 'https://aurelia-jewellery-beauty-backend.onrender.com/api';

export function resolveApiBaseUrl(
  configuredUrl = import.meta.env.VITE_API_BASE_URL,
  isProd = import.meta.env.PROD
) {
  const fallback = isProd
    ? 'https://aurelia-jewellery-beauty-backend.onrender.com/api'
    : 'http://localhost:5000/api';
  const trimmed = String(configuredUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) return fallback;
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();

let inMemoryCsrfToken = null;
let csrfInFlightPromise = null;
let unauthorizedHandler = null;

export function setCsrfToken(token) {
  inMemoryCsrfToken = token || null;
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function ensureCsrfToken() {
  if (inMemoryCsrfToken) return inMemoryCsrfToken;
  if (csrfInFlightPromise) return csrfInFlightPromise;

  csrfInFlightPromise = apiClient
    .get('/auth/csrf-token')
    .then((res) => {
      inMemoryCsrfToken = res.data?.data?.csrfToken || null;
      return inMemoryCsrfToken;
    })
    .catch(() => null)
    .finally(() => {
      csrfInFlightPromise = null;
    });

  return csrfInFlightPromise;
}

apiClient.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const token = await ensureCsrfToken();
    if (token) {
      config.headers['X-CSRF-Token'] = token;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status || 0;
    const reqUrl = String(error.config?.url || '');
    const isAuthProbe =
      reqUrl.includes('/auth/me') ||
      reqUrl.includes('/auth/login') ||
      reqUrl.includes('/auth/register') ||
      reqUrl.includes('/auth/verify-otp');

    if (status === 401 && !isAuthProbe && unauthorizedHandler) {
      unauthorizedHandler();
    }

    const message =
      error.response?.data?.message ||
      (status === 0
        ? 'Unable to reach server. Please check your connection and try again.'
        : error.message) ||
      'Unable to complete request. Please try again.';
    const code = error.response?.data?.code || 'NETWORK_ERROR';
    const normalized = new Error(message);
    normalized.code = code;
    normalized.status = status;
    normalized.details = error.response?.data?.details;
    return Promise.reject(normalized);
  }
);

export default apiClient;
