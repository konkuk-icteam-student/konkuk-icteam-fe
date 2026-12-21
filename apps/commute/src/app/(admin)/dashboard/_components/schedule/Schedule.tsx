'use client';

import { useState } from 'react';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { Button } from '@konkuk-icteam-fe/design-system/ui';
import MemberTimeline from './MemberTimeline';
import SlotScheduleList from './SlotScheduleList';
import { ATTENDANCE_STATUS_DOT, WORK_STATUS_CHIP } from '../../_constants/attendance';
import type {
  AttendanceStatus,
  GetDailyAttendancesResponse,
} from '@/shared/apis/admin/attendances';

const SCHEDULE_VIEWS = [
  { view: 'member', label: '사람별' },
  { view: 'slot', label: '시간별' },
] as const;

type ScheduleView = (typeof SCHEDULE_VIEWS)[number]['view'];

type ScheduleProps = {
  attendances: GetDailyAttendancesResponse;
  onStatusChange: (workScheduleId: number, status: AttendanceStatus) => void;
};

export default function Schedule({ attendances, onStatusChange }: ScheduleProps) {
  const [view, setView] = useState<ScheduleView>('slot');

  return (
    <section className='flex w-[76rem] shrink-0 flex-col'>
      <div className='mb-[1.6rem] flex items-center justify-between'>
        <h2 className='title-24-md'>근무 시간표</h2>

        <div role='group' aria-label='시간표 보기' className='flex gap-[0.4rem]'>
          {SCHEDULE_VIEWS.map(({ view: option, label }) => {
            const isSelected = view === option;

            return (
              <Button
                key={option}
                display='inline'
                size='small'
                tone={isSelected ? undefined : 'subtle_2'}
                color={isSelected ? 'black' : 'gray'}
                aria-pressed={isSelected}
                onClick={() => setView(option)}
              >
                {label}
              </Button>
            );
          })}
        </div>
      </div>
      <ul
        aria-label='근태 칩'
        className='flex w-full flex-wrap items-center justify-end gap-[0.6rem]'
      >
        {Object.values(WORK_STATUS_CHIP).map(({ label, className }) => (
          <li
            key={label}
            className={cn('caption-12-md rounded-[0.3rem] px-[0.5rem] py-[0.2rem]', className)}
          >
            {label}
          </li>
        ))}
        {Object.values(ATTENDANCE_STATUS_DOT).map(({ label, dotClassName }) => (
          <li
            key={label}
            className='caption-12-md ml-[0.6rem] flex items-center gap-[0.4rem] text-gray-500'
          >
            <span aria-hidden className={cn('h-[0.6rem] w-[0.6rem] rounded-full', dotClassName)} />
            {label}
          </li>
        ))}
      </ul>
      {view === 'slot' ? (
        <SlotScheduleList attendances={attendances} onStatusChange={onStatusChange} />
      ) : (
        <MemberTimeline attendances={attendances} />
      )}
    </section>
  );
}
