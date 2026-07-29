import { afterEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { authStore } from '@/stores/authStore';
import { createTestQueryClient } from '@/test/utils';
import { AppLayout } from './AppLayout';

function renderLayout() {
  const client = createTestQueryClient();
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<div>홈</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => authStore.clear());

// Checklist (GNB/LNB): 대시보드/할 일 아이콘 상시, 계정 슬롯은 로그인 여부로 토글.
describe('AppLayout nav', () => {
  it('always shows Dashboard and Task nav, and Login when signed out', () => {
    renderLayout();
    expect(screen.getByTitle('대시보드')).toBeInTheDocument();
    expect(screen.getByTitle('할 일')).toBeInTheDocument();
    expect(screen.getByTitle('로그인')).toBeInTheDocument();
    expect(screen.queryByTitle('회원정보')).toBeNull();
    expect(screen.queryByTitle('로그아웃')).toBeNull();
  });

  it('shows 회원정보 and 로그아웃 (not 로그인) when signed in', () => {
    authStore.setToken('test-token');
    renderLayout();
    expect(screen.getByTitle('회원정보')).toBeInTheDocument();
    expect(screen.getByTitle('로그아웃')).toBeInTheDocument();
    expect(screen.queryByTitle('로그인')).toBeNull();
  });
});
