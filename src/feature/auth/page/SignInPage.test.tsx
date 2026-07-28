import { afterEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { authStore } from '@/stores/authStore';
import { createTestQueryClient } from '@/test/utils';
import { SignInPage } from './SignInPage';

function renderSignIn() {
  const client = createTestQueryClient();
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/sign-in']}>
        <Routes>
          <Route path="/" element={<div>홈 화면</div>} />
          <Route path="/sign-in" element={<SignInPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => authStore.clear());

describe('SignInPage (behavior)', () => {
  it('keeps 로그인 disabled until the form is valid', async () => {
    const user = userEvent.setup();
    renderSignIn();

    const button = screen.getByRole('button', { name: '로그인' });
    expect(button).toBeDisabled();

    await user.type(screen.getByLabelText('이메일'), 'test@example.com');
    await user.type(screen.getByLabelText('비밀번호'), 'password123');

    await waitFor(() => expect(button).toBeEnabled());
  });

  it('shows the server error message in a modal on bad credentials', async () => {
    const user = userEvent.setup();
    renderSignIn();

    await user.type(screen.getByLabelText('이메일'), 'nope@example.com');
    await user.type(screen.getByLabelText('비밀번호'), 'wrongpass1');
    await user.click(screen.getByRole('button', { name: '로그인' }));

    expect(await screen.findByText('로그인 실패')).toBeInTheDocument();
    expect(await screen.findByText(/올바르지 않습니다/)).toBeInTheDocument();
    expect(authStore.getToken()).toBeNull();
  });

  it('signs in with the demo credentials and navigates home', async () => {
    const user = userEvent.setup();
    renderSignIn();

    await user.type(screen.getByLabelText('이메일'), 'test@example.com');
    await user.type(screen.getByLabelText('비밀번호'), 'password123');
    await user.click(screen.getByRole('button', { name: '로그인' }));

    expect(await screen.findByText('홈 화면')).toBeInTheDocument();
    expect(authStore.getToken()).toBeTruthy();
  });
});
