import { afterEach, describe, expect, it } from 'vitest';
import { tokenStore } from './tokenStore';

afterEach(() => tokenStore.clear());

describe('tokenStore', () => {
  it('sets and reads the access token', () => {
    tokenStore.set('abc');
    expect(tokenStore.get()).toBe('abc');
  });

  it('clears the token', () => {
    tokenStore.set('abc');
    tokenStore.clear();
    expect(tokenStore.get()).toBeNull();
  });

  it('notifies subscribers and stops after unsubscribe', () => {
    let calls = 0;
    const unsubscribe = tokenStore.subscribe(() => {
      calls += 1;
    });
    tokenStore.set('x');
    unsubscribe();
    tokenStore.set('y');
    expect(calls).toBe(1);
  });
});
