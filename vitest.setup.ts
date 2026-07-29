import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './src/mocks/node';
import { resetDb } from './src/mocks/seed';

// Reuse the browser MSW handlers in tests.
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  resetDb(); // isolate tests — the delete flow mutates the shared mock DB
});
afterAll(() => server.close());
