import { startOfMonth, toISO } from '@konkuk-icteam-fe/design-system/date';
import { useMemo, useState } from 'react';
import { getMyWorkDates } from '@/shared/apis/student/workShifts';

export const useWorkCalendar = (today: Date) => {
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(today));
  const [selectedDate, setSelectedDate] = useState(() => toISO(today));

  const workDates = useMemo(
    () =>
      getMyWorkDates({ year: viewMonth.getFullYear(), month: viewMonth.getMonth() + 1 }).dates.map(
        toISO,
      ),
    [viewMonth],
  );

  return {
    viewMonth,
    selectedDate,
    workDates,
    handleMonthChange: setViewMonth,
    handleSelectDate: setSelectedDate,
  };
};
