import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/app/theme.css';
import { AppProviders } from '@/app/providers';
import { bootstrapAuth } from '@/lib/apiClient';

async function enableMocking() {
  // This assignment ships no real backend, so MSW runs in EVERY environment —
  // including production builds, so a deployed demo works end-to-end. In a real
  // app you'd gate this behind an env flag and point axios at the real API.
  const { worker } = await import('@/mocks/browser');
  await worker.start({ onUnhandledRequest: 'bypass' });
}

async function bootstrap() {
  await enableMocking(); // MSW must intercept before any request fires
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <AppProviders />
    </StrictMode>,
  );
  // Silent session restore runs AFTER first paint — its network round-trip is off
  // the critical path. Route guards wait on authStore readiness instead.
  void bootstrapAuth();
}

void bootstrap();
