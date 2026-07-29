import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { authStore } from '@/stores/authStore';
import { createTestQueryClient, renderWithProviders } from '@/test/utils';
import { DashboardPage } from './DashboardPage';

// Checklist (대시보드): 일=numOfTask, 해야 할 일=numOfRestTask, 한 일=numOfDoneTask.
beforeEach(() => authStore.setToken('test-token'));
afterEach(() => authStore.clear());

// Exposes the current pathname + search so tests can assert card → task-list nav.
function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{`${location.pathname}${location.search}`}</div>;
}

// Renders the dashboard at index `/`, with `/task` as a stub target so clicking a
// metric card actually navigates and the LocationProbe reports the resulting URL.
function renderDashboard() {
  const client = createTestQueryClient();
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/']}>
        <LocationProbe />
        <Routes>
          <Route index element={<DashboardPage />} />
          <Route path="/task" element={<div>할 일 화면</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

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

  it('navigates to the TODO-filtered task list when the 해야 할 일 card is clicked', async () => {
    const user = userEvent.setup();
    renderDashboard();

    const card = await screen.findByRole('link', { name: /해야 할 일/ });
    await user.click(card);

    await waitFor(() =>
      expect(screen.getByTestId('location').textContent).toBe('/task?status=TODO'),
    );
  });

  it('navigates to the DONE-filtered task list when the 한 일 card is clicked', async () => {
    const user = userEvent.setup();
    renderDashboard();

    const card = await screen.findByRole('link', { name: /한 일/ });
    await user.click(card);

    await waitFor(() =>
      expect(screen.getByTestId('location').textContent).toBe('/task?status=DONE'),
    );
  });

  it('navigates to the unfiltered task list (no status param) when the 일 card is clicked', async () => {
    const user = userEvent.setup();
    renderDashboard();

    // Exact name match so /해야 할 일/ and /한 일/ (which contain 일) don't collide.
    const card = await screen.findByRole('link', { name: /^일\s/ });
    await user.click(card);

    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/task'));
  });
});
