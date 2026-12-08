'use client';

import { useState } from 'react';
import { toISO } from '@konkuk-icteam-fe/design-system/date';
import { Button, StateChip } from '@konkuk-icteam-fe/design-system/ui';
import useCurrentTime from '@/shared/hooks/useCurrentTime';
import { SLOT_ATTENDANCE_STATUS_THEME } from '@/shared/constants/workStatus';
import { convertDateToTime, convertTimeToMinutes } from '@/shared/utils/time';
import { CurrentTimeLine, HoursRow, MemberRow } from './WorkScheduleList';
import SlotScheduleList from './SlotScheduleList';
import useWorkSchedule from '../../_hooks/useWorkSchedule';
import { TIMELINE_RANGE } from '../../_utils/scheduleTimeline';

const SCHEDULE_VIEWS = [
  { view: 'member', label: '사람별' },
  { view: 'slot', label: '시간별' },
] as const;

type ScheduleView = (typeof SCHEDULE_VIEWS)[number]['view'];

type DateBoardProps = {
  //고른 날짜 (yyyy-MM-dd)
  selectedDateKey: string;
};

export default function DateBoard({ selectedDateKey }: DateBoardProps) {
  const { timelineRows, slotGroups } = useWorkSchedule(selectedDateKey);
  const [view, setView] = useState<ScheduleView>('member');

  const currentTime = useCurrentTime();

  const currentClock = convertDateToTime(currentTime);
  const currentMinutes = convertTimeToMinutes(currentClock);
  // 지금 시각선은 오늘을 보고 있고, 지금이 시간표 범위 안일 때만 긋는다
  const isNowVisible =
    selectedDateKey === toISO(currentTime) &&
    currentMinutes >= TIMELINE_RANGE.startMinutes &&
    currentMinutes <= TIMELINE_RANGE.endMinutes;

  return (
    // 업무 할당에 사람을 붙여도 시간표 폭이 흔들리지 않게 너비를 고정한다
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
        <div className='pb-[2.8rem]'>
          <SlotScheduleList groups={slotGroups} />
        </div>
      ) : (
        <div className='relative pb-[2.8rem]'>
          <HoursRow />
          <ul aria-label='근무자별 근무 시간' className='border-b border-dotted border-gray-200'>
            {timelineRows.map((row) => (
              <MemberRow key={row.memberId} {...row} />
            ))}
          </ul>

          {isNowVisible && (
            <CurrentTimeLine currentMinutes={currentMinutes} currentClock={currentClock} />
          )}
        </div>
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
