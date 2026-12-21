import { toISO } from '@konkuk-icteam-fe/design-system/date';

import { getMonthlyLimit, getWorkHoursSummary, getWorkScheduleTable } from './workSchedules';
import { SLOT_TIMES } from '@/shared/constants/slot';
import type { SlotStatus } from '@/shared/constants/slotStatus';
import {
  addDays,
  DAYS_PER_WEEK,
  getFirstWeekMonday,
  getMonthWeekInfo,
  getWeekdayDates,
  MAX_WEEKS_PER_MONTH,
} from '@/shared/utils/week';

// 근로학생 시간표 화면(조회·수정 요청·신청)이 한 번에 불러오는 데이터. 여러 API를 모아 시간표 칸에 맞는 모양으로 바꾼다

// 시간표 칸 하나 (30분). 서버 구간을 30분씩 쪼갠 것이다. 상태는 서버 값을 그대로 쓴다
export type TimeTableSlot = {
  date: string; // YYYY-MM-DD
  start: string; // HH:mm
  status: SlotStatus;
  // 이 칸에 근무하는 인원 (나 포함)
  workers: number;
};

// 그 달 근로시간 기준 (근로시간 요약 API의 최소·최대 시간)
export type WorkHourLimits = {
  weeklyMinHours: number;
  weeklyMaxHours: number;
  monthlyMinHours: number;
  monthlyMaxHours: number;
};

// 화면에 들어올 때 한 번 불러오는 시간표 데이터. 페이지가 불러와 훅·계산 함수에 넘긴다
export type TimeTableData = {
  // 시간표의 달
  year: number;
  month: number;
  // 처음 보여 줄 주를 정하는 날짜. 주차 이동은 이 날짜가 속한 달 안에서만 된다
  baseDate: Date;
  limits: WorkHourLimits;
  // 한 칸에 함께 근무할 수 있는 최대 인원
  maxConcurrentWorkers: number;
  // 그 달 표를 덮는 6주의 칸 (날짜 → 시각 순)
  slots: TimeTableSlot[];
};

/**
 * 그 달 표를 덮는 6주의 시간표를 불러와 서버 구간을 30분 칸으로 쪼갭니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 날짜 → 시각 순 칸 목록
 * @example createTimeTableSlots(2026, 12)[0]; // { date: '2026-11-30', start: '09:00', status: 'EMPTY', workers: 1 }
 */
const createTimeTableSlots = (year: number, month: number): TimeTableSlot[] => {
  const firstMonday = getFirstWeekMonday(year, month);
  const { days } = getWorkScheduleTable({
    startDate: firstMonday,
    endDate: addDays(firstMonday, MAX_WEEKS_PER_MONTH * DAYS_PER_WEEK - 1),
  });

  return days.flatMap(({ date, slots }) =>
    slots.flatMap(({ start, end, status, currentWorkers }) =>
      SLOT_TIMES.filter((slot) => start <= slot.start && slot.start < end).map((slot) => ({
        date: toISO(date),
        start: slot.start,
        status,
        workers: currentWorkers,
      })),
    ),
  );
};

/**
 * 그 달 근로시간 기준을 불러옵니다. 근로시간 요약 API에 그 달 1주차를 물어 주·달 최소·최대 시간을 씁니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 근로시간 기준
 * @example getWorkHourLimits(2026, 12).weeklyMaxHours; // 15
 */
const getWorkHourLimits = (year: number, month: number): WorkHourLimits => {
  const weekDates = getWeekdayDates(getFirstWeekMonday(year, month));
  const { week, month: monthSummary } = getWorkHoursSummary({
    startDate: weekDates[0] ?? new Date(year, month - 1, 1),
    endDate: weekDates.at(-1) ?? new Date(year, month - 1, 1),
  });

  return {
    weeklyMinHours: week.minHours,
    weeklyMaxHours: week.maxHours,
    monthlyMinHours: monthSummary.minHours,
    monthlyMaxHours: monthSummary.maxHours,
  };
};

/**
 * 이번 달 시간표(조회·수정 요청) 데이터를 불러옵니다. 주차는 목요일이 속한 달로 세서 오늘이 속한 주의 달을 씁니다.
 * @param today 오늘
 * @returns 시간표 데이터
 * @example const [data] = useState(getThisMonthTimeTable);
 */
export const getThisMonthTimeTable = (today = new Date()): TimeTableData => {
  const { year, month } = getMonthWeekInfo(today);

  return {
    year,
    month,
    baseDate: today,
    limits: getWorkHourLimits(year, month),
    maxConcurrentWorkers: getMonthlyLimit({ year, month }).maxConcurrentWorkers,
    slots: createTimeTableSlots(year, month),
  };
};

/**
 * 다음 달 근로신청 시간표 데이터를 불러옵니다. 신청 기간(useApplyPeriod)의 달을 받아 씁니다.
 * @param period 신청 받는 달
 * @param period.year 연도
 * @param period.month 월 (1~12)
 * @returns 시간표 데이터
 * @example getApplyTimeTable(useApplyPeriod());
 */
export const getApplyTimeTable = ({
  year,
  month,
}: {
  year: number;
  month: number;
}): TimeTableData => ({
  year,
  month,
  // 주차 이동이 다음 달 안에서만 되도록 다음 달 1주차 월요일을 기준으로 삼는다
  baseDate: getFirstWeekMonday(year, month),
  limits: getWorkHourLimits(year, month),
  maxConcurrentWorkers: getMonthlyLimit({ year, month }).maxConcurrentWorkers,
  slots: createTimeTableSlots(year, month),
});
