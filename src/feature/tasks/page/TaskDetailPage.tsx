import { useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Spinner, ErrorState } from '@/components/ui/Feedback';
import { useTaskDetail } from '../hooks/useTaskDetail';
import { useDeleteTask } from '../hooks/useDeleteTask';
import { useUpdateTaskStatus } from '../hooks/useUpdateTaskStatus';
import { TaskDetail } from '../sections/TaskDetail';
import { TaskNotFound } from '../sections/TaskNotFound';
import { DeleteTaskDialog } from '../sections/DeleteTaskDialog';

/** Container: task detail + delete flow. */
export function TaskDetailPage() {
  const { id = '' } = useParams();
  const { task, isLoading, isError, isNotFound, refetch } = useTaskDetail(id);
  const deleteMutation = useDeleteTask();
  const updateStatusMutation = useUpdateTaskStatus(id);
  const [isDeleteOpen, setDeleteOpen] = useState(false);

  // 404 → dedicated screen with a way back to the list.
  if (isNotFound) return <TaskNotFound />;

  let body: ReactNode;
  if (isLoading) {
    body = <Spinner />;
  } else if (isError || !task) {
    body = <ErrorState message="할 일을 불러오지 못했습니다." onRetry={() => refetch()} />;
  } else {
    body = (
      <TaskDetail
        task={task}
        onToggleStatus={(next) => updateStatusMutation.mutate(next)}
        isUpdating={updateStatusMutation.isPending}
        onDeleteClick={() => setDeleteOpen(true)}
      />
    );
  }

  return (
    <section>
      <Link
        to="/task"
        className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft size={16} aria-hidden /> 목록으로
      </Link>

      <div className="mt-4">{body}</div>

      {/* key remounts the dialog per open so the confirm input resets each time. */}
      <DeleteTaskDialog
        key={isDeleteOpen ? 'open' : 'closed'}
        taskId={id}
        open={isDeleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={() => deleteMutation.mutate(id)}
        isDeleting={deleteMutation.isPending}
      />
    </section>
  );
}
