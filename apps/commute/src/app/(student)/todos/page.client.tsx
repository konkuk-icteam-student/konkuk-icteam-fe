'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IconArrowDown } from '@konkuk-icteam-fe/design-system/assets';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import { Button, DatePicker, Modal, Tabs } from '@konkuk-icteam-fe/design-system/ui';
import { TODO_PERIODS } from '@/app/(student)/_apis/todos';
import { ROUTES } from '@/shared/constants/routes';
import { formatMonthDayWithWeekday } from '@/shared/utils/formatDate';
import { TodoSection, WorkTimeSection } from './_components';
import useDailyTodos from './_hooks/useDailyTodos';
import { getPeriodFromParam, PERIOD_LABELS, PERIOD_PARAMS } from './_utils/period';

type PageClientProps = {
  periodParam: string | undefined;
};

export default function PageClient({ periodParam }: PageClientProps) {
  const [today] = useState(() => new Date());
  // 업무를 볼 날짜 (YYYY-MM-DD). 처음에는 오늘이고, 날짜를 눌러 달력 팝업에서 바꾼다
  const [selectedDate, setSelectedDate] = useState(() => toISO(today));
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const date = parseISO(selectedDate);
  const isToday = selectedDate === toISO(today);
  const period = getPeriodFromParam(periodParam, today);
  const { myUserId, todos, periodSlots, isOnDuty, handleToggleTodo } = useDailyTodos(date, period);

  const handleSelectDate = (nextDate: string) => {
    setSelectedDate(nextDate);
    setIsCalendarOpen(false);
  };

  const [isTodoOpen, setIsTodoOpen] = useState(true);
  const [isWorkTimeOpen, setIsWorkTimeOpen] = useState(true);

  return (
    <div className='flex w-full flex-col gap-[2.4rem] px-[2rem] py-[2.4rem]'>
      <div>
        <button
          type='button'
          aria-expanded={isCalendarOpen}
          className='font-16-md text-blue flex cursor-pointer items-center gap-[0.2rem]'
          onClick={() => setIsCalendarOpen((prev) => !prev)}
        >
          <h2>{formatMonthDayWithWeekday(date)}</h2>
          <IconArrowDown
            aria-hidden
            className={cn(
              'h-[1.6rem] w-[1.6rem] transition-transform',
              isCalendarOpen && 'rotate-180',
            )}
          />
        </button>
        <h1 className='title-20-bd text-black'>{isToday ? '오늘의 업무' : '업무'}</h1>
      </div>
      <Tabs className='bg-transparent'>
        <Tabs.List activeValue={period} className='px-0' aria-label='업무 시간대'>
          {TODO_PERIODS.map((tabPeriod) => (
            <Tabs.Item
              key={tabPeriod}
              as={Link}
              value={tabPeriod}
              activeValue={period}
              href={`${ROUTES.TODOS}?period=${PERIOD_PARAMS[tabPeriod]}`}
              replace
              scroll={false}
            >
              {PERIOD_LABELS[tabPeriod]}
            </Tabs.Item>
          ))}
        </Tabs.List>
      </Tabs>
      <TodoSection
        period={period}
        todos={todos}
        myUserId={myUserId}
        isOnDuty={isOnDuty}
        isOpen={isTodoOpen}
        onToggleOpen={() => setIsTodoOpen((prev) => !prev)}
        onToggleTodo={handleToggleTodo}
      />
      <WorkTimeSection
        slots={periodSlots}
        myUserId={myUserId}
        isOpen={isWorkTimeOpen}
        onToggleOpen={() => setIsWorkTimeOpen((prev) => !prev)}
      />
      {/* 날짜를 누르면 달력 팝업으로 업무를 볼 날짜를 고른다 */}
      <Modal
        open={isCalendarOpen}
        handleOpenChange={setIsCalendarOpen}
        showCloseButton={false}
        className='w-[33.5rem] max-w-[calc(100%-4rem)] gap-0 overflow-hidden rounded-[1.2rem] border-0 p-0 pb-[1.6rem] shadow-none'
      >
        <Modal.Title className='sr-only'>업무 날짜 선택</Modal.Title>
        <DatePicker
          today={today}
          defaultViewDateMonth={date}
          selectedDate={selectedDate}
          disablePastDates={false}
          color='black'
          handleDateChangeAction={handleSelectDate}
        />
      </Modal>
    </div>
  );
}
