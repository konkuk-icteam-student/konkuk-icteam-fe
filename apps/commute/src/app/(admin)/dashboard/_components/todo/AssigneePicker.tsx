'use client';

import { Dropdown, IconButton } from '@konkuk-icteam-fe/design-system/ui';
import { IconAdd } from '@konkuk-icteam-fe/design-system/assets';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import type { AdminTodo } from '@/app/(admin)/_apis/todos';
import type { TodoAssignment, TodoHandlers } from '../../_hooks/useTodos';
import usePopover from '../../_hooks/usePopover';

type AssigneePickerProps = {
  todo: AdminTodo;
  handlers: Pick<TodoHandlers, 'getStartTimes' | 'getCandidates' | 'handleAssign'>;
};

export default function AssigneePicker({ todo, handlers }: AssigneePickerProps) {
  const { todoId, title, period, startTime, assignees } = todo;
  const { isOpen, areaRef, triggerRef, panelRef, handleToggle } = usePopover<HTMLDivElement>();
  const memberIds = assignees.map(({ memberId }) => memberId);

  const { getStartTimes, getCandidates, handleAssign } = handlers;
  // 고른 시작 시각에 근무하는 사람만 맡길 수 있다
  const candidates = isOpen && startTime ? getCandidates({ todoId, startTime }) : [];
  const startTimes = getStartTimes(period);

  // 시작 시각을 바꾸면 새 시각에 근무하지 않는 사람은 뺀다
  const handleStartChange = (nextStartTime: TodoAssignment['startTime']) => {
    const availableIds = getCandidates({ todoId, startTime: nextStartTime }).map(
      ({ memberId }) => memberId,
    );
    handleAssign({
      todoId,
      startTime: nextStartTime,
      memberIds: memberIds.filter((memberId) => availableIds.includes(memberId)),
    });
  };

  const handleMemberToggle = (memberId: number) => {
    if (!startTime) return;

    handleAssign({
      todoId,
      startTime,
      memberIds: memberIds.includes(memberId)
        ? memberIds.filter((id) => id !== memberId)
        : [...memberIds, memberId],
    });
  };

  return (
    <div ref={areaRef} className='relative shrink-0'>
      <IconButton
        ref={triggerRef}
        aria-label={`${title} 지정`}
        aria-haspopup='dialog'
        aria-expanded={isOpen}
        disabled={startTimes.length === 0}
        className='bg-blue-50 p-[0.3rem] text-blue-500'
        onClick={handleToggle}
      >
        <IconAdd aria-hidden className='h-[1.4rem] w-[1.4rem]' />
      </IconButton>

      {isOpen && (
        <div
          ref={panelRef}
          role='dialog'
          aria-label={`${title} 근로학생 지정`}
          className='bg-black-1 absolute top-[calc(100%+0.4rem)] right-0 z-30 flex w-[26rem] flex-col rounded-[1rem] p-[0.6rem] shadow-[0_0_12px_0_rgba(69,66,90,0.14)] data-[side=top]:top-auto data-[side=top]:bottom-[calc(100%+0.4rem)]'
        >
          <div className='flex items-center justify-between gap-[1rem] px-[1rem] pt-[0.4rem] pb-[0.8rem]'>
            <span className='caption-12-md text-gray-500'>시작 시각</span>
            <div className='w-[10rem]'>
              <Dropdown
                options={startTimes}
                placeholder='시간 선택'
                value={startTime ?? ''}
                triggerClassName='px-[1rem]'
                optionWrapperClassName='relative z-40'
                onChange={handleStartChange}
              />
            </div>
          </div>

          {startTime ? (
            <ul className='flex flex-col border-t border-gray-50 pt-[0.4rem]'>
              {candidates.map(({ memberId, name, assignedCount }) => {
                const isChecked = memberIds.includes(memberId);

                return (
                  <li key={memberId}>
                    <button
                      type='button'
                      role='checkbox'
                      aria-checked={isChecked}
                      className='flex w-full cursor-pointer items-center gap-[1rem] rounded-[0.6rem] px-[1rem] py-[0.7rem] text-left hover:bg-gray-50'
                      onClick={() => handleMemberToggle(memberId)}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          'grid h-[1.8rem] w-[1.8rem] shrink-0 place-items-center rounded-[0.5rem] border-[0.15rem]',
                          isChecked ? 'border-blue bg-blue' : 'border-gray-400/50',
                        )}
                      >
                        {isChecked && (
                          <span className='border-black-1 h-[0.45rem] w-[0.8rem] -translate-y-[0.1rem] -rotate-45 border-b-2 border-l-2' />
                        )}
                      </span>
                      <span className='caption-14-md flex-1 text-black'>{name}</span>
                      <span className='caption-12-md text-gray-500'>{assignedCount}회 맡음</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className='caption-12-md border-t border-gray-50 px-[1rem] pt-[0.8rem] pb-[0.4rem] text-gray-500'>
              시작 시각을 고르면 그때 근무하는 사람이 보여요.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
