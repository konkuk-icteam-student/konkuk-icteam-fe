import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { toISO } from '@konkuk-icteam-fe/design-system/date';
import useCurrentTime from '@/shared/hooks/useCurrentTime';
import {
  SLOT_ATTENDANCE_STATUS_THEME,
  type SlotAttendanceStatus,
} from '@/shared/constants/workStatus';
import { convertDateToTime, convertTimeToMinutes } from '@/shared/utils/time';
import type useWorkSchedule from '../../_hooks/useWorkSchedule';
import {
  TIMELINE_RANGE,
  getTimelineHours,
  getTimelinePercent,
} from '../../_utils/scheduleTimeline';

//type definitions
type TimelineRow = ReturnType<typeof useWorkSchedule>['timelineRows'][number];
type Shift = TimelineRow['shifts'][number];

// CSS
const NAME_COLUMN_CLASS_NAME = 'grid-cols-[7.2rem_minmax(0,1fr)]';
const SHIFT_BAR_CLASS_NAME: Record<SlotAttendanceStatus, string> = {
  WORKING: 'bg-blue/10 text-blue',
  DONE: 'bg-green/10 text-green',
  SCHEDULED: 'bg-gray-50 text-gray-500',
  LATE: 'bg-gold-400/10 text-gold-600',
  ABSENT: 'bg-red/10 text-red',
};

const HOURS = getTimelineHours(TIMELINE_RANGE);

const toLeft = (minutes: number) => `${getTimelinePercent(minutes, TIMELINE_RANGE)}%`;

export const ShiftBar = ({
  shift: { startTime, endTime, status, checkInTime },
}: {
  shift: Shift;
}) => {
  const startMinutes = convertTimeToMinutes(startTime);
  const width =
    getTimelinePercent(convertTimeToMinutes(endTime), TIMELINE_RANGE) -
    getTimelinePercent(startMinutes, TIMELINE_RANGE);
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

export const HoursRow = () => {
  return (
    <div aria-hidden className={cn('grid h-[2.4rem]', NAME_COLUMN_CLASS_NAME)}>
      <span />
      <div className='relative'>
        {HOURS.map((hour) => (
          <span
            key={hour}
            className='caption-12-md absolute -translate-x-1/2 text-gray-400'
            style={{ left: toLeft(hour * 60) }}
          >
            {hour}
          </span>
        ))}
      </div>
    </div>
  );
};

export const MemberRow = ({ memberId, name, shifts }: TimelineRow) => {
  return (
    <li
      key={memberId}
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
            style={{ left: toLeft(hour * 60) }}
          />
        ))}
        {shifts.map((shift) => (
          <ShiftBar key={shift.workScheduleId} shift={shift} />
        ))}
      </div>
    </li>
  );
};

export const CurrentTimeLine = ({
  currentMinutes,
  currentClock,
}: {
  currentMinutes: number;
  currentClock: string;
}) => {
  return (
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
  );
};
