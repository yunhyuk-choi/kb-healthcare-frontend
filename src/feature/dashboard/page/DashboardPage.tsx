import type { ReactNode } from 'react';
import { Spinner, ErrorState } from '@/components/ui/Feedback';
import { useDashboard } from '../hooks/useDashboard';
import { DashboardMetrics } from '../sections/DashboardMetrics';

/** Container: fetches dashboard metrics and handles loading/error states. */
export function DashboardPage() {
  const { data, isLoading, isError, refetch } = useDashboard();

  let body: ReactNode;
  if (isLoading) {
    body = <Spinner />;
  } else if (isError || !data) {
    body = <ErrorState message="대시보드를 불러오지 못했습니다." onRetry={() => refetch()} />;
  } else {
    body = <DashboardMetrics metrics={data} />;
  }

  return (
    <section>
      <h1 className="text-2xl font-bold text-fg">대시보드</h1>
      <div className="mt-6">{body}</div>
    </section>
  );
}
