import { Button } from './Button';

/** Loading indicator (announced to screen readers via role=status). */
export function Spinner({ label = '불러오는 중…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center py-16 text-sm text-fg-muted">
      {label}
    </div>
  );
}

/** Empty result state (expected, not an error). */
export function EmptyState({ message }: { message: string }) {
  return <div className="py-16 text-center text-sm text-fg-muted">{message}</div>;
}

/** Expected/handled error state with an optional retry (error-handling.md). */
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="py-16 text-center">
      <p className="text-sm text-danger">{message}</p>
      {onRetry && (
        <Button variant="ghost" className="mt-4" onClick={onRetry}>
          다시 시도
        </Button>
      )}
    </div>
  );
}
