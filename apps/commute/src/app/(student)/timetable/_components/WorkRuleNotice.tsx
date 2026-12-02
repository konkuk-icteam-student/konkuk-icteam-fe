import type { WorkHourLimits } from '@/app/(student)/_apis/timeTable';
import { MIN_WORK_HOURS_PER_SHIFT } from '@/shared/constants/workHours';

type WorkRuleNoticeProps = {
  limits: WorkHourLimits;
  notices?: string[];
  children?: React.ReactNode;
};

export default function WorkRuleNotice({ limits, notices = [], children }: WorkRuleNoticeProps) {
  return (
    <div className='caption-12-md flex flex-col gap-[1rem] text-gray-500'>
      <p>
        {`1회 최소 ${MIN_WORK_HOURS_PER_SHIFT}시간, 주 ${limits.weeklyMinHours}~${limits.weeklyMaxHours}시간, 월 ${limits.monthlyMinHours}~${limits.monthlyMaxHours}시간 근무할 수 있어요`}
      </p>
      {notices.length > 0 && (
        <ul className='flex flex-col gap-[0.4rem] pl-[2rem] text-gray-500'>
          {notices.map((notice) => (
            <li key={notice} className='list-disc'>
              {notice}
            </li>
          ))}
        </ul>
      )}
      {children}
    </div>
  );
}
