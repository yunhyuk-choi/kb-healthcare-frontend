import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { authStore } from '@/stores/authStore';
import type { AuthTokenResponse } from '@/shared/types/api';

/**
 * Shared axios instance.
 * - baseURL '' → same-origin; in this project every request is intercepted by MSW.
 * - withCredentials → the refresh-token cookie rides along on /api/refresh.
 */
export const api = axios.create({
  baseURL: '',
  withCredentials: true,
});

// Attach the current access token to every outgoing request.
api.interceptors.request.use((config) => {
  const token = authStore.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// --- 401 → refresh → retry ---------------------------------------------------
// Single-flight: if several requests 401 at once, they all await ONE refresh call
// instead of each firing its own, then replay with the new token.
let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  // Use bare axios (not `api`) so this call skips the interceptors below and
  // cannot recurse into itself.
  const res = await axios.post<AuthTokenResponse>('/api/refresh', null, {
    withCredentials: true,
  });
  const token = res.data.accessToken;
  authStore.setToken(token);
  return token;
}

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined;
    const status = error.response?.status;

    const isRefreshCall = config?.url?.includes('/api/refresh');
    if (status !== 401 || !config || config._retry || isRefreshCall) {
      return Promise.reject(error);
    }

    config._retry = true;
    try {
      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
      const token = await refreshPromise;
      config.headers.Authorization = `Bearer ${token}`;
      return api(config);
    } catch (refreshError) {
      // Refresh failed → session is dead. Clear the token; route guards will
      // redirect to /sign-in once the app observes the unauthenticated state.
      authStore.clear();
      return Promise.reject(refreshError);
    }
  },
);

/**
 * Attempt a silent session restore on app boot. If the refresh cookie is present
 * the server returns a fresh access token; otherwise we stay logged out. Failure
 * is expected and swallowed. Runs AFTER first paint (see main.tsx) so the refresh
 * round-trip is not on the critical rendering path; route guards wait on
 * `authStore.isReady()` instead.
 */
export async function bootstrapAuth(): Promise<void> {
  try {
    await refreshAccessToken();
  } catch {
    /* not logged in — no-op */
  } finally {
    authStore.markReady();
  }
}
