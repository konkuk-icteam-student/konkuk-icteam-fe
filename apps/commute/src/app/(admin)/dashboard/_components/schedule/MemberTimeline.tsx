import { toISO } from '@konkuk-icteam-fe/design-system/date';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import useCurrentTime from '@/shared/hooks/useCurrentTime';
import { SLOT_TIMES } from '@/shared/constants/slot';
import {
  SLOT_ATTENDANCE_STATUS_THEME,
  type SlotAttendanceStatus,
} from '@/shared/constants/workStatus';
import { MINUTES_PER_HOUR, convertDateToTime, convertTimeToMinutes } from '@/shared/utils/time';
import getSlotAttendanceStatus from '../../_utils/getSlotAttendanceStatus';
import type { GetDailyAttendancesResponse } from '@/shared/apis/admin/attendances';

// 가로 범위. 근무 가능한 하루 전체(첫 칸 시작 ~ 마지막 칸 끝)
const START_MINUTES = convertTimeToMinutes(SLOT_TIMES[0]?.start ?? '09:00');
const END_MINUTES = convertTimeToMinutes(SLOT_TIMES.at(-1)?.end ?? '18:00');
const HOURS = Array.from(
  {
    length:
      Math.floor(END_MINUTES / MINUTES_PER_HOUR) - Math.ceil(START_MINUTES / MINUTES_PER_HOUR) + 1,
  },
  (_, index) => Math.ceil(START_MINUTES / MINUTES_PER_HOUR) + index,
);

const NAME_COLUMN_CLASS_NAME = 'grid-cols-[7.2rem_minmax(0,1fr)]';
const SHIFT_BAR_CLASS_NAME: Record<SlotAttendanceStatus, string> = {
  WORKING: 'bg-blue/10 text-blue',
  DONE: 'bg-green/10 text-green',
  SCHEDULED: 'bg-gray-50 text-gray-500',
  LATE: 'bg-gold-400/10 text-gold-600',
  ABSENT: 'bg-red/10 text-red',
};

// 시각이 가로 범위의 몇 % 자리인지
const toPercent = (minutes: number) =>
  Math.min(100, Math.max(0, ((minutes - START_MINUTES) / (END_MINUTES - START_MINUTES)) * 100));

const toLeft = (minutes: number) => `${toPercent(minutes)}%`;

// 사람마다 그날 근무 구간과 근태. 근무 시간이 긴 사람부터
const toTimelineRows = ({ members, schedules }: GetDailyAttendancesResponse) =>
  members
    .map(({ memberId, name }) => {
      const shifts = schedules
        .filter((schedule) => schedule.memberId === memberId)
        .map((schedule) => ({
          workScheduleId: schedule.workScheduleId,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          status: getSlotAttendanceStatus(schedule),
          checkInTime: schedule.checkInAt ? convertDateToTime(schedule.checkInAt) : null,
        }));
      const totalMinutes = shifts.reduce(
        (total, { startTime, endTime }) =>
          total + convertTimeToMinutes(endTime) - convertTimeToMinutes(startTime),
        0,
      );

      return { memberId, name, shifts, totalMinutes };
    })
    .toSorted((first, second) => second.totalMinutes - first.totalMinutes);

type TimelineRow = ReturnType<typeof toTimelineRows>[number];

type ShiftBarProps = {
  shift: TimelineRow['shifts'][number];
};

const ShiftBar = ({ shift: { startTime, endTime, status, checkInTime } }: ShiftBarProps) => {
  const startMinutes = convertTimeToMinutes(startTime);
  const width = toPercent(convertTimeToMinutes(endTime)) - toPercent(startMinutes);
  const timeLabel = `${startTime}–${endTime}`;

  const checkInLabel = checkInTime
    ? `${checkInTime} 출근`
    : status === 'ABSENT'
      ? '출근 기록 없음'
      : null;

  const fullLabel = [timeLabel, SLOT_ATTENDANCE_STATUS_THEME[status].label, checkInLabel]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={cn(
        'absolute top-1/2 flex h-[3.6rem] -translate-y-1/2 flex-col justify-center overflow-hidden rounded-[0.6rem] px-[0.8rem] leading-tight whitespace-nowrap',
        SHIFT_BAR_CLASS_NAME[status],
      )}
      style={{ left: toLeft(startMinutes), width: `${width}%` }}
    >
      <span aria-hidden className='caption-12-md truncate'>
        {timeLabel}
      </span>
      {checkInLabel && (
        <span aria-hidden className='caption-11-md truncate'>
          {checkInLabel}
        </span>
      )}
      <span className='sr-only'>{fullLabel}</span>
    </div>
  );
};

type MemberRowProps = {
  row: TimelineRow;
};

const MemberRow = ({ row: { name, shifts } }: MemberRowProps) => {
  return (
    <li
      className={cn(
        'grid h-[5.2rem] items-center border-t border-dotted border-gray-200',
        NAME_COLUMN_CLASS_NAME,
      )}
    >
      <span className='caption-14-md truncate text-black'>{name}</span>
      <div className='relative h-full'>
        {HOURS.map((hour) => (
          <span
            key={hour}
            aria-hidden
            className='absolute inset-y-0 border-l border-dotted border-gray-200'
            style={{ left: toLeft(hour * MINUTES_PER_HOUR) }}
          />
        ))}
        {shifts.map((shift) => (
          <ShiftBar key={shift.workScheduleId} shift={shift} />
        ))}
      </div>
    </li>
  );
};

type MemberTimelineProps = {
  attendances: GetDailyAttendancesResponse;
};

// 사람별 근무 시간표
export default function MemberTimeline({ attendances }: MemberTimelineProps) {
  const currentTime = useCurrentTime();
  const currentClock = convertDateToTime(currentTime);
  const currentMinutes = convertTimeToMinutes(currentClock);
  const isNowVisible =
    toISO(attendances.date) === toISO(currentTime) &&
    currentMinutes >= START_MINUTES &&
    currentMinutes <= END_MINUTES;

  return (
    <div className='relative pb-[2.8rem]'>
      <div aria-hidden className={cn('grid h-[2.4rem]', NAME_COLUMN_CLASS_NAME)}>
        <span />
        <div className='relative'>
          {HOURS.map((hour) => (
            <span
              key={hour}
              className='caption-12-md absolute -translate-x-1/2 text-gray-400'
              style={{ left: toLeft(hour * MINUTES_PER_HOUR) }}
            >
              {hour}
            </span>
          ))}
        </div>
      </div>

      <ul aria-label='근무자별 근무 시간' className='border-b border-dotted border-gray-200'>
        {toTimelineRows(attendances).map((row) => (
          <MemberRow key={row.memberId} row={row} />
        ))}
      </ul>

      {isNowVisible && (
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-0 top-[2.4rem] bottom-[2.8rem] grid',
            NAME_COLUMN_CLASS_NAME,
          )}
        >
          <span />
          <div className='relative'>
            <div
              className='absolute inset-y-0 w-[0.2rem] -translate-x-1/2 bg-black'
              style={{ left: toLeft(currentMinutes) }}
            >
              <span className='caption-12-md text-black-1 absolute top-full left-1/2 mt-[0.4rem] -translate-x-1/2 rounded-full bg-black px-[0.8rem] py-[0.2rem]'>
                {currentClock}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
