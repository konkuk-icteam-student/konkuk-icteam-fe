'use client';

import { useState } from 'react';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { ConfirmModal, TagChip } from '@konkuk-icteam-fe/design-system/ui';
import type { AdminTodo } from '@/app/(admin)/_apis/todos';
import { getWorkerChipTone } from '@/shared/utils/getWorkerChipTone';
import type { TodoHandlers } from '../../_hooks/useTodos';
import AssigneePicker from './AssigneePicker';
import TodoMoreMenu from './TodoMoreMenu';
import TodoTitleEditor from './TodoTitleEditor';

type TodoItemProps = {
  todo: AdminTodo;
  isDragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  handlers: TodoHandlers;
};

export default function TodoItem({
  todo,
  isDragging,
  onDragStart,
  onDragEnd,
  handlers,
}: TodoItemProps) {
  const { todoId, title, isCompleted, startTime, assignees } = todo;
  const [mode, setMode] = useState<'view' | 'rename' | 'delete'>('view');

  if (mode === 'rename') {
    return (
      <li className='border-b border-gray-50 py-[0.5rem] last:border-b-0'>
        <TodoTitleEditor
          initialTitle={title}
          onSubmit={(nextTitle) => {
            handlers.handleRename(todoId, nextTitle);
            setMode('view');
          }}
          onCancel={() => setMode('view')}
        />
      </li>
    );
  }

  return (
    <li
      draggable
      className={cn(
        'border-b border-gray-50 py-[0.5rem] transition-colors last:border-b-0',
        isDragging && 'opacity-40',
      )}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        onDragStart();
      }}
      onDragEnd={onDragEnd}
    >
      <div className='flex min-h-[3.8rem] items-center gap-[1rem]'>
        <span
          aria-hidden
          title='끌어서 오전·오후 옮기기'
          className='caption-14-md cursor-grab text-gray-400 select-none active:cursor-grabbing'
        >
          ⠿
        </span>
        <p
          className={cn(
            'caption-14-md w-[18rem] shrink-0',
            isCompleted && 'text-gray-400 line-through',
          )}
        >
          {title}
          {isCompleted && <span className='sr-only'> (완료)</span>}
        </p>
        <div className='flex min-w-0 flex-1 flex-wrap items-center gap-[0.4rem]'>
          {assignees.length > 0 && (
            <>
              <span className='caption-12-md text-blue'>{startTime}</span>
              {assignees.map(({ memberId, name }) => (
                <TagChip key={memberId} label={name} tone={getWorkerChipTone(memberId)} />
              ))}
            </>
          )}
        </div>
        <AssigneePicker todo={todo} handlers={handlers} />
        <TodoMoreMenu
          title={title}
          onEdit={() => setMode('rename')}
          onDelete={() => setMode('delete')}
        />
      </div>
      <ConfirmModal
        open={mode === 'delete'}
        handleOpenChange={(open) => {
          if (!open) setMode('view');
        }}
        title='업무를 삭제하시겠습니까?'
        description={`'${title}'을(를) 지우면 앞으로의 지정도 함께 사라집니다.`}
        buttons={[
          { label: '이전', tone: 'subtle_2', color: 'gray', size: 'medium' },
          {
            label: '삭제하기',
            color: 'red',
            size: 'medium',
            onClick: () => handlers.handleDelete(todoId),
          },
        ]}
      />
    </li>
  );
}
