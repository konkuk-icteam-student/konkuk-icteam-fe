import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import { formatDateRange, formatMonthDay, formatWeekday } from '@/shared/utils/formatDate';
import { addDays, DAYS_PER_WEEK, getMondayOfWeek, getWeekdayDates } from '@/shared/utils/week';

export type WeekDay = {
  dateKey: string;
  // 화면에 보이는 날짜 (MM.DD)
  dateLabel: string;
  weekday: string;
};

/**
 * 날짜가 속한 주의 월요일을 얻습니다. 일요일은 다음 주가 아니라 지난 월요일 주에 넣습니다.
 * @param date 날짜
 * @returns 그 주 월요일 (YYYY-MM-DD)
 * @example getWeekStartKey(new Date(2026, 9, 24)); // '2026-10-19'
 */
export const getWeekStartKey = (date: Date) => toISO(getMondayOfWeek(date));

/**
 * 주를 앞뒤로 옮깁니다.
 * @param weekStartKey 옮길 주의 월요일 (YYYY-MM-DD)
 * @param delta 옮길 주 수 (음수면 이전 주)
 * @returns 옮긴 주의 월요일 (YYYY-MM-DD)
 * @example shiftWeek('2026-10-19', 1); // '2026-10-26'
 */
export const shiftWeek = (weekStartKey: string, delta: number) =>
  toISO(addDays(parseISO(weekStartKey), delta * DAYS_PER_WEEK));

/**
 * 주의 평일(월~금) 목록을 만듭니다.
 * @param weekStartKey 주의 월요일 (YYYY-MM-DD)
 * @returns 월~금 날짜와 표시용 글자
 * @example getWeekDays('2026-10-19')[0]; // { dateKey: '2026-10-19', dateLabel: '10.19', weekday: '월' }
 */
export const getWeekDays = (weekStartKey: string): WeekDay[] =>
  getWeekdayDates(parseISO(weekStartKey)).map((date) => ({
    dateKey: toISO(date),
    dateLabel: formatMonthDay(date),
    weekday: formatWeekday(date),
  }));

/**
 * 주의 평일 기간(월~금)을 얻습니다. 주 단위 API 요청에 씁니다.
 * @param weekStartKey 주의 월요일 (YYYY-MM-DD)
 * @returns 월요일과 금요일
 * @example getWeekRange('2026-10-19'); // { startDate: 2026-10-19, endDate: 2026-10-23 }
 */
export const getWeekRange = (weekStartKey: string) => {
  const startDate = parseISO(weekStartKey);

  return { startDate, endDate: getWeekdayDates(startDate).at(-1) ?? startDate };
};

/**
 * 주를 "MM.DD - MM.DD"로 보여 줍니다.
 * @param weekStartKey 주의 월요일 (YYYY-MM-DD)
 * @returns 월요일부터 금요일까지의 글자
 * @example formatWeekRange('2026-10-19'); // '10.19 - 10.23'
 */
export const formatWeekRange = (weekStartKey: string) => {
  const { startDate, endDate } = getWeekRange(weekStartKey);

  return formatDateRange(startDate, endDate);
};

/**
 * 그 달 말일이 든 주의 월요일을 얻습니다. 말일이 주말이어도 그 주 월요일이라 마지막 평일의 주가 됩니다.
 * @param month 그 달 안의 아무 날
 * @returns 그 주 월요일 (YYYY-MM-DD)
 * @example getMonthLastWeekStartKey(new Date(2027, 0, 1)); // '2027-01-25'
 */
export const getMonthLastWeekStartKey = (month: Date) =>
  getWeekStartKey(new Date(month.getFullYear(), month.getMonth() + 1, 0));

/**
 * 그 달 첫 평일이 든 주의 월요일을 얻습니다. 1일이 주말이면 그 주엔 그 달 평일이 없어서 다음 주가 됩니다.
 * @param month 그 달 안의 아무 날
 * @returns 그 주 월요일 (YYYY-MM-DD)
 * @example getMonthFirstWeekStartKey(new Date(2026, 10, 1)); // '2026-11-02'
 */
export const getMonthFirstWeekStartKey = (month: Date) => {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const isWeekend = firstDay.getDay() === 0 || firstDay.getDay() === 6;
  const weekStartKey = getWeekStartKey(firstDay);

  return isWeekend ? shiftWeek(weekStartKey, 1) : weekStartKey;
};
