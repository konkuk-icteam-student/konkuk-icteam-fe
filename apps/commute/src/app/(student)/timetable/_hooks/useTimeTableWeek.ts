import { useState } from 'react';

import {
  addDays,
  DAYS_PER_WEEK,
  getFirstWeekMonday,
  getMondayOfWeek,
  getMonthWeekInfo,
  getWeekdayDates,
  MAX_WEEKS_PER_MONTH,
} from '@/shared/utils/week';

export type TableWeek = ReturnType<typeof useTimeTableWeek>;

export const useTimeTableWeek = (baseDate: Date) => {
  // 지금 보고 있는 주의 월요일
  const [monday, setMonday] = useState(() => getMondayOfWeek(baseDate));
  const { year, month, week } = getMonthWeekInfo(monday);
  const baseMonth = getMonthWeekInfo(baseDate);
  const firstMonday = getFirstWeekMonday(baseMonth.year, baseMonth.month);

  const weekCount = Array.from({ length: MAX_WEEKS_PER_MONTH }, (_, index) =>
    getMonthWeekInfo(addDays(firstMonday, index * DAYS_PER_WEEK)),
  ).filter((target) => target.year === baseMonth.year && target.month === baseMonth.month).length;

  const handleSelectWeek = (targetWeek: number) => {
    setMonday(addDays(firstMonday, (targetWeek - 1) * DAYS_PER_WEEK));
  };

  return {
    year,
    month,
    week,
    weekCount,
    dates: getWeekdayDates(monday),
    handleSelectWeek,
  };
};
