import { Link } from 'react-router-dom';
import type { DashboardResponse } from '@/shared/types/api';

// Requirement mapping: 일=numOfTask, 해야 할 일=numOfRestTask, 한 일=numOfDoneTask.
// `to` reuses the task list's existing `?status=` contract (absent = 전체).
const CARDS = [
  { key: 'numOfTask', label: '일', to: '/task' },
  { key: 'numOfRestTask', label: '해야 할 일', to: '/task?status=TODO' },
  { key: 'numOfDoneTask', label: '한 일', to: '/task?status=DONE' },
] as const satisfies ReadonlyArray<{ key: keyof DashboardResponse; label: string; to: string }>;

/**
 * Presentational metric cards. Each card is a Link into the task list filtered by
 * its status. Plain <div>/<a> grid (not <dl>) so an anchor isn't an invalid child
 * of <dl> — the link's accessible name is its label + value text.
 */
export function DashboardMetrics({ metrics }: { metrics: DashboardResponse }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {CARDS.map((card) => (
        <Link
          key={card.key}
          to={card.to}
          className="block rounded-card border border-border bg-surface p-6 transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <p className="text-sm text-fg-muted">{card.label}</p>
          <p className="mt-2 text-3xl font-bold text-fg">{metrics[card.key]}</p>
        </Link>
      ))}
    </div>
  );
}
