import { useSyncExternalStore } from 'react';

// In-memory access-token store (client auth slice) with a tiny pub/sub.
//
// PRODUCTION ASSUMPTION (mocked here — see src/mocks/handlers.ts):
//   - accessToken is held in memory only, never in localStorage/sessionStorage,
//     to shrink the XSS token-theft surface.
//   - The refresh token lives in an httpOnly, Secure cookie set by the server and
//     is invisible to JS. On a hard reload the in-memory token is gone, so the app
//     calls POST /api/refresh on boot to silently restore the session.
//   - MSW cannot set a real httpOnly cookie in the browser, so the mock uses a
//     normal cookie to emulate "a refresh session exists".

let accessToken: string | null = null;
// Whether the boot-time silent refresh has finished. Guards route redirects so a
// returning user isn't flashed to /sign-in before the session is restored.
let ready = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export const authStore = {
  getToken: (): string | null => accessToken,
  setToken: (token: string | null) => {
    accessToken = token;
    emit();
  },
  clear: () => {
    accessToken = null;
    emit();
  },
  isReady: (): boolean => ready,
  markReady: () => {
    ready = true;
    emit();
  },
  subscribe: (listener: () => void): (() => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

/** Selective subscription: re-renders only when the auth boolean flips. */
export function useIsAuthenticated(): boolean {
  return useSyncExternalStore(
    authStore.subscribe,
    () => accessToken !== null,
    () => false,
  );
}

/** Whether the boot-time session restore has completed. */
export function useAuthReady(): boolean {
  return useSyncExternalStore(
    authStore.subscribe,
    () => ready,
    () => true, // SSR/tests: treat as ready so guards resolve immediately
  );
}
