import { cn } from '@konkuk-icteam-fe/design-system/cn';
import type { WorkApplicationSettings } from '@/app/(student)/_apis/workApplications';
import type { TableWeek } from '../_hooks/useTimeTableWeek';

type SummaryItemProps = {
  title: string;
  hours: number;
  maxHours: number;
};

type WorkHoursSummaryProps = {
  tableWeek: TableWeek;
  // 보고 있는 주·달의 근무시간
  hourCount: { week: number; month: number };
  // 없으면 최대 시간을 몰라 그리지 않는다
  settings: WorkApplicationSettings | null;
  className?: string;
};

// 보고 있는 주·달의 근무시간 / 최대 시간 카드
export default function WorkHoursSummary({
  tableWeek,
  hourCount,
  settings,
  className,
}: WorkHoursSummaryProps) {
  if (!settings) return null;

  return (
    <dl className={cn('flex flex-col gap-[1.2rem]', className)}>
      <SummaryItem
        title={`${tableWeek.week}주차 근무시간`}
        hours={hourCount.week}
        maxHours={settings.weeklyMaxHours}
      />
      <SummaryItem
        title={`${tableWeek.month}월 근무시간`}
        hours={hourCount.month}
        maxHours={settings.monthlyMaxHours}
      />
    </dl>
  );
}

const SummaryItem = ({ title, hours, maxHours }: SummaryItemProps) => {
  const progressPercent = maxHours > 0 ? Math.min((hours / maxHours) * 100, 100) : 0;

  return (
    <section className='flex flex-col gap-[0.3rem] rounded-[1.2rem] border border-gray-50 px-[1.6rem] py-[1rem]'>
      <div className='flex items-center justify-between'>
        <h3 className='caption-12-md text-gray-500'>{title}</h3>
        <p className='flex items-baseline gap-[0.4rem]'>
          <strong className='title-20-bd text-black'>{hours}</strong>
          <span className='caption-14-md text-gray-500'>{`/ ${maxHours}h`}</span>
        </p>
      </div>
      <div
        role='progressbar'
        aria-label={title}
        aria-valuenow={hours}
        aria-valuemin={0}
        aria-valuemax={maxHours}
        className='h-[0.4rem] w-full overflow-hidden rounded-full bg-gray-50'
      >
        <div className='bg-blue h-full rounded-full' style={{ width: `${progressPercent}%` }} />
      </div>
    </section>
  );
};
