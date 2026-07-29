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

const AUTH = { Authorization: 'Bearer test' };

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

describe('task status PATCH handler', () => {
  // Seed: id '1' is DONE (i%3===0). PATCH it to TODO and confirm the echoed item
  // plus a follow-up GET both reflect the persisted change. (resetDb isolates tests.)
  it('updates status and the subsequent GET reflects it', async () => {
    const patchRes = await fetch(`${BASE}/api/task/1`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...AUTH },
      body: JSON.stringify({ status: 'TODO' }),
    });
    expect(patchRes.status).toBe(200);
    const updated = await patchRes.json();
    expect(updated).toMatchObject({ id: '1', status: 'TODO' });

    const getRes = await fetch(`${BASE}/api/task/1`, { headers: AUTH });
    expect(getRes.status).toBe(200);
    const detail = await getRes.json();
    expect(detail.status).toBe('TODO');
  });

  it('401s without a bearer token', async () => {
    const res = await fetch(`${BASE}/api/task/1`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'TODO' }),
    });
    expect(res.status).toBe(401);
  });

  it('404s for an unknown task id', async () => {
    const res = await fetch(`${BASE}/api/task/99999`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...AUTH },
      body: JSON.stringify({ status: 'DONE' }),
    });
    expect(res.status).toBe(404);
  });
});
