import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authStore } from '@/stores/authStore';

/**
 * Log out: drop the in-memory access token, clear cached queries, and return to
 * /sign-in. Also removes the mock refresh cookie so a reload does NOT silently
 * restore the session (useful for repeated login testing).
 *
 * PRODUCTION NOTE: the refresh token would be an httpOnly cookie the browser
 * can't clear from JS — logout would call a server endpoint that unsets it. MSW
 * sets a normal cookie here, so we can clear it client-side.
 */
export function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return () => {
    authStore.clear();
    document.cookie = 'token=; Path=/; Max-Age=0; SameSite=Lax';
    queryClient.clear();
    navigate('/sign-in', { replace: true });
  };
}
