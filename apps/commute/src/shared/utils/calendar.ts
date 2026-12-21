import { daysInMonth, toISO } from '@konkuk-icteam-fe/design-system/date';

const SUNDAY = 0;
const SATURDAY = 6;

// 공휴일 (대체공휴일 포함, YYYY-MM-DD)
// TODO: 공휴일 API로 바꾸기 (공공데이터포털 특일 정보)
const PUBLIC_HOLIDAYS = new Set<string>([
  // 2026
  '2026-01-01',
  '2026-02-16',
  '2026-02-17',
  '2026-02-18',
  '2026-03-02',
  '2026-05-05',
  '2026-05-25',
  '2026-06-03',
  '2026-08-17',
  '2026-09-24',
  '2026-09-25',
  '2026-09-28',
  '2026-10-05',
  '2026-10-09',
  '2026-12-25',
  // 2027
  '2027-01-01',
  '2027-02-08',
  '2027-02-09',
  '2027-03-01',
  '2027-05-05',
  '2027-05-13',
  '2027-08-16',
  '2027-09-14',
  '2027-09-15',
  '2027-09-16',
  '2027-10-04',
  '2027-10-11',
  '2027-12-27',
]);

/**
 * 날짜가 주말(토·일)인지 확인합니다.
 * @param date 날짜
 * @returns 주말이면 true
 * @example checkWeekend(new Date(2026, 9, 24)); // true (토요일)
 */
export const checkWeekend = (date: Date) => date.getDay() === SUNDAY || date.getDay() === SATURDAY;

/**
 * 날짜가 공휴일(대체공휴일 포함)인지 확인합니다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @returns 공휴일이면 true
 * @example checkHoliday('2026-10-09'); // true (한글날)
 */
export const checkHoliday = (dateKey: string) => PUBLIC_HOLIDAYS.has(dateKey);

/**
 * 한 달의 모든 날짜 문자열 목록을 만듭니다.
 * @param month 그 달에 속한 아무 날짜
 * @returns 1일부터 말일까지의 날짜 목록 (YYYY-MM-DD)
 * @example getMonthDates(new Date(2026, 1, 10)); // ['2026-02-01', ..., '2026-02-28']
 */
export const getMonthDates = (month: Date) =>
  Array.from({ length: daysInMonth(month) }, (_, index) =>
    toISO(new Date(month.getFullYear(), month.getMonth(), index + 1)),
  );

/**
 * 근로신청을 받는 달(기준일의 다음 달)을 얻습니다.
 * @param today 기준일. 기본은 오늘
 * @returns 다음 달의 연도와 월 (1~12)
 * @example getNextYearMonth(new Date(2026, 10, 26)); // { year: 2026, month: 12 }
 */
export const getNextYearMonth = (today = new Date()) => {
  const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);

  return { year: nextMonth.getFullYear(), month: nextMonth.getMonth() + 1 };
};
