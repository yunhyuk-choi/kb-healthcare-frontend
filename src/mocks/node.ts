import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// Used by Vitest (jsdom) so tests exercise the same handlers as the browser.
export const server = setupServer(...handlers);
