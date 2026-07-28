import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/shared/styles/theme.css';
import { AppProviders } from '@/app/providers';
import { bootstrapAuth } from '@/shared/lib/apiClient';

async function enableMocking() {
  // This assignment ships no real backend, so MSW runs in EVERY environment —
  // including production builds, so a deployed demo works end-to-end. In a real
  // app you'd gate this behind an env flag and point axios at the real API.
  const { worker } = await import('@/mocks/browser');
  await worker.start({ onUnhandledRequest: 'bypass' });
}

async function bootstrap() {
  await enableMocking();
  await bootstrapAuth(); // silent session restore before first paint
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <AppProviders />
    </StrictMode>,
  );
}

void bootstrap();
