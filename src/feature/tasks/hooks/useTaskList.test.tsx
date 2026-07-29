import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { authStore } from '@/stores/authStore';
import { createWrapper } from '@/test/utils';
import { useTaskList } from './useTaskList';

// Protected endpoint → needs a bearer token.
beforeEach(() => authStore.setToken('test-token'));
afterEach(() => authStore.clear());

describe('useTaskList', () => {
  it('loads the first page (20) and reports more pages available', async () => {
    const { result } = renderHook(() => useTaskList(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.tasks).toHaveLength(20);
    expect(result.current.hasNextPage).toBe(true);
  });

  it('appends the next page on fetchNextPage', async () => {
    const { result } = renderHook(() => useTaskList(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.tasks).toHaveLength(20));

    await result.current.fetchNextPage();

    await waitFor(() => expect(result.current.tasks).toHaveLength(40));
  });

  it('filters to DONE tasks at the API level (first page of 20, all DONE)', async () => {
    const { result } = renderHook(() => useTaskList('DONE'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.tasks).toHaveLength(20);
    expect(result.current.tasks.every((t) => t.status === 'DONE')).toBe(true);
  });

  it('filters to TODO tasks at the API level (first page all TODO)', async () => {
    const { result } = renderHook(() => useTaskList('TODO'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.tasks).toHaveLength(20);
    expect(result.current.tasks.every((t) => t.status === 'TODO')).toBe(true);
  });
});
