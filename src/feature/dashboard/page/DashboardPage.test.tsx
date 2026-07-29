import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { authStore } from '@/stores/authStore';
import { renderWithProviders } from '@/test/utils';
import { DashboardPage } from './DashboardPage';

// Checklist (대시보드): 일=numOfTask, 해야 할 일=numOfRestTask, 한 일=numOfDoneTask.
beforeEach(() => authStore.setToken('test-token'));
afterEach(() => authStore.clear());

describe('DashboardPage', () => {
  it('renders the three metrics from GET /api/dashboard', async () => {
    renderWithProviders(<DashboardPage />);

    // Each metric is a <dt> label + <dd> value pair.
    const read = async (label: string) => {
      const dt = await screen.findByText(label);
      const dd = dt.nextElementSibling;
      return Number(dd?.textContent);
    };

    await waitFor(() => expect(screen.getByText('일')).toBeInTheDocument());
    const total = await read('일');
    const rest = await read('해야 할 일');
    const done = await read('한 일');

    expect(Number.isFinite(total)).toBe(true);
    // Invariant regardless of how many tasks other tests deleted: total = rest + done.
    expect(total).toBe(rest + done);
  });
});
