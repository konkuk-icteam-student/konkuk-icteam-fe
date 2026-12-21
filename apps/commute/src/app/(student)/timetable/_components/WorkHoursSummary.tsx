import { cn } from '@konkuk-icteam-fe/design-system/cn';
import type { WorkHourLimits } from '@/shared/apis/student/timeTable';
import type { TableWeek } from '../_hooks';

type SummaryItemProps = {
  title: string;
  hours: number;
  maxHours: number;
};

type WorkHoursSummaryProps = {
  tableWeek: TableWeek;
  hourCount: { week: number; month: number };
  limits: WorkHourLimits;
  className?: string;
};

export default function WorkHoursSummary({
  tableWeek,
  hourCount,
  limits,
  className,
}: WorkHoursSummaryProps) {
  return (
    <dl className={cn('grid grid-cols-2 divide-x divide-gray-50', className)}>
      <SummaryItem
        title={`${tableWeek.week}주차`}
        hours={hourCount.week}
        maxHours={limits.weeklyMaxHours}
      />
      <SummaryItem
        title={`${tableWeek.month}월`}
        hours={hourCount.month}
        maxHours={limits.monthlyMaxHours}
      />
    </dl>
  );
}

const SummaryItem = ({ title, hours, maxHours }: SummaryItemProps) => (
  <div className='flex flex-col gap-[0.2rem] pl-[1.6rem] first:pl-0'>
    <dt className='caption-12-md text-gray-500'>{title}</dt>
    <dd className='flex items-baseline gap-[0.4rem]'>
      <strong className='title-24-md text-black'>{hours}</strong>
      <span className='caption-14-md text-gray-400'>{`/ ${maxHours}시간`}</span>
    </dd>
  </div>
);
