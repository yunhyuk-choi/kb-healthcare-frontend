import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { authStore } from '@/stores/authStore';
import { createTestQueryClient } from '@/test/utils';
import { TaskDetailPage } from './TaskDetailPage';

function renderDetail(id: string) {
  const client = createTestQueryClient();
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[`/task/${id}`]}>
        <Routes>
          <Route path="/task" element={<div>목록 화면</div>} />
          <Route path="/task/:id" element={<TaskDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => authStore.setToken('test-token'));
afterEach(() => authStore.clear());

describe('TaskDetailPage', () => {
  // Checklist: GET /api/task/:id 결과를 보여준다.
  it('renders the task detail from GET /api/task/:id', async () => {
    renderDetail('2');
    expect(await screen.findByText('할 일 #2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '삭제' })).toBeInTheDocument();
  });

  // Checklist: 404 → 목록으로 돌아갈 수 있는 버튼을 포함한 화면.
  it('shows a not-found screen with a link back to the list on 404', async () => {
    renderDetail('99999');
    expect(await screen.findByText('할 일을 찾을 수 없습니다')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '목록으로' })).toBeInTheDocument();
  });

  // Checklist: 상태 토글 — 스위치로 할 일(TODO) ↔ 완료(DONE) 전환, 뮤테이션+무효화 후 반영.
  it('toggles status via the switch and reflects the persisted change', async () => {
    const user = userEvent.setup();
    renderDetail('2'); // seed id '2' is TODO (i%3!==0)
    await screen.findByText('할 일 #2');

    const toggle = screen.getByRole('switch');
    expect(toggle).toHaveAttribute('aria-checked', 'false');

    await user.click(toggle);

    // After PATCH + detail invalidation refetch, the switch shows the DONE state.
    await waitFor(() =>
      expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true'),
    );
    expect(await screen.findByRole('switch', { name: '완료' })).toBeInTheDocument();
  });

  // Checklist: 삭제 모달 — input이 :id와 일치할 때만 제출 활성화, 제출 시 목록으로 redirect.
  it('enables 제출 only when the typed id matches, then redirects to the list', async () => {
    const user = userEvent.setup();
    renderDetail('3');
    await screen.findByText('할 일 #3');

    await user.click(screen.getByRole('button', { name: '삭제' }));

    const submit = await screen.findByRole('button', { name: '제출' });
    expect(submit).toBeDisabled();

    const input = screen.getByLabelText('ID 확인');
    await user.type(input, '2'); // wrong id
    expect(submit).toBeDisabled();

    await user.clear(input);
    await user.type(input, '3'); // correct id
    await waitFor(() => expect(submit).toBeEnabled());

    await user.click(submit);
    expect(await screen.findByText('목록 화면')).toBeInTheDocument();
  });
});
