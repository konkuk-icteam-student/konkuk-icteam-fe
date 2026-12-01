import { toISO } from '@konkuk-icteam-fe/design-system/date';

import { getMe } from '@/app/(student)/_apis/me';
import { getMyWorkApplication } from '@/app/(student)/_apis/workApplications';
import { getWorkSchedules } from '@/app/(student)/_apis/workSchedules';
import { createSlotKey, createSlotKeys } from '@/shared/utils/slot';
import { addDays, DAYS_PER_WEEK, getFirstWeekMonday } from '@/shared/utils/week';

import type { TimeTableSource } from '../_types/timeTable';

// 한 달의 주차는 많아야 6주라, 1주차 월요일부터 6주를 보면 그 달 표를 모두 덮는다
const MAX_WEEKS_PER_MONTH = 6;

/**
 * 그 달 표를 덮는 6주 동안 팀 근무 칸과 칸별 근무자를 얻습니다. 신청 받는 달은 지금까지 들어온 신청이 담겨 온다.
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 칸 key와 근무자 목록, 동시 근무 최대 인원
 * @example getTeamSlots(2026, 11).slots[0].key; // '2026-10-26 09:00'
 */
const getTeamSlots = (year: number, month: number) => {
  const firstMonday = getFirstWeekMonday(year, month);
  const { maxConcurrentWorkers, days } = getWorkSchedules({
    startDate: firstMonday,
    endDate: addDays(firstMonday, MAX_WEEKS_PER_MONTH * DAYS_PER_WEEK - 1),
  });

  return {
    maxConcurrentWorkers,
    slots: days.flatMap(({ date, slots: daySlots }) =>
      daySlots.map(({ start, users }) => ({ key: createSlotKey(toISO(date), start), users })),
    ),
  };
};

/**
 * 칸별 근무자 이름을 모읍니다.
 * @param slots 칸 key와 근무자 목록
 * @returns 칸 key → 근무자 이름 목록
 * @example createWorkersBySlot(slots)['2026-11-02 09:00']; // ['홍길동']
 */
const createWorkersBySlot = (slots: ReturnType<typeof getTeamSlots>['slots']) =>
  Object.fromEntries(slots.map(({ key, users }) => [key, users.map(({ userName }) => userName)]));

/**
 * 이번 달 시간표(조회·수정 요청)에 쓸 근무 데이터를 만듭니다. 팀 근무 시간표에서 내 칸과 칸별 근무자를 고릅니다.
 * @param target 대상 달
 * @param target.year 연도
 * @param target.month 월 (1~12)
 * @returns 시간표 근무 데이터
 * @example createScheduleSource({ year: 2026, month: 10 });
 */
export const createScheduleSource = ({
  year,
  month,
}: {
  year: number;
  month: number;
}): TimeTableSource => {
  const { userId } = getMe();
  const { maxConcurrentWorkers, slots } = getTeamSlots(year, month);

  return {
    mySlotKeys: new Set(
      slots
        .filter(({ users }) => users.some((user) => user.userId === userId))
        .map(({ key }) => key),
    ),
    workersBySlot: createWorkersBySlot(slots),
    maxConcurrentWorkers,
  };
};

/**
 * 다음 달 근로신청에 쓸 근무 데이터를 만듭니다. 내가 이미 신청한 근무를 30분 칸으로 펼칩니다.
 * @param target 대상 달과 동시 근무 최대 인원
 * @param target.year 연도
 * @param target.month 월 (1~12)
 * @param target.maxConcurrentWorkers 그 달 근로신청 기준의 동시 근무 최대 인원
 * @returns 시간표 근무 데이터
 * @example createApplySource({ year: 2026, month: 11, maxConcurrentWorkers: 4 });
 */
export const createApplySource = ({
  year,
  month,
  maxConcurrentWorkers,
}: {
  year: number;
  month: number;
  maxConcurrentWorkers: number;
}): TimeTableSource => ({
  mySlotKeys: createSlotKeys(getMyWorkApplication({ year, month }).schedules),
  // 칸마다 지금까지 들어온 팀 신청 인원을 보여 준다
  workersBySlot: createWorkersBySlot(getTeamSlots(year, month).slots),
  maxConcurrentWorkers,
});
