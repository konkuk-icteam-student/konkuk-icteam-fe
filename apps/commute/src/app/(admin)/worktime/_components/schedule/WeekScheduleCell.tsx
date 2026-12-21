'use client';

import { useRef, useState } from 'react';
import { IconAdd } from '@konkuk-icteam-fe/design-system/assets';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { IconButton, TagChip } from '@konkuk-icteam-fe/design-system/ui';

import { WorkerSearch } from '@/shared/ui';
import { getWorkerChipTone } from '@/shared/utils/getWorkerChipTone';
import { searchWorkers } from '@/shared/apis/admin/members';
import type { WorkScheduleUser } from '@/shared/apis/admin/workSchedules';
import type { ScheduleCell, ScheduleCellWorker } from '../../_types/schedule';
import CELL_CLASS_NAME from './style';

type WeekScheduleCellProps = {
  cell: ScheduleCell;
  maxConcurrentWorkers: number;
  isEditMode: boolean;
  focusedUserId: number | null;
  onAdd: (cell: ScheduleCell, worker: ScheduleCellWorker) => void;
  onRemove: (cell: ScheduleCell, worker: WorkScheduleUser) => void;
};

// 근무 칸 하나.
export default function WeekScheduleCell({
  cell,
  maxConcurrentWorkers,
  isEditMode,
  focusedUserId,
  onAdd,
  onRemove,
}: WeekScheduleCellProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  if (cell.isUnavailable)
    return <div className={cn(CELL_CLASS_NAME.DEFAULT, CELL_CLASS_NAME.UNAVAILABLE)} />;

  const workers = cell.users;
  const isFocused = workers.some(({ userId }) => userId === focusedUserId);

  return (
    <div
      className={cn(
        CELL_CLASS_NAME.DEFAULT,
        isFocused ? CELL_CLASS_NAME.FOCUSED : 'border-gray-50',
      )}
    >
      <span className='caption-12-md self-end text-gray-400'>
        {`${workers.length}/${maxConcurrentWorkers}`}
      </span>
      <div className='flex flex-wrap gap-[0.3rem] whitespace-nowrap'>
        {workers.map((worker) => (
          <TagChip
            key={worker.userId}
            label={worker.userName}
            tone={worker.userId === focusedUserId ? 'black' : getWorkerChipTone(worker.userId)}
            isSelected={worker.userId === focusedUserId}
            onRemove={isEditMode ? () => onRemove(cell, worker) : undefined}
          />
        ))}
      </div>

      {isEditMode && (
        <div
          ref={searchRef}
          className='relative mt-auto self-end'
          onBlur={(event) => {
            if (!searchRef.current?.contains(event.relatedTarget as Node)) setIsSearchOpen(false);
          }}
        >
          <IconButton
            aria-expanded={isSearchOpen}
            className='h-[1.5rem]'
            onClick={() => setIsSearchOpen((prev) => !prev)}
            aria-label='인원 추가'
          >
            <IconAdd aria-hidden className='h-[1.6rem] w-[1.6rem]' />
          </IconButton>
          {isSearchOpen && (
            <div
              role='dialog'
              aria-label='근로학생 추가'
              className='bg-black-1 absolute top-[calc(100%+0.4rem)] left-0 z-30 w-[24rem] rounded-[1.2rem] p-[1rem] shadow-[0_0_12px_0_rgba(69,66,90,0.14)]'
              onKeyDown={(event) => {
                if (event.key === 'Escape') setIsSearchOpen(false);
              }}
            >
              <WorkerSearch
                placeholder='이름'
                autoFocus
                search={searchWorkers}
                excludedUserIds={workers.map(({ userId }) => userId)}
                onSelect={({ memberId, name }) => {
                  onAdd(cell, { userId: memberId, userName: name });
                  setIsSearchOpen(false);
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
