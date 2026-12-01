import { toISO } from '@konkuk-icteam-fe/design-system/date';

import { getMe } from './me';
import {
  getMyWorkApplication,
  getWorkApplicationSettings,
  type WorkApplicationSettings,
} from './workApplications';
import { getWorkSchedules } from './workSchedules';
import { createSlotKey, createSlotKeys } from '@/shared/utils/slot';
import { addDays, DAYS_PER_WEEK, getFirstWeekMonday, getMonthWeekInfo } from '@/shared/utils/week';

// 근로학생 시간표 화면(조회·수정 요청·신청)이 한 번에 불러오는 데이터. 여러 API를 모아 시간표 칸에 맞는 모양으로 바꾼다

// 시간표 칸을 그릴 때 쓰는 근무 데이터 (내 칸·칸별 근무자·최대 인원)
export type TimeTableSource = {
  // 처음(서버 기준) 내 근무·신청 칸. key는 createSlotKey로 만든다
  mySlotKeys: Set<string>;
  // 칸마다 근무자 이름 (칸 key → 이름 목록). 칸에 보여 줄 인원은 이 목록의 길이다
  workersBySlot: Record<string, string[]>;
  // 한 칸에 함께 근무할 수 있는 최대 인원
  maxConcurrentWorkers: number;
};

// 화면에 들어올 때 한 번 불러오는 시간표 데이터. 페이지가 불러와 훅·계산 함수에 넘긴다
export type TimeTableData = {
  // 시간표의 달
  year: number;
  month: number;
  // 처음 보여 줄 주를 정하는 날짜. 주차 이동은 이 날짜가 속한 달 안에서만 된다
  baseDate: Date;
  // 그 달 근로 기준. 없으면 공휴일만 막는다
  settings: WorkApplicationSettings | null;
  source: TimeTableSource;
};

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
const createScheduleSource = ({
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
const createApplySource = ({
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
    settings: getWorkApplicationSettings({ year, month }).settings,
    source: createScheduleSource({ year, month }),
  };
};

/**
 * 다음 달 근로신청 시간표 데이터를 불러옵니다. 신청 기간(useApplyPeriod)의 달과 기준을 받아 씁니다.
 * @param period 신청 받는 달과 그 달 근로 기준
 * @param period.year 연도
 * @param period.month 월 (1~12)
 * @param period.settings 그 달 근로 기준
 * @returns 시간표 데이터
 * @example getApplyTimeTable(useApplyPeriod());
 */
export const getApplyTimeTable = ({
  year,
  month,
  settings,
}: {
  year: number;
  month: number;
  settings: WorkApplicationSettings | null;
}): TimeTableData => ({
  year,
  month,
  // 주차 이동이 다음 달 안에서만 되도록 다음 달 1주차 월요일을 기준으로 삼는다
  baseDate: getFirstWeekMonday(year, month),
  settings,
  source: createApplySource({
    year,
    month,
    maxConcurrentWorkers: settings?.maxConcurrentWorkers ?? 0,
  }),
});
