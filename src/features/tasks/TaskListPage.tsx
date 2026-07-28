// TODO(impl): useInfiniteQuery(GET /api/task?page=n) + @tanstack/react-virtual
// (virtual scroll, render only visible cards) + infinite scroll on end reached.
// Each card shows title + memo; click → /task/:id.
export function TaskListPage() {
  return (
    <section>
      <h1 className="text-2xl font-bold text-fg">할 일 목록</h1>
      <p className="mt-2 text-sm text-subtle">
        가상 스크롤 + 무한 스크롤 카드 목록 (구현 예정).
      </p>
    </section>
  );
}
