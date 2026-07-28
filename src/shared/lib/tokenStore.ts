// In-memory access-token store with a tiny pub/sub so React can subscribe.
//
// PRODUCTION ASSUMPTION (mocked here — see src/mocks/handlers.ts):
//   - accessToken is held in memory only, never in localStorage/sessionStorage,
//     to shrink the XSS token-theft surface.
//   - The refresh token lives in an httpOnly, Secure cookie set by the server and
//     is invisible to JS. On a hard reload the in-memory access token is gone, so
//     the app calls POST /api/refresh on boot to silently restore the session.
//   - MSW cannot set a *real* httpOnly cookie in the browser, so the mock uses a
//     normal cookie flag to emulate "a refresh session exists".

let accessToken: string | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export const tokenStore = {
  get: (): string | null => accessToken,
  set: (token: string | null) => {
    accessToken = token;
    emit();
  },
  clear: () => {
    accessToken = null;
    emit();
  },
  subscribe: (listener: () => void): (() => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
