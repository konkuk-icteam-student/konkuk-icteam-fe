'use client';

import { useId, useState } from 'react';
import { PERIODS } from '../../_constants/period';
import useTodos from '../../_hooks/useTodos';
import TodoPeriodArea, { type DraggingTodo } from './TodoPeriodArea';

type TodoBoardProps = {
  selectedDate: Date;
  onNotify: (message: string) => void;
};

export default function TodoBoard({ selectedDate, onNotify }: TodoBoardProps) {
  const { todosByPeriod, handlers } = useTodos(selectedDate, onNotify);

  const [dragging, setDragging] = useState<DraggingTodo | null>(null);
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className='flex min-w-0 flex-1 flex-col gap-[1.6rem]'>
      <h2 id={headingId} className='title-24-md'>
        업무 할당
      </h2>
      {PERIODS.map(({ period }) => (
        <TodoPeriodArea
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
