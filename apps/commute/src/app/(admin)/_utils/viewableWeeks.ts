import { checkWeekend } from '@/shared/utils/calendar';
import { addDays } from '@/shared/utils/week';
import { parseMonthKey } from './monthKey';
import { getWeekStartKey } from './weekKey';

/**
 * 그 달의 마지막 평일이 들어 있는 주를 얻습니다. 주를 넘길 수 있는 끝으로 씁니다.
 * @param monthKey 달 (YYYY-MM)
 * @returns 그 주 월요일 (YYYY-MM-DD)
 * @example getMonthLastWeekStartKey('2026-12'); // '2026-12-28'
 */
export const getMonthLastWeekStartKey = (monthKey: string) => {
  const { year, month } = parseMonthKey(monthKey);
  const lastDate = new Date(year, month, 0);
  const weekendDayCount = checkWeekend(lastDate) ? (lastDate.getDay() === 0 ? 2 : 1) : 0;

  return getWeekStartKey(addDays(lastDate, -weekendDayCount));
};
