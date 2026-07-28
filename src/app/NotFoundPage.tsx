import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-md py-20 text-center">
      <h1 className="text-3xl font-bold text-fg">404</h1>
      <p className="mt-2 text-sm text-fg-muted">요청하신 페이지를 찾을 수 없습니다.</p>
      <Link to="/" className="mt-6 inline-block">
        <Button>대시보드로 돌아가기</Button>
      </Link>
    </section>
  );
}
