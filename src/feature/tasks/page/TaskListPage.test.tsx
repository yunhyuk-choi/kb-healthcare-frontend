import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { authStore } from '@/stores/authStore';
import { createTestQueryClient } from '@/test/utils';
import { TaskListPage } from './TaskListPage';

// jsdom has no layout engine, so give elements a measurable size and a no-op
// ResizeObserver — otherwise @tanstack/react-virtual renders zero rows.
const originalRect = Element.prototype.getBoundingClientRect;
const originalRO = global.ResizeObserver;
const VIEWPORT = { width: 800, height: 600 };
beforeAll(() => {
  // ResizeObserver that immediately reports a 800x600 box so react-virtual has a
  // non-zero viewport and computes a visible range.
  global.ResizeObserver = class {
    private cb: ResizeObserverCallback;
    constructor(cb: ResizeObserverCallback) {
      this.cb = cb;
    }
    observe(el: Element) {
      this.cb(
        [
          {
            target: el,
            contentRect: VIEWPORT,
            borderBoxSize: [{ inlineSize: VIEWPORT.width, blockSize: VIEWPORT.height }],
          } as unknown as ResizeObserverEntry,
        ],
        this,
      );
    }
    unobserve() {}
    disconnect() {}
  };
  Element.prototype.getBoundingClientRect = () =>
    ({ ...VIEWPORT, top: 0, left: 0, right: 800, bottom: 600, x: 0, y: 0, toJSON() {} }) as DOMRect;
});
afterAll(() => {
  Element.prototype.getBoundingClientRect = originalRect;
  global.ResizeObserver = originalRO;
});

// Exposes the current URL search string so tests can assert filter → URL sync.
function LocationProbe() {
  const location = useLocation();
  return <div data-testid="search">{location.search}</div>;
}

function renderList(initialEntry = '/task') {
  const client = createTestQueryClient();
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <LocationProbe />
        <Routes>
          <Route path="/task" element={<TaskListPage />} />
          <Route path="/task/:id" element={<div>상세 화면</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => authStore.setToken('test-token'));
afterEach(() => authStore.clear());

describe('TaskListPage', () => {
  // Checklist: 카드 목록 + 가상 스크롤(보이는 것만 렌더).
  it('renders visible task cards but virtualizes off-screen ones', async () => {
    renderList();
    // First page cards render...
    expect(await screen.findByText('할 일 #1')).toBeInTheDocument();
    // ...but a far-down item is NOT in the DOM (proves windowing, not all 137 rows).
    expect(screen.queryByText('할 일 #100')).toBeNull();
  });

  // Checklist: 할 일을 클릭 시 상세 페이지로 이동.
  it('navigates to the detail page when a card is clicked', async () => {
    const user = userEvent.setup();
    renderList();
    const card = await screen.findByText('할 일 #1');
    await user.click(card);
    await waitFor(() => expect(screen.getByText('상세 화면')).toBeInTheDocument());
  });

  // Status filter: default = 전체 (no status param), cards render.
  it('defaults to 전체 (no filter) and renders cards', async () => {
    renderList();
    expect(await screen.findByText('할 일 #1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '전체', pressed: true })).toBeInTheDocument();
  });

  // Clicking 완료 sets ?status=DONE and shows only DONE cards.
  // Seed: done = i % 3 === 0, id = String(i+1) → id '1' DONE, id '2' TODO.
  it('filters to DONE when 완료 is clicked and syncs the URL', async () => {
    const user = userEvent.setup();
    renderList();
    // Under 전체, a TODO card (id '2') is visible.
    expect(await screen.findByText('할 일 #2')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '완료' }));

    await waitFor(() => expect(screen.getByTestId('search').textContent).toContain('status=DONE'));
    expect(await screen.findByText('할 일 #1')).toBeInTheDocument(); // DONE card shows
    await waitFor(() => expect(screen.queryByText('할 일 #2')).toBeNull()); // TODO card gone
    expect(screen.getByRole('button', { name: '완료', pressed: true })).toBeInTheDocument();
  });

  // Landing directly on ?status=TODO shows 할 일 active and only TODO cards.
  it('reads status=TODO from the URL on landing and shows only TODO cards', async () => {
    renderList('/task?status=TODO');
    expect(await screen.findByText('할 일 #2')).toBeInTheDocument(); // first TODO card
    expect(screen.getByRole('button', { name: '할 일', pressed: true })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('할 일 #1')).toBeNull()); // DONE card hidden
  });
});
