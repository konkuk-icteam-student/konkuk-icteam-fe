import { Fragment } from 'react';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import type { ScheduleCell, ScheduleCellWorker, ScheduleDay } from '../../_types/schedule';
import type { WorkScheduleUser } from '@/shared/apis/admin/workSchedules';
import WeekScheduleCell from './WeekScheduleCell';
import CELL_CLASS_NAME from './style';

type WeekScheduleGridProps = {
  days: ScheduleDay[];
  maxConcurrentWorkers: number;
  // 찾은 학생
  focusedUserId: number | null;
  isEditMode: boolean;
  onWorkerAdd: (cell: ScheduleCell, worker: ScheduleCellWorker) => void;
  onWorkerRemove: (cell: ScheduleCell, worker: WorkScheduleUser) => void;
};

export default function WeekScheduleGrid({
  days,
  maxConcurrentWorkers,
  focusedUserId,
  isEditMode,
  onWorkerAdd,
  onWorkerRemove,
}: WeekScheduleGridProps) {
  const times = days[0]?.cells.map(({ start }) => start) ?? [];

  return (
    <div className='grid grid-cols-[4.8rem_repeat(5,minmax(0,1fr))] gap-[0.8rem]'>
      <span aria-hidden />
      {days.map(({ dateKey, weekday, dateLabel }) => (
        <div key={dateKey} className='flex flex-col items-center gap-[0.2rem] pb-[0.4rem]'>
          <span className='title-20-bd text-black'>{weekday}</span>
          <span className='font-14-bd text-gray-400'>{dateLabel}</span>
        </div>
      ))}

      {days.map(
        ({ dateKey, isBlocked }, columnIndex) =>
          isBlocked && (
            <div
              key={`blocked-${dateKey}`}
              className={cn(
                'rounded-[1.2rem]',
                CELL_CLASS_NAME.DEFAULT,
                CELL_CLASS_NAME.UNAVAILABLE,
              )}
              style={{ gridColumn: columnIndex + 2, gridRow: `2 / span ${times.length}` }}
            />
          ),
      )}

      {times.map((time, timeIndex) => (
        <Fragment key={time}>
          <span className='caption-12-md pt-[1rem] text-gray-400'>{time}</span>
          {days.map(({ dateKey, cells, isBlocked, isEditable }) => {
            const cell = cells[timeIndex];

            if (isBlocked) return null;
            if (!cell) return <div key={`${dateKey}-${time}`} />;

            return (
              <WeekScheduleCell
                key={`${dateKey}-${time}`}
                cell={cell}
                maxConcurrentWorkers={maxConcurrentWorkers}
                isEditMode={isEditMode && isEditable}
                focusedUserId={focusedUserId}
                onAdd={onWorkerAdd}
                onRemove={onWorkerRemove}
              />
            );
          })}
        </Fragment>
      ))}
    </div>
  );
}
