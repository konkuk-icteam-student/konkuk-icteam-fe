import { IconClose, IconRefresh } from '@konkuk-icteam-fe/design-system/assets';
import { Button, IconButton } from '@konkuk-icteam-fe/design-system/ui';
import { formatMonthDayWithWeekday } from '@/shared/utils/formatDate';
import type { ScheduleEdit } from '../_types/schedule';
import { cn } from '@konkuk-icteam-fe/design-system/cn';

// 수정 종류마다 보여 줄 글자와 색
const EDIT_LABEL = {
  ADD: { label: '+', className: 'text-blue' },
  REMOVE: { label: '-', className: 'text-red' },
} as const;

type ScheduleEditListProps = {
  edits: ScheduleEdit[];
  onUndo: (scheduleId: number) => void;
  onClear: () => void;
  onSubmit: () => void;
};

// 편집하며 모아 둔 수정 목록
export default function ScheduleEditList({
  edits,
  onUndo,
  onClear,
  onSubmit,
}: ScheduleEditListProps) {
  return (
    <aside className='bg-black-1 flex flex-col gap-[1.6rem] rounded-[1.6rem] border border-gray-50 p-[2.4rem] shadow-[0_4px_20px_0_rgba(0,0,0,0.04)]'>
      <div className='flex items-center justify-between'>
        <h2 className='font-16-bd text-black'>
          수정 <span className='text-blue'>{edits.length}</span>건
        </h2>
        <IconButton onClick={onClear} aria-label='시간표 수정 초기화'>
          <IconRefresh />
        </IconButton>
      </div>

      <ul className='flex min-h-[32rem] flex-col gap-[0.8rem]'>
        {edits.map(({ type, scheduleId, dateKey, start, end, userName }) => (
          <li key={scheduleId} className='flex items-start gap-[0.8rem]'>
            <div className='flex flex-1 flex-col gap-[0.2rem]'>
              <span className='font-14-bd text-black'>
                <span className={cn('font-14-bd mr-[0.6rem]', EDIT_LABEL[type].className)}>
                  {EDIT_LABEL[type].label}
                </span>
                {userName}
              </span>
              <span className='caption-12-md text-gray-700'>
                {`${formatMonthDayWithWeekday(dateKey)} ${start} - ${end}`}
              </span>
            </div>
            <button
              type='button'
              aria-label={`${userName} ${EDIT_LABEL[type].label} 되돌리기`}
              onClick={() => onUndo(scheduleId)}
              className='text-gray-400 hover:text-black'
            >
              <IconClose aria-hidden className='h-[1.6rem] w-[1.6rem]' />
            </button>
          </li>
        ))}
      </ul>

      <Button
        size='medium'
        color='white'
        disabled={edits.length === 0}
        onClick={onSubmit}
        className='w-full border-1 py-[0.5rem]'
      >
        수정하기
      </Button>
    </aside>
  );
}
