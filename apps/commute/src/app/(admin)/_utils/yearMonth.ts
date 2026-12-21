/**
 * 날짜가 든 달의 연도와 월을 얻습니다. 달 단위 API 요청에 쓰는 모양입니다.
 * @param date 그 달 안의 아무 날
 * @returns 연도와 월 (1~12)
 * @example toYearMonth(new Date(2026, 9, 19)); // { year: 2026, month: 10 }
 */
const toYearMonth = (date: Date) => ({ year: date.getFullYear(), month: date.getMonth() + 1 });

export default toYearMonth;
