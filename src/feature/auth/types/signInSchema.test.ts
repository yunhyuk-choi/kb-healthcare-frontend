import { describe, expect, it } from 'vitest';
import { signInSchema } from './signInSchema';

const valid = { email: 'test@example.com', password: 'password123' };

describe('signInSchema', () => {
  it('accepts a valid email + password', () => {
    expect(signInSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects a malformed email', () => {
    expect(signInSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(false);
  });

  it('rejects a password shorter than 8 chars (boundary)', () => {
    expect(signInSchema.safeParse({ ...valid, password: 'abc1234' }).success).toBe(false); // 7
    expect(signInSchema.safeParse({ ...valid, password: 'abcd1234' }).success).toBe(true); // 8
  });

  it('rejects a password longer than 24 chars (boundary)', () => {
    expect(signInSchema.safeParse({ ...valid, password: 'a'.repeat(25) }).success).toBe(false);
    expect(signInSchema.safeParse({ ...valid, password: 'a'.repeat(24) }).success).toBe(true);
  });

  it('rejects non-alphanumeric characters (OAS pattern)', () => {
    expect(signInSchema.safeParse({ ...valid, password: 'pass word' }).success).toBe(false);
    expect(signInSchema.safeParse({ ...valid, password: 'pass!!!!!' }).success).toBe(false);
  });
});
