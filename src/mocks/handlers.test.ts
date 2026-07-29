import { describe, expect, it } from 'vitest';

// Hit the MSW handlers with native fetch (intercepted by msw/node) to prove the
// mock layer matches the OAS contract. MSW resolves the relative handler paths
// against the jsdom origin, so requests must target that same origin.
const BASE = window.location.origin;

function postJson(path: string, body: unknown) {
  return fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('sign-in handler', () => {
  it('returns access + refresh tokens for the demo credentials', async () => {
    const res = await postJson('/api/sign-in', {
      email: 'test@example.com',
      password: 'password123',
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.accessToken).toBeTruthy();
    expect(data.refreshToken).toBeTruthy();
  });

  it('rejects bad credentials with 400 + errorMessage', async () => {
    const res = await postJson('/api/sign-in', {
      email: 'nope@example.com',
      password: 'wrongpass',
    });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.errorMessage).toEqual(expect.any(String));
  });
});

describe('protected endpoints', () => {
  it('401s without a bearer token', async () => {
    const res = await fetch(`${BASE}/api/dashboard`);
    expect(res.status).toBe(401);
  });

  it('returns dashboard metrics with a bearer token', async () => {
    const res = await fetch(`${BASE}/api/dashboard`, {
      headers: { Authorization: 'Bearer test' },
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toMatchObject({
      numOfTask: expect.any(Number),
      numOfRestTask: expect.any(Number),
      numOfDoneTask: expect.any(Number),
    });
  });
});

describe('task list handler', () => {
  it('filters to only DONE tasks when status=DONE', async () => {
    const res = await fetch(`${BASE}/api/task?page=1&status=DONE`, {
      headers: { Authorization: 'Bearer test' },
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.data).toHaveLength(20);
    expect(
      data.data.every((t: { status: string }) => t.status === 'DONE'),
    ).toBe(true);
    expect(data.hasNext).toBe(true);
  });
});
