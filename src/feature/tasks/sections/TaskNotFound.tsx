import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

/** 404 view for a missing task — includes a way back to the list (requirement). */
export function TaskNotFound() {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <h1 className="text-xl font-bold text-fg">할 일을 찾을 수 없습니다</h1>
      <p className="mt-2 text-sm text-fg-muted">이미 삭제되었거나 존재하지 않는 항목입니다.</p>
      <Link to="/task" className="mt-6 inline-block">
        <Button>목록으로</Button>
      </Link>
    </div>
  );
}
