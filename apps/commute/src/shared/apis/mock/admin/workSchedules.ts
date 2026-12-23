import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import type { ApiJson, TimeString } from '../../common';
import { SLOT_MINUTES, SLOT_TIMES } from '@/shared/constants/slot';
import { MIN_WORK_HOURS_PER_SHIFT } from '@/shared/constants/workHours';
import { checkWeekend, getMonthDates } from '@/shared/utils/calendar';
import { checkUnavailableSlot } from '@/shared/utils/slot';
import { addDays } from '@/shared/utils/week';
import {
  convertMinutesToTime,
  convertTimeToMinutes,
  mergeContinuousSlots,
  type TimeRange,
} from '@/shared/utils/time';
import type { MonthlyWorkRecord } from '../../admin/workers';
import type {
  CreateWorkScheduleResponse,
  DayOfWeek,
  DeleteWorkScheduleResponse,
  GetMemberWeekScheduleResponse,
  GetWeeklyTimetableResponse,
  WorkScheduleSlot,
} from '../../admin/workSchedules';
import {
  getMonthlyUserIdsMock,
  getUnavailableTimeRangesMock,
  getWorkApplicationMock,
} from './workApplications';
import { WORKERS_MOCK } from './workers';

// 근무 시간표·근무 기록 목업. 날짜와 사람만으로 값이 정해져서 화면마다 숫자가 어긋나지 않는다

// 이어진 근무 한 구간의 최소 칸 수 (1시간 = 30분 칸 2개)
const MIN_SLOTS_PER_SHIFT = (MIN_WORK_HOURS_PER_SHIFT * 60) / SLOT_MINUTES;

const MONTHLY_LIMIT_MINUTES = 60 * 60;
const DEFAULT_MAX_CONCURRENT_WORKERS = 4;

// 하루 근무 길이는 근무 불가 시간대를 포함해 6~8칸 (3시간 ~ 4시간, 30분 단위)
const MIN_DAILY_SLOT_COUNT = 6;
const DAILY_SLOT_COUNT_VARIANTS = 3;

// 관리자가 넣은 배치와 뺀 배치. 새로 고침하면 처음으로 돌아간다
type AddedSchedule = {
  scheduleId: number;
  userId: number;
  userName: string;
  date: string;
  start: TimeString;
  end: TimeString;
};

const ADDED_SCHEDULES: AddedSchedule[] = [];
const DELETED_SCHEDULE_IDS = new Set<number>();

/**
 * 여러 숫자로 늘 같은 값을 내는 간단한 해시를 만듭니다. 목업 값을 날짜·사람마다 고정하는 데 씁니다.
 * @param values 섞을 숫자들
 * @returns 0 이상 9973 미만의 정수
 * @example createSeed(1, 3); // 늘 같은 값
 */
const createSeed = (...values: number[]) =>
  values.reduce((seed, value) => (seed * 31 + value) % 9973, 7);

/**
 * 시작 칸부터 몇 칸 동안의 근무 칸 시작 시각을 만듭니다. 근무 불가 시간대 칸은 뺍니다.
 * @param startIndex 하루 칸(SLOT_TIMES) 중 시작 칸의 순서
 * @param slotCount 근무 불가 칸을 포함한 칸 수
 * @param unavailableTimeRanges 그 달 근무 불가 시간대
 * @returns 근무 칸 시작 시각 목록 (HH:mm)
 * @example createShiftStartTimes(4, 6, [{ start: '11:30', end: '13:00' }]); // ['11:00', '13:00', '13:30', '14:00']
 */
const createShiftStartTimes = (
  startIndex: number,
  slotCount: number,
  unavailableTimeRanges: readonly TimeRange[],
) =>
  SLOT_TIMES.slice(startIndex, startIndex + slotCount)
    .map(({ start }) => start)
    .filter((start) => !checkUnavailableSlot(start, unavailableTimeRanges));

/**
 * 근무 불가 시간대로 끊긴 근무 구간이 모두 최소 근무 시간 이상인지 확인합니다. 30분만 근무하는 구간은 안 됩니다.
 * @param startTimes 하루 근무 칸 시작 시각 목록 (HH:mm, 시간순)
 * @returns 근무가 있고 이어진 구간마다 최소 칸 수 이상이면 true
 * @example checkShiftLongEnough(['11:00', '13:00', '13:30']); // false (11:00~11:30만 근무)
 */
const checkShiftLongEnough = (startTimes: string[]) =>
  startTimes.length > 0 &&
  mergeContinuousSlots(
    startTimes.map((start) => ({
      start,
      end: convertMinutesToTime(convertTimeToMinutes(start) + SLOT_MINUTES),
    })),
  ).every(
    ({ start, end }) =>
      (convertTimeToMinutes(end) - convertTimeToMinutes(start)) / SLOT_MINUTES >=
      MIN_SLOTS_PER_SHIFT,
  );

/**
 * 한 사람의 그날 근무 칸을 얻습니다. 주말과 그 달 근무 불가 날짜는 쉬고, 평일에도 사람마다 쉬는 요일이 하루씩 있습니다.
 * 근무는 30분 단위로 시작하고 끝나며, 그 달 근무 불가 시간대 칸에는 넣지 않습니다. 끊긴 구간도 최소 근무 시간 이상입니다.
 * @param userId 근로학생 id
 * @param date 날짜
 * @returns 근무 칸 시작 시각 목록 (HH:mm). 쉬는 날이면 빈 배열
 * @example getDailyShiftStartTimes(1, new Date(2026, 9, 23)); // ['14:00', '14:30', ..., '16:30']
 */
const getDailyShiftStartTimes = (userId: number, date: Date) => {
  const unavailableDates =
    getWorkApplicationMock(date.getFullYear(), date.getMonth() + 1)?.settings.unavailableDates ??
    [];
  if (checkWeekend(date) || unavailableDates.includes(toISO(date))) return [];

  const seed = createSeed(userId - 1, date.getDay());
  if (seed % 5 === 0) return [];

  const slotCount = MIN_DAILY_SLOT_COUNT + (seed % DAILY_SLOT_COUNT_VARIANTS);
  const shiftCandidates = Array.from(
    { length: SLOT_TIMES.length - slotCount + 1 },
    (_, startIndex) =>
      createShiftStartTimes(
        startIndex,
        slotCount,
        getUnavailableTimeRangesMock(date.getFullYear(), date.getMonth() + 1),
      ),
  ).filter(checkShiftLongEnough);

  return shiftCandidates[seed % shiftCandidates.length] ?? [];
};

/**
 * 처음 짜인 그 사람의 그날 근무 칸을 얻습니다. 관리자가 넣고 뺀 칸은 반영하지 않아서 늘 같은 값입니다.
 * @param userId 근로학생 id
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @returns 근무 칸 시작 시각 목록 (HH:mm). 쉬는 날이거나 그 달 근무자가 아니면 빈 배열
 * @example getBaseShiftStartTimesMock(1, '2026-12-28'); // ['13:00', '13:30', ...]
 */
export const getBaseShiftStartTimesMock = (userId: number, dateKey: string) => {
  const date = parseISO(dateKey);
  const roster = getMonthlyUserIdsMock(date.getFullYear(), date.getMonth() + 1);

  return roster.includes(userId) ? getDailyShiftStartTimes(userId, date) : [];
};

/**
 * 배치 한 건의 id를 만듭니다. 날짜·시작 시·사람이 같으면 늘 같은 값입니다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @param start 칸 시작 시각 (HH:mm)
 * @param userId 근로학생 id
 * @returns 배치 id
 * @example createScheduleId('2026-10-22', '09:30', 1); // 202610220930001
 */
const createScheduleId = (dateKey: string, start: string, userId: number) =>
  Number(
    `${dateKey.replaceAll('-', '')}${start.replace(':', '')}${String(userId).padStart(3, '0')}`,
  );

/**
 * 하루치 근무 칸 목업을 만듭니다. 9시부터 18시까지 30분 단위로, 그 시간에 근무하는 그 달 근로학생을 담습니다.
 * 그 달 근무 불가 시간대 칸에는 근무자를 넣지 않습니다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @returns 30분 단위 근무 칸 목록 (근무자가 없는 칸도 포함)
 * @example getDaySlotsMock('2026-10-23')[0]; // { start: '09:00', end: '09:30', users: [...] }
 */
export const getDaySlotsMock = (dateKey: string): WorkScheduleSlot[] => {
  const date = parseISO(dateKey);
  const roster = getMonthlyUserIdsMock(date.getFullYear(), date.getMonth() + 1);
  const shifts = WORKERS_MOCK.filter(({ userId }) => roster.includes(userId)).map(
    ({ userId, name }) => ({
      userId,
      userName: name,
      startTimes: getDailyShiftStartTimes(userId, date),
    }),
  );

  return SLOT_TIMES.map(({ start, end }) => {
    const baseUsers = shifts
      .filter(({ startTimes }) => startTimes.includes(start))
      .map(({ userId, userName }) => ({
        scheduleId: createScheduleId(dateKey, start, userId),
        userId,
        userName,
      }));
    const addedUsers = ADDED_SCHEDULES.filter(
      (schedule) => schedule.date === dateKey && schedule.start === start,
    ).map(({ scheduleId, userId, userName }) => ({ scheduleId, userId, userName }));

    return {
      start,
      end,
      users: [...baseUsers, ...addedUsers].filter(
        ({ scheduleId }) => !DELETED_SCHEDULE_IDS.has(scheduleId),
      ),
    };
  });
};

/**
 * 그 달 근무 시간표에 든 근로장학생별 근무 시간을 셉니다. 관리자가 넣고 뺀 칸도 반영됩니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 근로장학생 id → 근무 시간 (분)
 * @example getMonthlyScheduledMinutesMock(2026, 12)[1]; // 2400
 */
export const getMonthlyScheduledMinutesMock = (year: number, month: number) =>
  getMonthDates(new Date(year, month - 1, 1))
    .flatMap((dateKey) => getDaySlotsMock(dateKey))
    .flatMap(({ users }) => users)
    .reduce<Record<number, number>>(
      (minutes, { userId }) => ({ ...minutes, [userId]: (minutes[userId] ?? 0) + SLOT_MINUTES }),
      {},
    );

export const getMaxConcurrentWorkersMock = (year: number, month: number) =>
  getWorkApplicationMock(year, month)?.settings.maxConcurrentWorkers ??
  DEFAULT_MAX_CONCURRENT_WORKERS;

export const createWorkScheduleMock = ({
  userId,
  date,
  start,
  end,
}: Pick<AddedSchedule, 'userId' | 'date' | 'start' | 'end'>) => {
  const { year, month } = { year: Number(date.slice(0, 4)), month: Number(date.slice(5, 7)) };
  if (checkUnavailableSlot(start, getUnavailableTimeRangesMock(year, month))) {
    throw new Error('근무 불가 시간대 칸에는 근무를 넣을 수 없습니다.');
  }

  const userName = WORKERS_MOCK.find((worker) => worker.userId === userId)?.name ?? '';
  const scheduleId = createScheduleId(date, start, userId);
  const schedule = { scheduleId, userId, userName, date, start, end };

  DELETED_SCHEDULE_IDS.delete(scheduleId);
  ADDED_SCHEDULES.push(schedule);

  return schedule;
};

export const deleteWorkScheduleMock = (scheduleId: number) => {
  DELETED_SCHEDULE_IDS.add(scheduleId);
};

/**
 * 승인한 근무 변경을 시간표에 반영합니다. 뺄 근무는 그 사람 칸에서 빼고, 더할 근무는 근무 불가 칸을 빼고 넣습니다.
 * @param userId 근로학생 id
 * @param changes 뺄 근무·더할 근무 (JSON 모양)
 * @param changes.deleteSchedules 뺄 근무 구간
 * @param changes.addSchedules 더할 근무 구간
 * @example applyWorkChangeMock(6, { deleteSchedules: [{ date: '2026-11-25', start: '11:00', end: '12:00' }], addSchedules: [] });
 */
export const applyWorkChangeMock = (
  userId: number,
  {
    deleteSchedules,
    addSchedules,
  }: {
    deleteSchedules: { date: string; start: string; end: string }[];
    addSchedules: { date: string; start: string; end: string }[];
  },
) => {
  deleteSchedules.forEach(({ date, start, end }) => {
    getDaySlotsMock(date)
      .filter((slot) => slot.start >= start && slot.start < end)
      .flatMap(({ users }) => users.filter((user) => user.userId === userId))
      .forEach(({ scheduleId }) => deleteWorkScheduleMock(scheduleId));
  });

  addSchedules.forEach(({ date, start, end }) => {
    const unavailableTimeRanges = getUnavailableTimeRangesMock(
      Number(date.slice(0, 4)),
      Number(date.slice(5, 7)),
    );
    getDaySlotsMock(date)
      .filter(
        (slot) =>
          slot.start >= start &&
          slot.start < end &&
          !checkUnavailableSlot(slot.start, unavailableTimeRanges) &&
          !slot.users.some((user) => user.userId === userId),
      )
      .forEach((slot) =>
        createWorkScheduleMock({ userId, date, start: slot.start, end: slot.end }),
      );
  });
};

/**
 * 한 사람의 한 달 근무 기록 목업을 얻습니다.
 * @param userId 근로학생 id
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 누적 시간(분)과 한도, 지각·근무 변경 횟수
 * @example getMonthlyRecordMock(1, 2026, 10).monthlyLimitMinutes; // 3600
 */
export const getMonthlyRecordMock = (
  userId: number,
  year: number,
  month: number,
): MonthlyWorkRecord => {
  const seed = createSeed(userId - 1, month - 1, year);
  const lateCount = seed % 3;
  const totalChangeRequestCount = seed % 4;

  return {
    monthlyWorkedMinutes: Math.min(((seed % 40) + 12) * 60 + 30, MONTHLY_LIMIT_MINUTES),
    monthlyLimitMinutes: MONTHLY_LIMIT_MINUTES,
    lateCount,
    lateMinutes: lateCount * (5 + (seed % 10)),
    totalChangeRequestCount,
    approvedChangeRequestCount: Math.floor(totalChangeRequestCount / 2),
  };
};

/**
 * 한 사람의 그 달 근무를 이어진 구간으로 모읍니다. 근로학생의 "내 신청"을 근무표에서 읽을 때 씁니다.
 * @param userId 근로학생 id
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 날짜·시간순 근무 구간 (JSON 모양)
 * @example getUserMonthRangesMock(1, 2026, 12)[0]; // { date: '2026-12-01', start: '09:00', end: '11:00' }
 */
export const getUserMonthRangesMock = (userId: number, year: number, month: number) =>
  getMonthDates(new Date(year, month - 1, 1)).flatMap((date) =>
    mergeContinuousSlots(
      getDaySlotsMock(date)
        .filter(({ users }) => users.some((user) => user.userId === userId))
        .map(({ start, end }) => ({ start, end })),
    ).map((range) => ({ date, ...range })),
  );

/**
 * 한 사람의 그 달 근무를 통째로 바꿉니다. 근로학생이 근로 신청을 저장하면 신청이 곧 그 달 근무표가 됩니다.
 * @param userId 근로학생 id
 * @param year 연도
 * @param month 월 (1~12)
 * @param ranges 새 근무 구간 (JSON 모양). 근무 불가 시간대 칸은 넣지 않는다
 * @example replaceUserMonthSchedulesMock(1, 2026, 12, [{ date: '2026-12-01', start: '09:00', end: '11:00' }]);
 */
export const replaceUserMonthSchedulesMock = (
  userId: number,
  year: number,
  month: number,
  ranges: { date: string; start: string; end: string }[],
) => {
  getMonthDates(new Date(year, month - 1, 1))
    .flatMap((date) => getDaySlotsMock(date).flatMap(({ users }) => users))
    .filter((user) => user.userId === userId)
    .forEach(({ scheduleId }) => deleteWorkScheduleMock(scheduleId));

  applyWorkChangeMock(userId, { deleteSchedules: [], addSchedules: ranges });
};

const DAYS_OF_WEEK: DayOfWeek[] = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
const WEEKDAY_COUNT = DAYS_OF_WEEK.length;

/**
 * 시작 날짜부터 끝 날짜까지 평일 날짜와 요일을 얻습니다.
 * @param startDate 시작 날짜 (YYYY-MM-DD)
 * @param endDate 끝 날짜 (YYYY-MM-DD)
 * @returns 평일 날짜·요일 목록
 * @example getWeekdays('2026-11-30', '2026-12-04')[0]; // { date: '2026-11-30', dayOfWeek: 'MON' }
 */
const getWeekdays = (startDate: string, endDate: string) => {
  const weekdays: { date: string; dayOfWeek: DayOfWeek }[] = [];
  for (const date = parseISO(startDate); toISO(date) <= endDate; date.setDate(date.getDate() + 1)) {
    const dayOfWeek = DAYS_OF_WEEK[date.getDay() - 1];
    if (dayOfWeek) weekdays.push({ date: toISO(date), dayOfWeek });
  }

  return weekdays;
};

const getYearMonth = (dateKey: string) => ({
  year: Number(dateKey.slice(0, 4)),
  month: Number(dateKey.slice(5, 7)),
});

/**
 * 칸에 배치를 넣고 뺀 뒤 그 칸 인원과 그 달 최대 인원을 얻습니다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @param start 칸 시작 시각 (HH:mm)
 * @returns 지금 인원과 최대 인원
 * @example getSlotCount('2026-12-04', '09:00'); // { currentCount: 3, maxConcurrentWorkers: 4 }
 */
const getSlotCount = (dateKey: string, start: string) => {
  const { year, month } = getYearMonth(dateKey);

  return {
    currentCount: getDaySlotsMock(dateKey).find((slot) => slot.start === start)?.users.length ?? 0,
    maxConcurrentWorkers: getMaxConcurrentWorkersMock(year, month),
  };
};

/**
 * POST /api/v1/admin/work-schedules 목업. 같은 사람을 같은 칸에 두 번 넣을 수 없습니다.
 * @param body 요청 JSON
 * @returns 넣은 배치와 그 칸 인원 JSON
 * @example assignWorkScheduleMock({ memberId: 1, date: '2026-12-04', startTime: '09:00', endTime: '09:30' });
 */
export const assignWorkScheduleMock = ({
  memberId,
  date,
  startTime,
  endTime,
}: {
  memberId: number;
  date: string;
  startTime: string;
  endTime: string;
}): ApiJson<CreateWorkScheduleResponse> => {
  const isAssigned = getDaySlotsMock(date).some(
    ({ start, users }) => start === startTime && users.some(({ userId }) => userId === memberId),
  );
  if (isAssigned) throw new Error('이미 그 시간에 배치된 근로학생입니다.');

  const { scheduleId, userName } = createWorkScheduleMock({
    userId: memberId,
    date,
    start: startTime,
    end: endTime,
  });

  return {
    scheduleId,
    memberId,
    name: userName,
    date,
    startTime,
    endTime,
    ...getSlotCount(date, startTime),
  };
};

/**
 * DELETE /api/v1/admin/work-schedules/{scheduleId} 목업. 배치 id 앞 12자리가 날짜·시작 시각입니다 (createScheduleId).
 * @param scheduleId 배치 id
 * @returns 뺀 배치와 그 칸 인원 JSON
 * @example unassignWorkScheduleMock(202612040900001).currentCount; // 2
 */
export const unassignWorkScheduleMock = (
  scheduleId: number,
): ApiJson<DeleteWorkScheduleResponse> => {
  const id = String(scheduleId);
  const date = `${id.slice(0, 4)}-${id.slice(4, 6)}-${id.slice(6, 8)}`;
  const startTime = `${id.slice(8, 10)}:${id.slice(10, 12)}`;
  deleteWorkScheduleMock(scheduleId);

  return {
    scheduleId,
    date,
    startTime,
    endTime: convertMinutesToTime(convertTimeToMinutes(startTime) + SLOT_MINUTES),
    ...getSlotCount(date, startTime),
  };
};

/**
 * GET /api/v1/admin/work-schedules/timetable?startDate= 목업. 그 달 근무 불가 날짜·시간대 칸은 막힘으로 둡니다.
 * @param startDate 주의 월요일 (YYYY-MM-DD)
 * @returns 주간 시간표 JSON
 * @example getWeeklyTimetableMock('2026-11-30').days[0]?.slots[0]?.currentCount; // 2
 */
export const getWeeklyTimetableMock = (startDate: string): ApiJson<GetWeeklyTimetableResponse> => {
  const endDate = toISO(addDays(parseISO(startDate), WEEKDAY_COUNT - 1));
  const { year, month } = getYearMonth(startDate);

  return {
    weekStartDate: startDate,
    weekEndDate: endDate,
    maxConcurrentWorkers: getMaxConcurrentWorkersMock(year, month),
    operatingStartTime: SLOT_TIMES[0]?.start ?? '09:00',
    operatingEndTime: SLOT_TIMES.at(-1)?.end ?? '18:00',
    slotMinutes: SLOT_MINUTES,
    days: getWeekdays(startDate, endDate).map(({ date, dayOfWeek }) => {
      const settings = getWorkApplicationMock(
        getYearMonth(date).year,
        getYearMonth(date).month,
      )?.settings;
      const isUnavailableDate = settings?.unavailableDates.includes(date) ?? false;

      return {
        date,
        dayOfWeek,
        slots: getDaySlotsMock(date).map(({ start, end, users }) => ({
          startTime: start,
          endTime: end,
          isUnavailable:
            isUnavailableDate || checkUnavailableSlot(start, settings?.unavailableTimeRanges ?? []),
          currentCount: users.length,
          members: users.map(({ userId, userName }) => ({ memberId: userId, name: userName })),
        })),
      };
    }),
  };
};

/**
 * GET /api/v1/admin/work-schedules/quick-search?memberId=&startDate=&endDate= 목업
 * @param memberId 근로학생 id
 * @param startDate 시작 날짜 (YYYY-MM-DD)
 * @param endDate 끝 날짜 (YYYY-MM-DD)
 * @returns 이어진 칸을 묶은 근무 구간 JSON. 근무가 없는 날은 빠진다
 * @example getMemberWeekScheduleMock(1, '2026-11-30', '2026-12-04').days[0]?.slots; // [{ start: '09:30', end: '11:30' }]
 */
export const getMemberWeekScheduleMock = (
  memberId: number,
  startDate: string,
  endDate: string,
): ApiJson<GetMemberWeekScheduleResponse> => ({
  memberId,
  name: WORKERS_MOCK.find(({ userId }) => userId === memberId)?.name ?? '',
  days: getWeekdays(startDate, endDate)
    .map(({ date, dayOfWeek }) => ({
      date,
      dayOfWeek,
      slots: mergeContinuousSlots(
        getDaySlotsMock(date).filter(({ users }) =>
          users.some(({ userId }) => userId === memberId),
        ),
      ).map(({ start, end }) => ({ start, end })),
    }))
    .filter(({ slots }) => slots.length > 0),
});
