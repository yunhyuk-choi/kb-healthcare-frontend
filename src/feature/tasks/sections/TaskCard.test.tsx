import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { TaskItem } from '@/shared/types/api';
import { TaskCard } from './TaskCard';

// Checklist: 각 카드는 title과 memo가 보여져야 함.
describe('TaskCard', () => {
  const task: TaskItem = { id: '7', title: '보고서 작성', memo: '3분기 매출 정리', status: 'TODO' };

  it('renders the task title and memo', () => {
    render(<TaskCard task={task} />);
    expect(screen.getByText('보고서 작성')).toBeInTheDocument();
    expect(screen.getByText('3분기 매출 정리')).toBeInTheDocument();
  });

  it('shows a status badge', () => {
    render(<TaskCard task={{ ...task, status: 'DONE' }} />);
    expect(screen.getByText('완료')).toBeInTheDocument();
  });
});
