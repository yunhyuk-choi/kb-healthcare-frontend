import type { FallbackProps } from 'react-error-boundary';
import { Button } from '@/components/ui/Button';

/**
 * Fallback for UNEXPECTED render errors (error-handling.md). Expected errors
 * (4xx, validation, empty) are handled inline via query/form state, not here.
 * Never expose stack traces to the user; a logger (e.g. Sentry) would receive them.
 */
export function RouteErrorFallback({ resetErrorBoundary }: FallbackProps) {
  return (
    <section role="alert" className="mx-auto max-w-md py-20 text-center">
      <h1 className="text-xl font-bold text-fg">문제가 발생했습니다</h1>
      <p className="mt-2 text-sm text-fg-muted">
        페이지를 표시하는 중 오류가 났습니다. 다시 시도해 주세요.
      </p>
      <Button className="mt-6" onClick={resetErrorBoundary}>
        다시 시도
      </Button>
    </section>
  );
}
