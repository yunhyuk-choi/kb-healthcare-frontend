import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Spinner, ErrorState, EmptyState } from '@/components/ui/Feedback';
import { useTaskList } from '../hooks/useTaskList';
import { TaskList } from '../sections/TaskList';

/** Container: wires the infinite task list to navigation. */
export function TaskListPage() {
  const navigate = useNavigate();
  const { tasks, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useTaskList();

  let body: ReactNode;
  if (isLoading) {
    body = <Spinner />;
  } else if (isError) {
    body = <ErrorState message="할 일 목록을 불러오지 못했습니다." onRetry={() => refetch()} />;
  } else if (tasks.length === 0) {
    body = <EmptyState message="등록된 할 일이 없습니다." />;
  } else {
    body = (
      <TaskList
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
      <div className="mt-6">{body}</div>
    </section>
  );
}
