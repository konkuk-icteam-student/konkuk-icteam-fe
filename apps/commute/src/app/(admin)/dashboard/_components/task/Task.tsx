'use client';

import { useId, useState } from 'react';
import { PERIODS } from '@/app/(admin)/_constants/period';
import useTodos from '../../_hooks/useTodos';
import DragArea, { type DraggingTodo } from './DragArea';

type TaskProps = {
  selectedDateKey: string;
  onNotify: (message: string) => void;
};

export default function Task({ selectedDateKey, onNotify }: TaskProps) {
  const { todosByPeriod, handlers } = useTodos(selectedDateKey, onNotify);

  const [dragging, setDragging] = useState<DraggingTodo | null>(null);
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className='flex min-w-0 flex-1 flex-col gap-[1.6rem]'>
      <h2 id={headingId} className='title-24-md'>
        업무 할당
      </h2>
      {PERIODS.map(({ period }) => (
        <DragArea
          key={period}
          period={period}
          todos={todosByPeriod[period]}
          dragging={dragging}
          onDraggingChange={setDragging}
          handlers={handlers}
        />
      ))}
    </section>
  );
}
