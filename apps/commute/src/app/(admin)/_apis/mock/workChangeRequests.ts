import { toISO } from '@konkuk-icteam-fe/design-system/date';
import { WORK_CHANGE_REQUEST_STATUS } from '@/shared/constants/workChangeRequestStatus';
import { SLOT_MINUTES, SLOT_TIMES } from '@/shared/constants/slot';
import { checkHoliday, checkWeekend } from '@/shared/utils/calendar';
import { checkUnavailableSlot } from '@/shared/utils/slot';
import {
  convertMinutesToTime,
  convertTimeToMinutes,
  mergeContinuousSlots,
} from '@/shared/utils/time';
import { getMonthWeekInfo } from '@/shared/utils/week';
import { parseApiDateTime, type ApiJson, type TimeString } from '@/app/(student)/_apis/common';
import type { WorkChangeRequest } from '../workChangeRequests';
import { getUnavailableTimeRangesMock } from './workApplications';
import { applyWorkChangeMock, getBaseShiftStartTimesMock } from './workSchedules';

type ProcessedResult = Pick<WorkChangeRequest, 'statusCode' | 'rejectReason'>;

// 관리자가 승인·반려한 결과 (요청 id → 결과). 새로 고침하면 처음으로 돌아간다
const PROCESSED_RESULTS: Record<number, ProcessedResult> = {};

// 근로학생 화면에서 새로 보낸 요청. 새로 고침하면 처음으로 돌아간다
const ADDED_REQUESTS: ApiJson<WorkChangeRequest>[] = [];

type ChangeSchedule = ApiJson<WorkChangeRequest>['deleteSchedules'][number];

/**
 * 그 달에서 원래 날과 가장 가까운, 조건에 맞는 근무하는 날을 찾습니다. 뒤쪽 날을 먼저 보고, 없으면 앞쪽 날을 봅니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @param day 원래 날 (1~31)
 * @param checkMatch 날짜(YYYY-MM-DD)가 조건에 맞는지 확인하는 함수
 * @returns 근무하는 날 (YYYY-MM-DD). 없으면 undefined
 * @example findWorkdayKey(2026, 12, 25); // '2026-12-28' (성탄절 → 다음 주 월요일)
 */
const findWorkdayKey = (
  year: number,
  month: number,
  day: number,
  checkMatch: (dateKey: string) => boolean = () => true,
) => {
  const lastDay = new Date(year, month, 0).getDate();
  const startDay = Math.min(day, lastDay);
  const laterDays = Array.from({ length: lastDay - startDay + 1 }, (_, index) => startDay + index);
  const earlierDays = Array.from({ length: startDay - 1 }, (_, index) => startDay - 1 - index);

  return [...laterDays, ...earlierDays]
    .map((candidate) => new Date(year, month - 1, candidate))
    .filter((date) => !checkWeekend(date) && !checkHoliday(toISO(date)))
    .map(toISO)
    .find(checkMatch);
};

/**
 * 시작 시각에서 몇 칸 뒤의 시각을 구합니다.
 * @param start 시작 시각 (HH:mm)
 * @param slotCount 30분 칸 수
 * @returns 끝 시각 (HH:mm)
 * @example addSlots('13:00', 4); // '15:00'
 */
const addSlots = (start: string, slotCount: number) =>
  convertMinutesToTime(convertTimeToMinutes(start) + slotCount * SLOT_MINUTES);

/**
 * 그 사람이 그날 실제로 하는 근무 중 앞쪽 구간에서 뺄 근무를 만듭니다. 원래 날에 근무가 없으면 가까운 근무 날을 씁니다.
 * @param userId 근로학생 id
 * @param year 연도
 * @param month 월 (1~12)
 * @param day 원래 날 (1~31)
 * @param slotCount 뺄 30분 칸 수 (근무 구간보다 길면 구간 끝까지)
 * @returns 뺄 근무. 그 달 근무가 없으면 null
 * @example createDeleteSchedule(1, 2026, 12, 27, 4); // { date: '2026-12-28', start: '13:00', end: '15:00' }
 */
const createDeleteSchedule = (
  userId: number,
  year: number,
  month: number,
  day: number,
  slotCount: number,
): ChangeSchedule | null => {
  const date = findWorkdayKey(
    year,
    month,
    day,
    (dateKey) => getBaseShiftStartTimesMock(userId, dateKey).length > 0,
  );
  if (!date) return null;

  const [firstRange] = mergeContinuousSlots(
    getBaseShiftStartTimesMock(userId, date).map((start) => ({ start, end: addSlots(start, 1) })),
  );
  if (!firstRange) return null;

  const end = addSlots(firstRange.start, slotCount);

  return {
    date,
    start: firstRange.start as TimeString,
    end: (end < firstRange.end ? end : firstRange.end) as TimeString,
  };
};

/**
 * 그 사람이 그날 근무하지 않고 근무 불가 시간대도 아닌, 이어진 빈 시간의 시작 시각을 찾습니다.
 * @param userId 근로학생 id
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @param slotCount 필요한 30분 칸 수
 * @returns 시작 시각 (HH:mm). 없으면 undefined
 * @example findFreeStart(5, '2026-12-24', 6); // '09:00'
 */
const findFreeStart = (userId: number, dateKey: string, slotCount: number) => {
  const busyStarts = getBaseShiftStartTimesMock(userId, dateKey);
  const unavailableTimeRanges = getUnavailableTimeRangesMock(
    Number(dateKey.slice(0, 4)),
    Number(dateKey.slice(5, 7)),
  );
  const checkFree = (start: string) =>
    !busyStarts.includes(start) && !checkUnavailableSlot(start, unavailableTimeRanges);

  return SLOT_TIMES.find((_, index) => {
    const range = SLOT_TIMES.slice(index, index + slotCount);

    return range.length === slotCount && range.every(({ start }) => checkFree(start));
  })?.start;
};

/**
 * 그 사람이 근무하지 않는 시간에 더할 근무를 만듭니다. 원래 날에 빈 시간이 없으면 가까운 날을 씁니다.
 * @param userId 근로학생 id
 * @param year 연도
 * @param month 월 (1~12)
 * @param day 원래 날 (1~31)
 * @param slotCount 더할 30분 칸 수
 * @returns 더할 근무. 빈 시간이 없으면 null
 * @example createAddSchedule(5, 2026, 12, 24, 6); // { date: '2026-12-24', start: '09:00', end: '12:00' }
 */
const createAddSchedule = (
  userId: number,
  year: number,
  month: number,
  day: number,
  slotCount: number,
): ChangeSchedule | null => {
  const date = findWorkdayKey(
    year,
    month,
    day,
    (dateKey) => findFreeStart(userId, dateKey, slotCount) !== undefined,
  );
  const start = date && findFreeStart(userId, date, slotCount);
  if (!date || !start) return null;

  return { date, start: start as TimeString, end: addSlots(start, slotCount) as TimeString };
};

const checkScheduleFound = (schedule: ChangeSchedule | null): schedule is ChangeSchedule =>
  schedule !== null;

/**
 * 한 달치 근무 변경 요청 목업을 만듭니다. 날짜는 그 달 안의 근무하는 날(평일, 공휴일 아님)만 쓰고,
 * 뺄 근무는 그 사람이 실제로 하는 근무에서, 더할 근무는 근무하지 않는 시간에서 고릅니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 근무 변경 요청 목록 (최근 요청이 앞). 그 달 근무가 없어 만들 수 없는 요청은 뺍니다
 * @example createBaseRequestsMock(2026, 10).length; // 6
 */
const createBaseRequestsMock = (year: number, month: number): ApiJson<WorkChangeRequest>[] => {
  const createDate = (day: number) =>
    findWorkdayKey(year, month, day) ?? toISO(new Date(year, month - 1, day));
  const createId = (order: number) => year * 10000 + month * 100 + order;
  const deleteAt = (userId: number, day: number, slotCount: number) =>
    createDeleteSchedule(userId, year, month, day, slotCount);
  const addAt = (userId: number, day: number, slotCount: number) =>
    createAddSchedule(userId, year, month, day, slotCount);

  // 같은 날 근무를 옮기는 요청은 뺄 근무를 고른 날에 더할 근무도 찾는다
  const movedSchedule = deleteAt(7, 6, 4);
  const movedDay = movedSchedule ? Number(movedSchedule.date.slice(8)) : 6;

  // 이틀 근무를 빼는 요청은 첫날 다음 날부터 둘째 날을 찾는다
  const examSchedule = deleteAt(6, 25, 4);
  const examDay = examSchedule ? Number(examSchedule.date.slice(8)) : 25;

  const requests: (Omit<ApiJson<WorkChangeRequest>, 'deleteSchedules' | 'addSchedules'> & {
    deleteSchedules: (ChangeSchedule | null)[];
    addSchedules: (ChangeSchedule | null)[];
  })[] = [
    {
      requestId: createId(6),
      userId: 1,
      userName: '홍길동',
      statusCode: WORK_CHANGE_REQUEST_STATUS.PENDING,
      requestedAt: `${createDate(22)}T10:12:00`,
      reason: '전공 수업 보강이 잡혀서 근무 시간을 다른 날로 옮기고 싶습니다.',
      rejectReason: null,
      deleteSchedules: [deleteAt(1, 27, 6)],
      addSchedules: [addAt(1, 28, 6), addAt(1, 23, 2)],
    },
    {
      requestId: createId(5),
      userId: 5,
      userName: '최유나',
      statusCode: WORK_CHANGE_REQUEST_STATUS.PENDING,
      requestedAt: `${createDate(21)}T15:40:00`,
      reason: '이번 주 근무 시간이 부족해서 추가 근무를 신청합니다.',
      rejectReason: null,
      deleteSchedules: [],
      addSchedules: [addAt(5, 24, 6)],
    },
    {
      requestId: createId(4),
      userId: 6,
      userName: '정하준',
      statusCode: WORK_CHANGE_REQUEST_STATUS.PENDING,
      requestedAt: `${createDate(20)}T09:05:00`,
      reason: '시험 기간이라 이틀 근무를 빼고 싶습니다.',
      rejectReason: null,
      deleteSchedules: [examSchedule, deleteAt(6, examDay + 1, 6)],
      addSchedules: [],
    },
    {
      requestId: createId(3),
      userId: 2,
      userName: '김민지',
      statusCode: WORK_CHANGE_REQUEST_STATUS.APPROVED,
      requestedAt: `${createDate(14)}T11:20:00`,
      reason: '병원 진료가 있어 근무 시간을 바꾸고 싶습니다.',
      rejectReason: null,
      deleteSchedules: [deleteAt(2, 16, 4)],
      addSchedules: [addAt(2, 17, 4)],
    },
    {
      requestId: createId(2),
      userId: 3,
      userName: '이서준',
      statusCode: WORK_CHANGE_REQUEST_STATUS.REJECTED,
      requestedAt: `${createDate(10)}T17:45:00`,
      reason: '동아리 행사 준비로 그날 근무를 빼고 싶습니다.',
      rejectReason: '해당 시간에 근무 인원이 부족해 바꾸기 어렵습니다.',
      deleteSchedules: [deleteAt(3, 13, 8)],
      addSchedules: [],
    },
    {
      requestId: createId(1),
      userId: 7,
      userName: '강서연',
      statusCode: WORK_CHANGE_REQUEST_STATUS.APPROVED,
      requestedAt: `${createDate(3)}T08:55:00`,
      reason: '처음 배정된 시간이 수업과 겹칩니다.',
      rejectReason: null,
      deleteSchedules: [movedSchedule],
      addSchedules: [addAt(7, movedDay, 4)],
    },
  ];

  // 그 달 근무가 없어 뺄·더할 근무를 못 찾은 요청은 목업에서 뺀다
  return requests.flatMap(({ deleteSchedules, addSchedules, ...request }) =>
    [...deleteSchedules, ...addSchedules].every(checkScheduleFound)
      ? [
          {
            ...request,
            deleteSchedules: deleteSchedules.filter(checkScheduleFound),
            addSchedules: addSchedules.filter(checkScheduleFound),
          },
        ]
      : [],
  );
};

/**
 * 요청이 어느 달 요청으로 세지는지 구합니다. 시간표처럼 요청한 날이 속한 주의 목요일이 있는 달로 셉니다.
 * @param requestedAt 요청 시각 (YYYY-MM-DDTHH:mm:ss)
 * @returns year, month(1~12)
 * @example getRequestMonth('2026-11-30T10:00:00'); // { year: 2026, month: 12 }
 */
const getRequestMonth = (requestedAt: string) => {
  const { year, month } = getMonthWeekInfo(parseApiDateTime(requestedAt));

  return { year, month };
};

export const getWorkChangeRequestsMock = (year: number, month: number) => {
  const addedRequests = ADDED_REQUESTS.filter(({ requestedAt }) => {
    const requestMonth = getRequestMonth(requestedAt);

    return requestMonth.year === year && requestMonth.month === month;
  }).reverse();

  return [...addedRequests, ...createBaseRequestsMock(year, month)].map((request) => ({
    ...request,
    ...PROCESSED_RESULTS[request.requestId],
  }));
};

/**
 * 근로학생이 보낸 근무 변경 요청을 승인 대기로 넣습니다. 요청 id는 년·월 뒤에 기본 목업 다음 순번을 붙입니다.
 * @param request 요청 id·상태를 뺀 요청 JSON
 * @returns 넣은 요청 JSON
 * @example addWorkChangeRequestMock({ userId: 1, userName: '홍길동', requestedAt: '2026-10-27T10:00:00', reason: '...', deleteSchedules: [], addSchedules: [] });
 */
export const addWorkChangeRequestMock = (
  request: Omit<ApiJson<WorkChangeRequest>, 'requestId' | 'statusCode' | 'rejectReason'>,
) => {
  const { year, month } = getRequestMonth(request.requestedAt);
  const order = getWorkChangeRequestsMock(year, month).length + 1;
  const added: ApiJson<WorkChangeRequest> = {
    ...request,
    requestId: year * 10000 + month * 100 + order,
    statusCode: WORK_CHANGE_REQUEST_STATUS.PENDING,
    rejectReason: null,
  };
  ADDED_REQUESTS.push(added);

  return added;
};

export const updateWorkChangeRequestMock = (requestId: number, result: ProcessedResult) => {
  PROCESSED_RESULTS[requestId] = result;

  // 요청 id는 년·월·순번으로 만들어서 거꾸로 달을 알 수 있다
  const year = Math.floor(requestId / 10000);
  const month = Math.floor(requestId / 100) % 100;
  const request = getWorkChangeRequestsMock(year, month).find(
    (item) => item.requestId === requestId,
  );
  if (!request) throw new Error(`근무 변경 요청(${requestId})을 찾을 수 없습니다.`);

  // 승인하면 서버처럼 시간표에 바로 반영한다
  if (result.statusCode === 'CS02') applyWorkChangeMock(request.userId, request);

  return request;
};
