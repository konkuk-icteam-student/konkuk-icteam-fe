import { IconInfo } from '@konkuk-icteam-fe/design-system/assets';
import type { WorkApplicationSettings } from '@/app/(student)/_apis/workApplications';
import { MIN_WORK_HOURS_PER_SHIFT } from '@/shared/constants/workHours';

type WorkRuleNoticeProps = {
  settings: WorkApplicationSettings | null;
  notices?: string[];
  children?: React.ReactNode;
};

// 표 아래 근로 규칙 안내
export default function WorkRuleNotice({ settings, notices = [], children }: WorkRuleNoticeProps) {
  return (
    <div className='caption-12-md flex flex-col gap-[1rem] rounded-[1.2rem] border border-gray-300 px-[1.6rem] py-[1.2rem] text-gray-700'>
      {/* 설정을 불러왔을 때만 시간 규칙을 보여 준다 */}
      {settings && (
        <div className='flex items-center gap-[0.6rem]'>
          <IconInfo aria-hidden className='text-red h-[1.4rem] w-[1.4rem] shrink-0' />
          <p>
            {`1회 최소 ${MIN_WORK_HOURS_PER_SHIFT}시간 · 주 ${settings.weeklyMinHours}~${settings.weeklyMaxHours}시간 · 월 ${settings.monthlyMinHours}~${settings.monthlyMaxHours}시간`}
          </p>
        </div>
      )}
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
