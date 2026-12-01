import { ArrowButton } from '@/shared/ui';
import type { TableWeek } from '../_hooks/useTimeTableWeek';

type MonthWeekNavigatorProps = {
  tableWeek: TableWeek;
  children?: React.ReactNode;
};

export default function MonthWeekNavigator({ tableWeek, children }: MonthWeekNavigatorProps) {
  return (
    <div className='grid grid-cols-[1fr_auto_1fr] items-center'>
      <div className='col-start-2 flex items-center gap-[1.2rem]'>
        <ArrowButton
          direction='left'
          aria-label='이전 주차'
          disabled={tableWeek.isPrevWeekDisabled}
          onClick={tableWeek.handlePrevWeek}
        />
        <span className='font-16-bd text-black'>{`${tableWeek.week}주차`}</span>
        <ArrowButton
          direction='right'
          aria-label='다음 주차'
          disabled={tableWeek.isNextWeekDisabled}
          onClick={tableWeek.handleNextWeek}
        />
      </div>
      {children && <div className='justify-self-end'>{children}</div>}
    </div>
  );
}
