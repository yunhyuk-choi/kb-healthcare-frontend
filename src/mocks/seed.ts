import type { TaskItem, UserResponse } from '@/shared/types/api';

export const PAGE_SIZE = 20;

function makeTasks(count: number): TaskItem[] {
  return Array.from({ length: count }, (_, i) => {
    const id = String(i + 1);
    const done = i % 3 === 0; // ~1/3 done, rest todo
    return {
      id,
      title: `할 일 #${id}`,
      memo: `${id}번 항목 메모 — 가상/무한 스크롤 확인용 시드 데이터입니다.`,
      status: done ? 'DONE' : 'TODO',
    };
  });
}

// Mutable in-memory DB shared across handlers (delete mutates `tasks`).
export const db: { tasks: TaskItem[]; user: UserResponse } = {
  tasks: makeTasks(137),
  // Neutral mock identity — no real personal data committed to the repo.
  user: { name: '홍길동', memo: '프론트엔드 과제용 목 사용자입니다.' },
};
