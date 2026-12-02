import { useState } from 'react';
import { IconCalendar } from '@konkuk-icteam-fe/design-system/assets';
import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import { DatePicker, IconButton, Modal } from '@konkuk-icteam-fe/design-system/ui';
import { getWorkApplicationSettings } from '@/app/(student)/_apis/workApplications';
import { getMyWorkDates } from '@/app/(student)/_apis/workShifts';
import { checkHoliday, checkWeekend, getMonthDates } from '@/shared/utils/calendar';
import { formatMonthDayWithWeekday } from '@/shared/utils/formatDate';
import WeekDateStrip from './WeekDateStrip';

type DateHeaderProps = {
  today: Date;
  // 고른 날짜 (YYYY-MM-DD)
  selectedDate: string;
  onSelect: (date: string) => void;
};

export default function DateHeader({ today, selectedDate, onSelect }: DateHeaderProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const date = parseISO(selectedDate);
  const yearMonth = { year: today.getFullYear(), month: today.getMonth() + 1 };
  const thisMonthDates = getMonthDates(today);
  const weekdayDates = thisMonthDates.filter((monthDate) => !checkWeekend(parseISO(monthDate)));
  const workDates = getMyWorkDates(yearMonth).dates.map(toISO);

  const unavailableDates = (
    getWorkApplicationSettings(yearMonth).settings?.unavailableDates ?? []
  ).map(toISO);

  const closedDates = thisMonthDates.filter(
    (monthDate) =>
      checkWeekend(parseISO(monthDate)) ||
      checkHoliday(monthDate) ||
      unavailableDates.includes(monthDate),
  );

  const selectFromCalendar = (nextDate: string) => {
    onSelect(nextDate);
    setIsCalendarOpen(false);
  };

  return (
    <header className='bg-black-1 sticky top-0 z-10 flex flex-col gap-[1.6rem] border-b border-gray-50 py-[1.6rem]'>
      <div className='flex items-center justify-between'>
        <h2 className='font-18-bd text-blue'>{formatMonthDayWithWeekday(date)}</h2>
        <IconButton
          aria-label='달력에서 날짜 고르기'
          aria-haspopup='dialog'
          className='flex h-[4.4rem] w-[4.4rem] items-center justify-center rounded-full border border-gray-50 text-black'
          onClick={() => setIsCalendarOpen(true)}
        >
          <IconCalendar aria-hidden className='h-[2rem] w-[2rem]' />
        </IconButton>
      </div>
      <WeekDateStrip
        dates={weekdayDates}
        selectedDate={selectedDate}
        workDates={workDates}
        closedDates={closedDates}
        onSelect={onSelect}
      />
      <Modal
        open={isCalendarOpen}
        handleOpenChange={setIsCalendarOpen}
        showCloseButton={false}
        className='data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom data-[state=closed]:zoom-out-100 data-[state=open]:zoom-in-100 top-auto bottom-0 max-w-[45rem] translate-y-0 gap-0 rounded-none rounded-t-[2rem] border-0 px-0 pt-[1rem] pb-[2.4rem] shadow-none sm:max-w-[45rem]'
      >
        <DatePicker
          today={today}
          defaultViewDateMonth={today}
          minDate={thisMonthDates[0]}
          maxDate={thisMonthDates.at(-1)}
          disabledDates={closedDates}
          selectedDate={selectedDate}
          disablePastDates={false}
          color='black'
          handleDateChangeAction={selectFromCalendar}
        />
      </Modal>
    </header>
  );
}
