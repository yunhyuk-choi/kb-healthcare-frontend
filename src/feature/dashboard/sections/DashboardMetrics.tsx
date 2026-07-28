import type { DashboardResponse } from '@/shared/types/api';

// Requirement mapping: 일=numOfTask, 해야 할 일=numOfRestTask, 한 일=numOfDoneTask.
const CARDS = [
  { key: 'numOfTask', label: '일' },
  { key: 'numOfRestTask', label: '해야 할 일' },
  { key: 'numOfDoneTask', label: '한 일' },
] as const satisfies ReadonlyArray<{ key: keyof DashboardResponse; label: string }>;

/** Presentational metric cards. */
export function DashboardMetrics({ metrics }: { metrics: DashboardResponse }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      {CARDS.map((card) => (
        <div key={card.key} className="rounded-card border border-border bg-surface p-6">
          <dt className="text-sm text-fg-muted">{card.label}</dt>
          <dd className="mt-2 text-3xl font-bold text-fg">{metrics[card.key]}</dd>
        </div>
      ))}
    </dl>
  );
}
