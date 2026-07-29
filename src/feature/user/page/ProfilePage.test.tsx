import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { authStore } from '@/stores/authStore';
import { renderWithProviders } from '@/test/utils';
import { db } from '@/mocks/seed';
import { ProfilePage } from './ProfilePage';

// Checklist (회원정보): GET /api/user 결과(name, memo)를 보여준다.
beforeEach(() => authStore.setToken('test-token'));
afterEach(() => authStore.clear());

describe('ProfilePage', () => {
  it('renders the user name and memo from GET /api/user', async () => {
    renderWithProviders(<ProfilePage />);
    expect(await screen.findByText(db.user.name)).toBeInTheDocument();
    expect(await screen.findByText(db.user.memo)).toBeInTheDocument();
  });
});
