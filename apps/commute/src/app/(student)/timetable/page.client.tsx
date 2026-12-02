'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { IconRefresh } from '@konkuk-icteam-fe/design-system/assets';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { Button, IconButton } from '@konkuk-icteam-fe/design-system/ui';
import { getThisMonthTimeTable } from '@/app/(student)/_apis/timeTable';
import { ROUTES } from '@/shared/constants/routes';
import { TimeTable } from '@/shared/ui';
import { WeekTabs, WorkHoursSummary } from './_components';
import { useTimeTableWeek } from './_hooks';
import { createReadTimeTable } from './_utils/timeTable';

export default function PageClient() {
  const router = useRouter();

  const [data, setData] = useState(() => getThisMonthTimeTable());
  const { limits } = data;
  const tableWeek = useTimeTableWeek(data.baseDate);
  const { days, cells, hourCount } = createReadTimeTable(data, tableWeek.dates);

  const [isRefreshing, startRefresh] = useTransition();

  return (
    <div className='flex w-full flex-col gap-[1.5rem]'>
      <div className='flex items-start justify-between'>
        <header>
          <h2 className='caption-14-md text-gray-400'>{`${tableWeek.year}년 ${tableWeek.month}월`}</h2>
          <h1 className='title-26-eb text-black'>근로 시간표</h1>
        </header>
        <IconButton
          aria-label='시간표 새로고침'
          onClick={() => startRefresh(() => setData(getThisMonthTimeTable()))}
          className='bg-black-1 flex h-[4.4rem] w-[4.4rem] items-center justify-center rounded-full border border-gray-50 text-black'
        >
          <IconRefresh className={cn(isRefreshing && 'animate-spin motion-reduce:animate-none')} />
        </IconButton>
      </div>
      <WorkHoursSummary tableWeek={tableWeek} hourCount={hourCount} limits={limits} />
      <WeekTabs tableWeek={tableWeek} />
      <TimeTable days={days} cells={cells} />
      <Button onClick={() => router.push(ROUTES.TIMETABLE_EDIT)}>시간표 수정 요청</Button>
    </div>
  );
}
