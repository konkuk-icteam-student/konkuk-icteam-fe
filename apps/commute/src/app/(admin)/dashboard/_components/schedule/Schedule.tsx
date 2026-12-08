'use client';

import { toISO } from '@konkuk-icteam-fe/design-system/date';
import { StateChip } from '@konkuk-icteam-fe/design-system/ui';
import useCurrentTime from '@/shared/hooks/useCurrentTime';
import { SLOT_ATTENDANCE_STATUS_THEME } from '@/shared/constants/workStatus';
import { convertDateToTime, convertTimeToMinutes } from '@/shared/utils/time';
import { CurrentTimeLine, HoursRow, MemberRow } from './WorkScheduleList';
import useWorkSchedule from '../../_hooks/useWorkSchedule';
import { TIMELINE_RANGE } from '../../_utils/scheduleTimeline';

type DateBoardProps = {
  //고른 날짜 (yyyy-MM-dd)
  selectedDateKey: string;
};

export default function DateBoard({ selectedDateKey }: DateBoardProps) {
  const { timelineRows } = useWorkSchedule(selectedDateKey);

  const currentTime = useCurrentTime();

  const currentClock = convertDateToTime(currentTime);
  const currentMinutes = convertTimeToMinutes(currentClock);
  // 지금 시각선은 오늘을 보고 있고, 지금이 시간표 범위 안일 때만 긋는다
  const isNowVisible =
    selectedDateKey === toISO(currentTime) &&
    currentMinutes >= TIMELINE_RANGE.startMinutes &&
    currentMinutes <= TIMELINE_RANGE.endMinutes;

  return (
    <section className='flex flex-1 flex-col'>
      <h2 className='title-24-md mb-[1.6rem]'>근무 시간표</h2>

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
