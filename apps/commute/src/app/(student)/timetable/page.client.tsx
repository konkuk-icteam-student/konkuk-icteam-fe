'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button, IconButton } from '@konkuk-icteam-fe/design-system/ui';
import { ROUTES } from '@/shared/constants/routes';
import { TimeTable } from '@/shared/ui';
import { MonthWeekNavigator, WorkHoursSummary, WorkRuleNotice } from './_components';
import { useTimeTableWeek } from './_hooks';
import { getThisMonthTimeTable } from '@/app/(student)/_apis/timeTable';
import { createReadTimeTable } from './_utils/timeTable';
import { IconRefresh } from '@konkuk-icteam-fe/design-system/assets';

// 근로 시간표 화면(이번달)
export default function PageClient() {
  // 새로고침하면 다시 불러온다
  const [data, setData] = useState(() => getThisMonthTimeTable());
  const { settings } = data;
  const tableWeek = useTimeTableWeek(data.baseDate);

  const { days, cells, hourCount } = createReadTimeTable(data, tableWeek.dates);
  const router = useRouter();

  const handleEditClick = () => {
    router.push(ROUTES.TIMETABLE_EDIT);
  };

  return (
    <div className='flex w-full flex-col gap-[2rem] px-[2rem] py-[2.4rem]'>
      <div className='flex items-start justify-between'>
        <div>
          <h2 className='font-16-md text-blue'>{`${tableWeek.year}년 ${tableWeek.month}월`}</h2>
          <h1 className='title-20-bd text-black'>근로 시간표</h1>
        </div>
        <IconButton
          aria-label='시간표 새로고침'
          onClick={() => setData(getThisMonthTimeTable())}
          className='bg-black-1 flex h-[3.6rem] w-[3.6rem] items-center justify-center rounded-full border border-gray-50 text-black'
        >
          <IconRefresh />
        </IconButton>
      </div>
      <MonthWeekNavigator tableWeek={tableWeek}>
        <Button color='black' size='small' onClick={handleEditClick}>
          수정하기
        </Button>
      </MonthWeekNavigator>
      <TimeTable days={days} cells={cells} />
      <WorkRuleNotice settings={settings} />
      {settings && (
        <WorkHoursSummary
          items={[
            {
              title: `${tableWeek.week}주차 근무시간`,
              hours: hourCount.week,
              maxHours: settings.weeklyMaxHours,
            },
            {
              title: `${tableWeek.month}월 근무시간`,
              hours: hourCount.month,
              maxHours: settings.monthlyMaxHours,
            },
          ]}
          className='grid grid-cols-2 gap-[1.2rem]'
        />
      )}
    </div>
  );
}
