import type { ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { TaskStatus } from '@/shared/types/api';
import { Spinner, ErrorState, EmptyState } from '@/components/ui/Feedback';
import { ButtonGroup, type ButtonGroupOption } from '@/components/ui/ButtonGroup';
import { useTaskList } from '../hooks/useTaskList';
import { TaskList } from '../sections/TaskList';

// 'ALL' = no status filter. Kept as a UI value so the segmented control has a
// concrete selection; it maps to `undefined` for the API-level hook.
type TaskFilter = TaskStatus | 'ALL';

const FILTER_OPTIONS: ButtonGroupOption<TaskFilter>[] = [
  { label: '전체', value: 'ALL' },
  { label: '할 일', value: 'TODO' },
  { label: '완료', value: 'DONE' },
];

/** Container: wires the infinite task list to navigation + URL-driven status filter. */
export function TaskListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL is the source of truth for the filter — derive, never store (state-and-data.md).
  const statusParam = searchParams.get('status');
  const status: TaskStatus | undefined =
    statusParam === 'TODO' || statusParam === 'DONE' ? statusParam : undefined;
  const filter: TaskFilter = status ?? 'ALL';

  const { tasks, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useTaskList(status);

  const handleFilterChange = (next: TaskFilter) => {
    // Preserve any other existing params; replace so filter toggles don't spam history.
    const params = new URLSearchParams(searchParams);
    if (next === 'ALL') {
      params.delete('status');
    } else {
      params.set('status', next);
    }
    setSearchParams(params, { replace: true });
  };

  let body: ReactNode;
  if (isLoading) {
    body = <Spinner />;
  } else if (isError) {
    body = <ErrorState message="할 일 목록을 불러오지 못했습니다." onRetry={() => refetch()} />;
  } else if (tasks.length === 0) {
    body = <EmptyState message="등록된 할 일이 없습니다." />;
  } else {
    body = (
      // key includes the filter so the virtualized list remounts (scroll resets) on change.
      <TaskList
        key={filter}
        tasks={tasks}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onLoadMore={() => fetchNextPage()}
        onSelect={(id) => navigate(`/task/${id}`)}
      />
    );
  }

  return (
    <section>
      <h1 className="text-2xl font-bold text-fg">할 일 목록</h1>
      <div className="mt-6">
        <ButtonGroup
          options={FILTER_OPTIONS}
          value={filter}
          onChange={handleFilterChange}
          aria-label="할 일 상태 필터"
        />
      </div>
      <div className="mt-6">{body}</div>
    </section>
  );
}
