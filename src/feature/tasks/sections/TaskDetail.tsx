import type { TaskDetailResponse, TaskStatus } from '@/shared/types/api';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { formatDateTime } from '@/lib/formatDate';

interface TaskDetailProps {
  task: TaskDetailResponse;
  /** Called with the OPPOSITE status when the user toggles the switch. */
  onToggleStatus: (next: TaskStatus) => void;
  /** Disables the switch while the status mutation is pending. */
  isUpdating: boolean;
  onDeleteClick: () => void;
}

/** Presentational task detail. */
export function TaskDetail({ task, onToggleStatus, isUpdating, onDeleteClick }: TaskDetailProps) {
  const isDone = task.status === 'DONE';

  return (
    <article className="rounded-card border border-border bg-surface p-6">
      <div className="mb-4 flex items-center justify-between gap-4 border-b border-border pb-4">
        <Switch
          checked={isDone}
          onCheckedChange={(checked) => onToggleStatus(checked ? 'DONE' : 'TODO')}
          label={isDone ? '완료' : '할 일'}
          disabled={isUpdating}
        />
      </div>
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
