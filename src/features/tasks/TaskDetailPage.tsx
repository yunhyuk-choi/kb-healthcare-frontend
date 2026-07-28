// TODO(impl): GET /api/task/:id (404 → "목록으로" 화면), delete button → confirm modal
// whose input must match the :id before 제출 enables; on delete → redirect to /task.
export function TaskDetailPage() {
  return (
    <section>
      <h1 className="text-2xl font-bold text-fg">할 일 상세</h1>
      <p className="mt-2 text-sm text-subtle">
        상세 조회 + 삭제 확인 모달 (구현 예정).
      </p>
    </section>
  );
}
