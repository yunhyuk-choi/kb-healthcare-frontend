import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useIsAuthenticated, useAuthReady } from '@/stores/authStore';
import { Spinner } from '@/components/ui/Feedback';

/** Route guard: bounces unauthenticated users to /sign-in, remembering where they came from. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const authed = useIsAuthenticated();
  const ready = useAuthReady();
  const location = useLocation();

  // Wait for the boot-time session restore before deciding, so a returning user
  // (refresh cookie present) isn't flashed to /sign-in.
  if (!ready) {
    return <Spinner label="세션 확인 중…" />;
  }
  if (!authed) {
    return <Navigate to="/sign-in" replace state={{ from: location }} />;
  }
  return <>{children}</>;
}
