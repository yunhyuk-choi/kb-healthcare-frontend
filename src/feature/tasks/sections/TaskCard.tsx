import type { TaskItem } from '@/shared/types/api';
import { cn } from '@/lib/cn';

const STATUS_LABEL: Record<TaskItem['status'], string> = {
  TODO: '할 일',
  DONE: '완료',
};

/** Presentational task card: title + memo + status badge. */
export function TaskCard({ task }: { task: TaskItem }) {
  const isDone = task.status === 'DONE';
  return (
    <div className="flex h-full flex-col justify-center gap-1 rounded-card border border-border bg-surface px-4 py-3 transition-colors hover:border-border-strong">
      <div className="flex items-center justify-between gap-2">
        {/* Not a heading — cards sit under the page <h1>; a heading here would
            skip levels (a11y: heading-order). */}
        <span className="truncate font-semibold text-fg">{task.title}</span>
        <span
          className={cn(
            'shrink-0 rounded-full px-2 py-0.5 text-xs font-medium',
            // Text colors chosen to meet WCAG AA 4.5:1 on their tinted backgrounds.
            isDone ? 'bg-muted text-fg' : 'bg-primary/10 text-primary-hover',
          )}
        >
          {STATUS_LABEL[task.status]}
        </span>
      </div>
      <p className="truncate text-sm text-fg-muted">{task.memo}</p>
    </div>
  );
}
