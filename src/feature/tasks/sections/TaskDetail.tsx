import type { TaskDetailResponse } from '@/shared/types/api';
import { Button } from '@/components/ui/Button';
import { formatDateTime } from '@/lib/formatDate';

interface TaskDetailProps {
  task: TaskDetailResponse;
  onDeleteClick: () => void;
}

/** Presentational task detail. */
export function TaskDetail({ task, onDeleteClick }: TaskDetailProps) {
  return (
    <article className="rounded-card border border-border bg-surface p-6">
      <header className="flex items-start justify-between gap-4">
        <h1 className="text-2xl font-bold text-fg">{task.title}</h1>
        <Button variant="danger" onClick={onDeleteClick}>
          삭제
        </Button>
      </header>
      <p className="mt-4 whitespace-pre-wrap text-fg">{task.memo}</p>
      <p className="mt-6 text-sm text-fg-muted">등록일 · {formatDateTime(task.registerDatetime)}</p>
    </article>
  );
}
