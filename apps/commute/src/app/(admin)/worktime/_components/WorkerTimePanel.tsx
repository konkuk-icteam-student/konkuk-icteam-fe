import { parseISO } from '@konkuk-icteam-fe/design-system/date';
import { IconClose } from '@konkuk-icteam-fe/design-system/assets';
import { IconButton } from '@konkuk-icteam-fe/design-system/ui';

import { toApiDate } from '@/app/(student)/_apis/common';
import { convertTimeToMinutes, formatWorkDuration } from '@/shared/utils/time';
import { formatMonthDayWithWeekday } from '@/shared/utils/formatDate';
import { getWeekDays } from '@/app/(admin)/_utils/weekKey';
import { getMemberWeekSchedule } from '@/app/(admin)/_apis/workSchedules';
import { Member } from '@/app/(admin)/_apis/members';

type WorkerTimePanelProps = {
  member: Member;
  // 지금 보고 있는 주의 월요일 (YYYY-MM-DD)
  weekStartKey: string;
  onClose: () => void;
};

export default function WorkerTimePanel({ member, weekStartKey, onClose }: WorkerTimePanelProps) {
  const weekDays = getWeekDays(weekStartKey);
  const { days } = getMemberWeekSchedule({
    memberId: member.memberId,
    startDate: parseISO(weekStartKey),
    endDate: parseISO(weekDays.at(-1)?.dateKey ?? weekStartKey),
  });
  const ranges = days.flatMap(({ date, slots }) =>
    slots.map(({ start, end }) => ({
      dateKey: toApiDate(date),
      start,
      end,
      minutes: convertTimeToMinutes(end) - convertTimeToMinutes(start),
    })),
  );
  const totalMinutes = ranges.reduce((sum, { minutes }) => sum + minutes, 0);

  return (
    <aside className='bg-black-1 flex flex-col gap-[1.2rem] rounded-[1.6rem] border border-gray-50 p-[2.4rem] shadow-[0_4px_20px_0_rgba(0,0,0,0.04)]'>
      <div className='flex items-center justify-between gap-[0.8rem]'>
        <h2 className='font-18-md text-black'>
          {member.name}
          <span className='caption-14-md text-blue ml-[0.6rem]'>
            {`이번 주 ${formatWorkDuration(totalMinutes)}`}
          </span>
        </h2>
        <IconButton aria-label={`${member.name} 찾기 풀기`} className='group' onClick={onClose}>
          <IconClose
            aria-hidden
            className='h-[1.6rem] w-[1.6rem] text-gray-400 group-hover:text-black'
          />
        </IconButton>
      </div>

      {ranges.length === 0 ? (
        <p className='caption-14-rg py-[1.2rem] text-gray-400'>이번 주 근무가 없어요.</p>
      ) : (
        <ul className='flex flex-col gap-[0.6rem]'>
          {ranges.map(({ dateKey, start, end, minutes }) => (
            <li
              key={`${dateKey}-${start}`}
              className='caption-14-md flex items-center gap-[0.8rem] rounded-[0.8rem] bg-gray-50/60 px-[1rem] py-[0.8rem] whitespace-nowrap text-black'
            >
              <span className='shrink-0'>{formatMonthDayWithWeekday(dateKey)}</span>
              <span className='flex-1'>{`${start}~${end}`}</span>
              <span className='caption-12-md text-blue shrink-0'>
                {formatWorkDuration(minutes)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
