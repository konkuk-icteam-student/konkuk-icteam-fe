'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@konkuk-icteam-fe/design-system/ui';

import { ROUTES } from '@/shared/constants/routes';
import { TIME_TABLE_MODE, TimeTable } from '@/shared/ui';
import { getMonthWeekInfo } from '@/shared/utils/week';

import { MonthWeekNavigator, WorkHoursCard, WorkRuleNotice } from './_components';
import { useTimeTable, useTimeTableWeek, useWorkApplicationSettings } from './_hooks';
import { createScheduleSource } from './_lib/createTimeTableSource';

// 근로 시간표 화면(이번달)
export default function PageClient() {
  const [today] = useState(() => new Date());
  const tableWeek = useTimeTableWeek(today);
  // 주차는 목요일이 속한 달로 세서 오늘이 속한 주의 달을 쓴다
  const [{ year, month }] = useState(() => getMonthWeekInfo(today));
  // 이번 달 근무?
  const settings = useWorkApplicationSettings(year, month);
  // 이번 달 팀 근무 시간표
  const [source] = useState(() => createScheduleSource({ year, month }));

  const { days, cells, hourCount } = useTimeTable({
    mode: TIME_TABLE_MODE.READ,
    dates: tableWeek.dates,
    source,
    settings,
  });
  const router = useRouter();

  const handleEditClick = () => {
    router.push(ROUTES.TIMETABLE_EDIT);
  };

  return (
    <div className='flex w-full flex-col gap-[2rem] px-[2rem] py-[2.4rem]'>
      <div>
        <h2 className='font-16-md text-blue'>{`${tableWeek.year}년 ${tableWeek.month}월`}</h2>
        <h1 className='title-20-bd text-black'>근로 시간표</h1>
      </div>

      <MonthWeekNavigator
        week={tableWeek.week}
        isPrevWeekDisabled={tableWeek.isPrevWeekDisabled}
        isNextWeekDisabled={tableWeek.isNextWeekDisabled}
        onPrevWeek={tableWeek.handlePrevWeek}
        onNextWeek={tableWeek.handleNextWeek}
      />
      <TimeTable days={days} cells={cells} />
      <WorkRuleNotice settings={settings} />
      {settings && (
        <div className='grid grid-cols-2 gap-[1.2rem]'>
          <WorkHoursCard
            title={`${tableWeek.week}주차 근무시간`}
            hours={hourCount.week}
            maxHours={settings.weeklyMaxHours}
          />
          <WorkHoursCard
            title={`${tableWeek.month}월 근무시간`}
            hours={hourCount.month}
            maxHours={settings.monthlyMaxHours}
          />
        </div>
      )}

      <Button color='black' onClick={handleEditClick}>
        수정 요청
      </Button>
    </div>
  );
}
