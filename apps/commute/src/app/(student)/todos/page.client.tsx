'use client';

import { useState } from 'react';
import Link from 'next/link';
import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import { Tabs } from '@konkuk-icteam-fe/design-system/ui';
import { TODO_PERIODS } from '@/app/(student)/_apis/todos';
import { ROUTES } from '@/shared/constants/routes';
import { DateHeader, TodoSection, WorkTimeSection } from './_components';
import useDailyTodos from './_hooks/useDailyTodos';
import { getPeriodFromParam, PERIOD_LABELS } from './_utils/period';

type PageClientProps = {
  periodParam: string | undefined;
};

export default function PageClient({ periodParam }: PageClientProps) {
  const [today] = useState(() => new Date());
  // 업무를 볼 날짜 (YYYY-MM-DD)
  const [selectedDate, setSelectedDate] = useState(() => toISO(today));
  const period = getPeriodFromParam(periodParam, today);
  const { myUserId, todos, workers, isCheckable, handleToggleTodo } = useDailyTodos(
    parseISO(selectedDate),
    period,
  );

  return (
    <div className='relative flex w-full flex-col gap-[2.4rem] pb-[2.4rem]'>
      <DateHeader today={today} selectedDate={selectedDate} onSelect={setSelectedDate} />
      <Tabs className='bg-transparent'>
        <Tabs.List activeValue={period} className='px-0' aria-label='업무 시간대'>
          {TODO_PERIODS.map((tabPeriod) => (
            <Tabs.Item
              key={tabPeriod}
              as={Link}
              value={tabPeriod}
              activeValue={period}
              href={`${ROUTES.TODOS}?period=${tabPeriod}`}
              replace
              scroll={false}
            >
              {PERIOD_LABELS[tabPeriod]}
            </Tabs.Item>
          ))}
        </Tabs.List>
      </Tabs>
      <TodoSection
        todos={todos}
        myUserId={myUserId}
        isCheckable={isCheckable}
        onToggleTodo={handleToggleTodo}
      />
      <WorkTimeSection workers={workers} myUserId={myUserId} />
    </div>
  );
}
