import type { ReactNode } from 'react';
import { Spinner, ErrorState } from '@/components/ui/Feedback';
import { useUser } from '../hooks/useUser';
import { UserProfile } from '../sections/UserProfile';

/** Container: fetches the user profile and handles loading/error states. */
export function ProfilePage() {
  const { data, isLoading, isError, refetch } = useUser();

  let body: ReactNode;
  if (isLoading) {
    body = <Spinner />;
  } else if (isError || !data) {
    body = <ErrorState message="회원정보를 불러오지 못했습니다." onRetry={() => refetch()} />;
  } else {
    body = <UserProfile user={data} />;
  }

  return (
    <section className="max-w-lg">
      <h1 className="text-2xl font-bold text-fg">회원정보</h1>
      <div className="mt-6">{body}</div>
    </section>
  );
}
