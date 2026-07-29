import { useEffect, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { TaskItem } from '@/shared/types/api';
import { Spinner } from '@/components/ui/Feedback';
import { TaskCard } from './TaskCard';

interface TaskListProps {
  tasks: TaskItem[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  onSelect: (id: string) => void;
}

const ROW_HEIGHT = 88; // estimated card height incl. gap
const ROW_GAP = 12;

/**
 * Virtualized + infinite task list (lists-and-forms.md). Only rows in view are in
 * the DOM (react-virtual); reaching the last row requests the next page.
 */
export function TaskList({
  tasks,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  onSelect,
}: TaskListProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: tasks.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT + ROW_GAP,
    overscan: 6,
  });

  const virtualItems = virtualizer.getVirtualItems();
  const lastIndex = virtualItems.at(-1)?.index;

  // Infinite scroll: when the last row scrolls into view, ask for the next page.
  // (Syncing scroll position → data fetch is a legitimate effect; it sets no
  // render state itself — react-query owns the state.)
  useEffect(() => {
    if (lastIndex === undefined) return;
    if (lastIndex >= tasks.length - 1 && hasNextPage && !isFetchingNextPage) {
      onLoadMore();
    }
  }, [lastIndex, tasks.length, hasNextPage, isFetchingNextPage, onLoadMore]);

  return (
    <div ref={parentRef} className="h-[calc(100vh-12rem)] overflow-auto">
      <ul style={{ height: virtualizer.getTotalSize(), position: 'relative', margin: 0, padding: 0 }}>
        {virtualItems.map((virtualRow) => {
          const task = tasks[virtualRow.index];
          return (
            <li
              key={task.id}
              className="absolute left-0 top-0 w-full list-none"
              style={{ height: ROW_HEIGHT, transform: `translateY(${virtualRow.start}px)` }}
            >
              <button
                type="button"
                onClick={() => onSelect(task.id)}
                className="block h-full w-full cursor-pointer rounded-card text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <TaskCard task={task} />
              </button>
            </li>
          );
        })}
      </ul>
      {isFetchingNextPage && <Spinner label="더 불러오는 중…" />}
    </div>
  );
}
