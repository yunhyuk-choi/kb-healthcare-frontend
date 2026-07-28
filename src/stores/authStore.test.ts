import { afterEach, describe, expect, it } from 'vitest';
import { authStore } from './authStore';

afterEach(() => authStore.clear());

describe('authStore', () => {
  it('sets and reads the access token', () => {
    authStore.setToken('abc');
    expect(authStore.getToken()).toBe('abc');
  });

  it('clears the token', () => {
    authStore.setToken('abc');
    authStore.clear();
    expect(authStore.getToken()).toBeNull();
  });

  it('notifies subscribers and stops after unsubscribe', () => {
    let calls = 0;
    const unsubscribe = authStore.subscribe(() => {
      calls += 1;
    });
    authStore.setToken('x');
    unsubscribe();
    authStore.setToken('y');
    expect(calls).toBe(1);
  });
});
