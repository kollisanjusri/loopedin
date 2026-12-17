// client/src/utils/api.js

import axios from 'axios';

const DEFAULT_API_BASE_URL = 'http://localhost:5001/api';
const PUBLIC_AUTH_PATH_RE = /^\/?auth\/(login|register)(?:[?#]|$)/;

export const resolveApiBaseUrl = (rawUrl = import.meta.env.VITE_API_URL) => {
  const trimmed = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  return (trimmed || DEFAULT_API_BASE_URL).replace(/\/+$/, '');
};

const defaultRedirectToLogin = () => {
  if (typeof window !== 'undefined' && window.location) {
    if (window.location.pathname !== '/login') {
      window.location.assign('/login');
    }
  }
};

const authHandlers = {
  getToken: () => null,
  logout: () => {},
  redirectToLogin: defaultRedirectToLogin,
};

export const registerAuthHandlers = (handlers = {}) => {
  if (typeof handlers.getToken === 'function') {
    authHandlers.getToken = handlers.getToken;
  }
  if (typeof handlers.logout === 'function') {
    authHandlers.logout = handlers.logout;
  }
  if (typeof handlers.redirectToLogin === 'function') {
    authHandlers.redirectToLogin = handlers.redirectToLogin;
  }
};

const isPublicAuthRequest = (url = '') => {
  const normalizedPath = String(url).replace(/^https?:\/\/[^/]+/i, '');
  const basePath = resolveApiBaseUrl().replace(/^https?:\/\/[^/]+/i, '');
  const relative =
    basePath && normalizedPath.startsWith(basePath)
      ? normalizedPath.slice(basePath.length)
      : normalizedPath;
  return PUBLIC_AUTH_PATH_RE.test(relative);
};

export const api = axios.create({
  baseURL: resolveApiBaseUrl(),
});

api.interceptors.request.use((config) => {
  if (isPublicAuthRequest(config.url)) {
    return config;
  }

  const token = authHandlers.getToken();
  if (token) {
    config.headers = config.headers || {};
    if (!config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config._authToken = token;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url;
    const requestToken = error?.config?._authToken;
    const message = error?.response?.data?.message;

    if (
      status === 401 &&
      !isPublicAuthRequest(requestUrl) &&
      message !== 'Invalid or unauthorized News API key'
    ) {
      const currentToken = authHandlers.getToken();
      if (requestToken && currentToken && currentToken === requestToken) {
        authHandlers.logout();
        authHandlers.redirectToLogin();
      }
    }

    return Promise.reject(error);
  }
);

export default api;
