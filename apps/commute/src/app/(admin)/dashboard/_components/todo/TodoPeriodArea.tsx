'use client';

import { cn } from '@konkuk-icteam-fe/design-system/cn';
import type { AdminTodo, TodoPeriod } from '@/app/(admin)/_apis/todos';
import { PERIOD_LABEL } from '../../_constants/period';
import type { TodoHandlers } from '../../_hooks/useTodos';
import TodoItem from './TodoItem';

export type DraggingTodo = Pick<AdminTodo, 'todoId' | 'period'>;

type TodoPeriodAreaProps = {
  period: TodoPeriod;
  todos: AdminTodo[];
  dragging: DraggingTodo | null;
  onDraggingChange: (dragging: DraggingTodo | null) => void;
  handlers: TodoHandlers;
};

export default function TodoPeriodArea({
  period,
  todos,
  dragging,
  onDraggingChange,
  handlers,
}: TodoPeriodAreaProps) {
  const isDropTarget = dragging !== null && dragging.period !== period;
  const label = PERIOD_LABEL[period];

  return (
    <div
      className={cn(
        'flex flex-col gap-[0.4rem] rounded-[0.8rem] p-[1rem] transition-colors',
        isDropTarget && 'bg-blue/5 outline-blue/40 outline-1 outline-dashed',
      )}
      onDragOver={(event) => {
        if (isDropTarget) event.preventDefault();
      }}
      onDrop={(event) => {
        event.preventDefault();
        if (isDropTarget) handlers.handleMove(dragging.todoId, period);
        onDraggingChange(null);
      }}
    >
      <h3 className='caption-14-md text-gray-500'>
        {label} <span className='text-gray-400'>{todos.length}</span>
      </h3>
      {todos.length > 0 ? (
        <ul className='flex flex-col'>
          {todos.map((todo) => (
            <TodoItem
              key={todo.todoId}
              todo={todo}
              isDragging={dragging?.todoId === todo.todoId}
              onDragStart={() => onDraggingChange({ todoId: todo.todoId, period })}
              onDragEnd={() => onDraggingChange(null)}
              handlers={handlers}
            />
          ))}
        </ul>
      ) : (
        <p className='caption-12-md rounded-[0.8rem] border border-dashed border-gray-400/40 px-[1.2rem] py-[1.2rem] text-center text-gray-400'>
          {label} 업무가 없어요.
        </p>
      )}
    </div>
  );
}
