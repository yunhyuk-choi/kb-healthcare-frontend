import type { UserResponse } from '@/shared/types/api';

/** Presentational profile card. */
export function UserProfile({ user }: { user: UserResponse }) {
  return (
    <dl className="rounded-card border border-border bg-surface p-6">
      <dt className="text-sm text-fg-muted">이름</dt>
      <dd className="mt-1 text-lg font-semibold text-fg">{user.name}</dd>
      <dt className="mt-4 text-sm text-fg-muted">메모</dt>
      <dd className="mt-1 whitespace-pre-wrap text-fg">{user.memo}</dd>
    </dl>
  );
}
