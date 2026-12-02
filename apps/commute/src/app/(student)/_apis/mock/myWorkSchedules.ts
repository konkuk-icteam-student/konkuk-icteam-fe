import { formatNumber, parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import {
  getWorkApplicationMock,
  recordSubmissionMock,
} from '@/app/(admin)/_apis/mock/workApplications';
import { applyWorkChangeMock } from '@/app/(admin)/_apis/mock/workSchedules';
import { WORK_CHANGE_REQUEST_STATUS } from '@/shared/constants/workChangeRequestStatus';
import { checkUnavailableSlot } from '@/shared/utils/slot';
import { convertMinutesToTime, convertTimeToMinutes } from '@/shared/utils/time';
import { addDays, getMonthWeekInfo } from '@/shared/utils/week';
import { toApiTime, type ApiJson } from '../common';
import type {
  ApplyWorkSchedulesRequest,
  ApplyWorkSchedulesResponse,
  EditWorkSchedulesRequest,
  EditWorkSchedulesResponse,
  GetApplyPeriodResponse,
  GetWorkHoursSummaryResponse,
  GetWorkScheduleTableResponse,
  WorkScheduleTableSlot,
  WorkSlotStatus,
} from '../workSchedules';
import { getMyNameMock, MY_USER_ID } from './me';
import { addWorkChangeRequestMock, getWorkChangeRequestsMock } from './workChangeRequests';
import { getTeamDaySlotsMock, getTeamMaxConcurrentWorkersMock } from './workSchedules';

// 새 출근부 API(/api/v1/work-schedules)의 근로학생 시간표 목업. 관리자 근무표 목업을 서버 응답 모양으로 바꾼다

const SLOT_HOURS = 0.5;
const DAY_MS = 24 * 60 * 60 * 1000;

const getDateKeysBetween = (startDate: string, endDate: string) => {
  const dayCount = Math.round(
    (parseISO(endDate).getTime() - parseISO(startDate).getTime()) / DAY_MS,
  );

  return Array.from({ length: Math.max(dayCount + 1, 0) }, (_, index) =>
    toISO(addDays(parseISO(startDate), index)),
  );
};

const getMonthSettings = (dateKey: string) =>
  getWorkApplicationMock(Number(dateKey.slice(0, 4)), Number(dateKey.slice(5, 7)))?.settings;

const getMaxConcurrentWorkersMockByDate = (dateKey: string) =>
  getTeamMaxConcurrentWorkersMock(Number(dateKey.slice(0, 4)), Number(dateKey.slice(5, 7)));

/**
 * 승인을 기다리는 내 수정 요청에서 그날 칸이 어디에 들었는지 찾습니다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @param start 칸 시작 시각 (HH:mm)
 * @returns 추가 요청 칸이면 'PENDING_ADD', 삭제 요청 칸이면 'PENDING_DELETE', 아니면 undefined
 * @example getPendingStatus('2026-12-28', '13:00'); // 'PENDING_ADD'
 */
const getPendingStatus = (dateKey: string, start: string): WorkSlotStatus | undefined => {
  const myPendingRequests = getWorkChangeRequestsMock(
    Number(dateKey.slice(0, 4)),
    Number(dateKey.slice(5, 7)),
  ).filter(
    ({ userId, statusCode }) =>
      userId === MY_USER_ID && statusCode === WORK_CHANGE_REQUEST_STATUS.PENDING,
  );
  const hasSlot = (ranges: { date: string; start: string; end: string }[]) =>
    ranges.some((range) => range.date === dateKey && range.start <= start && start < range.end);

  if (myPendingRequests.some(({ addSchedules }) => hasSlot(addSchedules))) return 'PENDING_ADD';
  if (myPendingRequests.some(({ deleteSchedules }) => hasSlot(deleteSchedules))) {
    return 'PENDING_DELETE';
  }

  return undefined;
};

/**
 * 30분 칸 하나의 상태를 정합니다. 관리자가 막은 날짜·시간대는 신청 불가, 승인을 기다리는 내 수정 요청 칸은 추가·삭제 예정, 내가 배치된 칸은 내 시간표입니다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @param start 칸 시작 시각 (HH:mm)
 * @param isMine 내가 배치된 칸인지
 * @returns 칸 상태
 * @example getSlotStatus('2026-12-02', '12:00', false); // 'UNAVAILABLE'
 */
const getSlotStatus = (dateKey: string, start: string, isMine: boolean): WorkSlotStatus => {
  const settings = getMonthSettings(dateKey);
  if (
    settings?.unavailableDates.includes(dateKey) ||
    checkUnavailableSlot(start, settings?.unavailableTimeRanges ?? [])
  ) {
    return 'UNAVAILABLE';
  }

  return getPendingStatus(dateKey, start) ?? (isMine ? 'MY_SCHEDULE' : 'EMPTY');
};

/**
 * 그날 칸을 서버처럼 이어진 칸끼리 묶습니다. 상태와 인원이 같고 시간이 이어지면 한 구간입니다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @returns 묶은 구간 (시각은 HH:mm:ss)
 * @example getDayTableSlotsMock('2026-12-02')[0]; // { start: '09:00:00', end: '11:30:00', currentWorkers: 1, status: 'EMPTY' }
 */
const getDayTableSlotsMock = (dateKey: string): ApiJson<WorkScheduleTableSlot>[] =>
  getTeamDaySlotsMock(dateKey)
    .map(({ start, end, users }) => ({
      start,
      end,
      currentWorkers: users.length,
      status: getSlotStatus(
        dateKey,
        start,
        users.some(({ userId }) => userId === MY_USER_ID),
      ),
    }))
    .reduce<ApiJson<WorkScheduleTableSlot>[]>((result, slot) => {
      const last = result.at(-1);
      if (
        last &&
        last.end === slot.start &&
        last.status === slot.status &&
        last.currentWorkers === slot.currentWorkers
      ) {
        return [...result.slice(0, -1), { ...last, end: slot.end }];
      }

      return [...result, slot];
    }, [])
    .map((slot) => ({ ...slot, start: toApiTime(slot.start), end: toApiTime(slot.end) }));

/**
 * GET /api/v1/work-schedules?startDate=&endDate= 목업
 * @param startDate 첫날 (YYYY-MM-DD)
 * @param endDate 마지막 날 (YYYY-MM-DD, 포함)
 * @returns 기간 시간표 JSON
 * @example getWorkScheduleTableMock('2026-11-30', '2026-12-04').days.length; // 5
 */
export const getWorkScheduleTableMock = (
  startDate: string,
  endDate: string,
): ApiJson<GetWorkScheduleTableResponse> => {
  const days = getDateKeysBetween(startDate, endDate).map((date) => ({
    date,
    slots: getDayTableSlotsMock(date),
  }));
  const myMinutes = days
    .flatMap(({ slots }) => slots)
    .filter(({ status }) => status === 'MY_SCHEDULE')
    .reduce(
      (sum, { start, end }) => sum + convertTimeToMinutes(end) - convertTimeToMinutes(start),
      0,
    );

  return {
    startDate,
    endDate,
    maxConcurrentWorkers: getMaxConcurrentWorkersMockByDate(startDate),
    totalLimitHours: getMonthSettings(startDate)?.monthlyMaxHours ?? 0,
    usedHours: myMinutes / 60,
    days,
  };
};

/**
 * GET /api/v1/work-schedules/monthly-limit/{year}/{month} 목업
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 동시 근무 최대 인원 JSON
 * @example getMonthlyLimitMock(2026, 12).maxConcurrentWorkers; // 4
 */
export const getMonthlyLimitMock = (year: number, month: number) => ({
  year,
  month,
  maxConcurrentWorkers: getTeamMaxConcurrentWorkersMock(year, month),
});

/**
 * 기간 안 내 근무 시간을 셉니다. 지난 칸은 근로한 시간, 전체는 신청한 시간입니다.
 * @param startDate 첫날 (YYYY-MM-DD)
 * @param endDate 마지막 날 (YYYY-MM-DD, 포함)
 * @returns 근로한 시간·신청한 시간
 * @example countMyHours('2026-11-30', '2026-12-04'); // { workedHours: 3.5, appliedHours: 12.5 }
 */
const countMyHours = (startDate: string, endDate: string) => {
  const now = new Date();
  const mySlots = getDateKeysBetween(startDate, endDate).flatMap((dateKey) =>
    getTeamDaySlotsMock(dateKey)
      .filter(({ users }) => users.some(({ userId }) => userId === MY_USER_ID))
      .map(({ start }) => {
        const slotStart = parseISO(dateKey);
        slotStart.setMinutes(convertTimeToMinutes(start));
        return slotStart;
      }),
  );

  return {
    workedHours: mySlots.filter((slotStart) => slotStart < now).length * SLOT_HOURS,
    appliedHours: mySlots.length * SLOT_HOURS,
  };
};

/**
 * GET /api/v1/work-schedules/summary?startDate=&endDate= 목업. 달은 시작 날짜가 속한 주차의 달로 셉니다.
 * @param startDate 첫날 (YYYY-MM-DD)
 * @param endDate 마지막 날 (YYYY-MM-DD, 포함)
 * @returns 주·달 근로시간 요약 JSON
 * @example getWorkHoursSummaryMock('2026-11-30', '2026-12-04').week.maxHours; // 15
 */
export const getWorkHoursSummaryMock = (
  startDate: string,
  endDate: string,
): ApiJson<GetWorkHoursSummaryResponse> => {
  const { year, month, week } = getMonthWeekInfo(parseISO(startDate));
  const monthPrefix = `${year}-${formatNumber(month)}`;
  const settings = getWorkApplicationMock(year, month)?.settings;
  const monthDates = getDateKeysBetween(`${monthPrefix}-01`, toISO(new Date(year, month, 0)));

  return {
    startDate,
    endDate,
    minWorkUnitHours: SLOT_HOURS,
    week: {
      label: `${week}주차`,
      ...countMyHours(startDate, endDate),
      minHours: settings?.weeklyMinHours ?? 0,
      maxHours: settings?.weeklyMaxHours ?? 0,
    },
    month: {
      label: `${month}월 전체`,
      ...countMyHours(monthDates[0] ?? startDate, monthDates.at(-1) ?? endDate),
      minHours: settings?.monthlyMinHours ?? 0,
      maxHours: settings?.monthlyMaxHours ?? 0,
    },
  };
};

/**
 * GET /api/v1/work-schedules/apply-period/{year}/{month} 목업. 신청 기간 안이면 신청만, 밖이면 수정 요청만 됩니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 신청 기간과 신청·수정 가능 여부 JSON. 신청을 열지 않은 달은 날짜가 null
 * @example getApplyPeriodMock(2027, 1).isApplyAvailable; // true (신청 기간 중)
 */
export const getApplyPeriodMock = (
  year: number,
  month: number,
): ApiJson<GetApplyPeriodResponse> => {
  const settings = getWorkApplicationMock(year, month)?.settings;
  const now = new Date();
  const isApplyPeriod =
    settings !== undefined &&
    new Date(settings.applyStartDate) <= now &&
    now <= new Date(settings.applyEndDate);

  return {
    applyStartDate: settings ? settings.applyStartDate.slice(0, 10) : null,
    applyEndDate: settings ? settings.applyEndDate.slice(0, 10) : null,
    isApplyAvailable: isApplyPeriod,
    isEditAvailable: !isApplyPeriod,
  };
};

// 요청 칸 시각(HH:mm:ss)을 관리자 목업이 쓰는 HH:mm으로 바꾼다
const toMockRanges = (slots: ApiJson<ApplyWorkSchedulesRequest['addSlots']>) =>
  slots.map(({ date, start, end }) => ({ date, start: start.slice(0, 5), end: end.slice(0, 5) }));

/**
 * POST /api/v1/work-schedules/apply 목업. 관리자 근무표의 내 칸에서 빼고 더하며, 목업은 늘 모두 성공합니다.
 * @param request 더할 칸·뺄 칸 JSON
 * @returns 성공·실패 칸 JSON
 * @example applyWorkSchedulesMock({ addSlots: [{ date: '2027-01-04', start: '09:00:00', end: '10:00:00' }], deleteSlots: [] });
 */
export const applyWorkSchedulesMock = ({
  addSlots,
  deleteSlots,
}: ApiJson<ApplyWorkSchedulesRequest>): ApiJson<ApplyWorkSchedulesResponse> => {
  const firstDate = addSlots[0]?.date ?? deleteSlots[0]?.date;
  if (firstDate) {
    // 제출을 먼저 기록해야 그 달 근로학생 명단에 들어가 근무표에서 내 칸을 다룰 수 있다
    recordSubmissionMock(
      Number(firstDate.slice(0, 4)),
      Number(firstDate.slice(5, 7)),
      MY_USER_ID,
      new Date(),
    );
  }
  applyWorkChangeMock(MY_USER_ID, {
    deleteSchedules: toMockRanges(deleteSlots),
    addSchedules: toMockRanges(addSlots),
  });

  return {
    success: [...addSlots, ...deleteSlots].map(({ date }) => ({ start: date, end: date })),
    failure: [],
  };
};

/**
 * POST /api/v1/work-schedules/edit 목업. 관리자 수정요청 화면에 승인 대기로 들어갑니다.
 * @param request 뺄 칸·더할 칸·사유 JSON
 * @returns 요청 id와 상태 JSON
 * @example editWorkSchedulesMock({ deleteSlots: [], addSlots: [...], reason: '수업 변경' }).status; // 'PENDING'
 */
export const editWorkSchedulesMock = ({
  deleteSlots,
  addSlots,
  reason,
}: ApiJson<EditWorkSchedulesRequest>): ApiJson<EditWorkSchedulesResponse> => {
  const now = new Date();
  const { requestId } = addWorkChangeRequestMock({
    userId: MY_USER_ID,
    userName: getMyNameMock(),
    requestedAt: `${toISO(now)}T${convertMinutesToTime(now.getHours() * 60 + now.getMinutes())}:00`,
    reason,
    deleteSchedules: toMockRanges(deleteSlots),
    addSchedules: toMockRanges(addSlots),
  });

  return { requestId, status: 'PENDING' };
};
