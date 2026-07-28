import { useSyncExternalStore } from 'react';
import { tokenStore } from './tokenStore';

/** Reactively tracks whether an access token is currently held. */
export function useIsAuthenticated(): boolean {
  return useSyncExternalStore(
    tokenStore.subscribe,
    () => tokenStore.get() !== null,
    () => false,
  );
}
