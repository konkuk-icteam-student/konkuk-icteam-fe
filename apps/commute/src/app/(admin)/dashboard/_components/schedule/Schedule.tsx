'use client';

import { useState } from 'react';
import { Button, StateChip } from '@konkuk-icteam-fe/design-system/ui';
import { SLOT_ATTENDANCE_STATUS_THEME } from '@/shared/constants/workStatus';
import MemberTimeline from './MemberTimeline';
import SlotScheduleList from './SlotScheduleList';
import { getDailyAttendances } from '../../../_apis/attendances';

const SCHEDULE_VIEWS = [
  { view: 'member', label: '사람별' },
  { view: 'slot', label: '시간별' },
] as const;

type ScheduleView = (typeof SCHEDULE_VIEWS)[number]['view'];

type ScheduleProps = {
  selectedDate: Date;
};

export default function Schedule({ selectedDate }: ScheduleProps) {
  const attendances = getDailyAttendances({ date: selectedDate });
  const [view, setView] = useState<ScheduleView>('member');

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

      {view === 'slot' ? (
        <SlotScheduleList attendances={attendances} />
      ) : (
        <MemberTimeline attendances={attendances} />
      )}

      <ul aria-label='근태 칩' className='flex flex-wrap justify-start gap-[0.6rem]'>
        {Object.values(SLOT_ATTENDANCE_STATUS_THEME).map(({ label, tone }) => (
          <li key={label}>
            <StateChip label={label} tone={tone} />
          </li>
        ))}
      </ul>
    </section>
  );
}
