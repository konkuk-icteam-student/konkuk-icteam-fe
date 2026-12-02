'use client';

import { toISO } from '@konkuk-icteam-fe/design-system/date';
import { DatePicker, StateChip } from '@konkuk-icteam-fe/design-system/ui';
import { useState } from 'react';
import { ApplyOpenBanner, NoticeSection, TodayShiftCard } from './_components';
import { useAttendance, useWorkCalendar } from './_hooks';
import { WORK_STATUS_THEME } from '@/shared/constants/workStatus';
import { getMonthDates } from '@/shared/utils/calendar';

export default function PageClient() {
  const [today] = useState(() => new Date());
  const { shifts, currentShift, handleClockIn } = useAttendance(toISO(today));
  const { viewMonth, selectedDate, workDates, handleMonthChange, handleSelectDate } =
    useWorkCalendar(today);
  const { shifts: selectedShifts } = useAttendance(selectedDate);

  const listShifts = selectedDate === toISO(today) ? shifts : selectedShifts;
  const nonWorkDates = getMonthDates(viewMonth).filter((date) => !workDates.includes(date));

  return (
    <div className='flex flex-col gap-[3.2rem]'>
      {currentShift && <TodayShiftCard shift={currentShift} onClockIn={handleClockIn} />}
      <div className='flex flex-col divide-y divide-gray-50 border-y border-gray-50'>
        <NoticeSection />
        <ApplyOpenBanner />
      </div>
      <section aria-label='근무 달력' className='flex flex-col gap-[4rem]'>
        <DatePicker
          today={today}
          viewDateMonth={viewMonth}
          selectedDate={selectedDate}
          disabledDates={nonWorkDates}
          disablePastDates={false}
          color='black'
          handleMonthChangeAction={handleMonthChange}
          handleDateChangeAction={handleSelectDate}
        />

        <ul className='mx-[2.4rem] flex flex-col gap-[1.8rem] border-l-2 border-black pl-[1.2rem]'>
          {listShifts.map((shift) => {
            const statusTheme = WORK_STATUS_THEME[shift.workStatusCode];

            return (
              <li key={shift.scheduleId} className='flex items-center justify-between gap-[1.2rem]'>
                <span className='caption-14-md text-black'>
                  {shift.label}
                  <span className='text-gray-500'>{`  ${shift.start} – ${shift.end}`}</span>
                </span>
                <StateChip label={statusTheme.label} tone={statusTheme.tone} />
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
