import { addDays } from '@/shared/utils/week';
import {
  parseApiDate,
  parseApiTime,
  toApiDate,
  toApiTime,
  type TimeString,
  type WorkTimeRange,
} from '../common';
import {
  applyWorkSchedulesMock,
  editWorkSchedulesMock,
  getApplyPeriodMock,
  getMonthlyLimitMock,
  getWorkHoursSummaryMock,
  getWorkScheduleTableMock,
} from '../mock/student/myWorkSchedules';
import {
  getMyDaySlotsMock,
  getTeamDaySlotsMock,
  getTeamMaxConcurrentWorkersMock,
} from '../mock/student/workSchedules';

// 아래 /me 두 API는 관리자 근무 시간표(GET /admin/work-schedules)와 같은 모양이다. 업무 화면이 아직 쓴다

// 한 칸에 배치된 근로학생. scheduleId는 이 사람의 이 칸 배치 한 건이다
export type WorkScheduleUser = {
  scheduleId: number;
  userId: number;
  userName: string;
};

// 30분 단위 근무 칸 (예: 09:00~09:30). 아무도 없는 칸도 users가 빈 배열로 온다
export type WorkScheduleSlot = {
  start: TimeString;
  end: TimeString;
  users: WorkScheduleUser[];
};

export type WorkScheduleDay = {
  date: Date;
  // 09:00부터 18:00까지 18칸. 근무 불가 시간대 칸도 온다
  slots: WorkScheduleSlot[];
};

// 기간의 첫날과 마지막 날 (둘 다 포함)
export type GetWorkSchedulesRequest = {
  startDate: Date;
  endDate: Date;
};

export type GetWorkSchedulesResponse = {
  startDate: Date;
  endDate: Date;
  // 그 달 근로신청 기준의 동시 근무 최대 인원
  maxConcurrentWorkers: number;
  // 기간 안의 모든 날짜가 순서대로 온다 (주말 포함)
  days: WorkScheduleDay[];
};

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * 기간 안의 날짜를 YYYY-MM-DD로 늘어놓습니다.
 * @param startDate 첫날
 * @param endDate 마지막 날 (포함)
 * @returns 날짜 목록
 * @example getDateKeysBetween(new Date(2026, 9, 19), new Date(2026, 9, 23)).length; // 5
 */
const getDateKeysBetween = (startDate: Date, endDate: Date) => {
  const firstDate = parseApiDate(toApiDate(startDate));
  const dayCount =
    Math.round((parseApiDate(toApiDate(endDate)).getTime() - firstDate.getTime()) / DAY_MS) + 1;

  return Array.from({ length: Math.max(dayCount, 0) }, (_, index) =>
    toApiDate(addDays(firstDate, index)),
  );
};

/**
 * GET /me/work-schedules?startDate=&endDate=
 * 기간 안의 팀 근무 시간표. 칸마다 함께 근무하는 사람이 온다 (시간표 칸의 인원 수에 쓴다)
 */
export const getWorkSchedules = ({
  startDate,
  endDate,
}: GetWorkSchedulesRequest): GetWorkSchedulesResponse => ({
  startDate,
  endDate,
  maxConcurrentWorkers: getTeamMaxConcurrentWorkersMock(
    startDate.getFullYear(),
    startDate.getMonth() + 1,
  ),
  days: getDateKeysBetween(startDate, endDate).map((dateKey) => ({
    date: parseApiDate(dateKey),
    slots: getTeamDaySlotsMock(dateKey),
  })),
});

export type GetMyWorkSchedulesRequest = GetWorkSchedulesRequest;

// 내가 배치된 30분 칸. scheduleId는 출근할 때 보낸다
export type MyWorkScheduleSlot = {
  scheduleId: number;
  start: TimeString;
  end: TimeString;
};

export type GetMyWorkSchedulesResponse = {
  startDate: Date;
  endDate: Date;
  // 기간 안의 모든 날짜가 순서대로 오고, 칸은 내가 배치된 칸만 온다
  days: { date: Date; slots: MyWorkScheduleSlot[] }[];
};

/**
 * GET /me/work-schedules/mine?startDate=&endDate=
 * 기간 안에서 내가 배치된 근무 칸
 */
export const getMyWorkSchedules = ({
  startDate,
  endDate,
}: GetMyWorkSchedulesRequest): GetMyWorkSchedulesResponse => ({
  startDate,
  endDate,
  days: getDateKeysBetween(startDate, endDate).map((dateKey) => ({
    date: parseApiDate(dateKey),
    slots: getMyDaySlotsMock(dateKey),
  })),
});

// ---- 새 출근부 API (/api/v1/work-schedules). 근로학생 시간표 조회·신청·수정 요청 화면이 쓴다 ----

// 칸 상태. PENDING_*는 보낸 수정 요청이 승인을 기다리는 칸이다
export type WorkSlotStatus =
  'MY_SCHEDULE' | 'PENDING_DELETE' | 'PENDING_ADD' | 'UNAVAILABLE' | 'EMPTY';

// 상태와 인원이 같은 이어진 칸을 서버가 한 구간으로 묶어 보낸다
export type WorkScheduleTableSlot = {
  start: TimeString;
  end: TimeString;
  currentWorkers: number;
  status: WorkSlotStatus;
};

export type GetWorkScheduleTableRequest = GetWorkSchedulesRequest;

export type GetWorkScheduleTableResponse = {
  startDate: Date;
  endDate: Date;
  // 설정이 없으면 서버가 4를 보낸다
  maxConcurrentWorkers: number;
  totalLimitHours: number;
  usedHours: number;
  days: { date: Date; slots: WorkScheduleTableSlot[] }[];
};

// 신청·수정 요청에 싣는 근무 구간 (30분 단위)
export type WorkSlotRequest = WorkTimeRange;

export type ApplyWorkSchedulesRequest = {
  addSlots: WorkSlotRequest[];
  deleteSlots: WorkSlotRequest[];
};

// 일부 칸만 성공할 수 있다
export type ApplyWorkSchedulesResponse = {
  success: { start: Date; end: Date }[];
  failure: { start: Date; end: Date }[];
};

export type EditWorkSchedulesRequest = ApplyWorkSchedulesRequest & {
  reason: string;
};

export type EditWorkSchedulesResponse = {
  requestId: number;
  status: 'PENDING';
};

export type GetMonthlyLimitRequest = {
  year: number;
  // 1~12
  month: number;
};

export type GetMonthlyLimitResponse = GetMonthlyLimitRequest & {
  maxConcurrentWorkers: number;
};

// 주·달 근로시간. workedHours는 이미 근무한 시간, appliedHours는 신청한 시간이다
export type WorkHoursSummaryItem = {
  label: string;
  workedHours: number;
  appliedHours: number;
  minHours: number;
  maxHours: number;
};

export type GetWorkHoursSummaryRequest = GetWorkSchedulesRequest;

export type GetWorkHoursSummaryResponse = {
  startDate: Date;
  endDate: Date;
  minWorkUnitHours: number;
  week: WorkHoursSummaryItem;
  month: WorkHoursSummaryItem;
};

export type GetApplyPeriodRequest = GetMonthlyLimitRequest;

export type GetApplyPeriodResponse = {
  // 신청 기간 시작·끝 날짜. 관리자가 신청을 열지 않은 달은 null이다
  applyStartDate: Date | null;
  applyEndDate: Date | null;
  // 지금 근로 신청을 할 수 있는지
  isApplyAvailable: boolean;
  // 지금 수정 요청을 할 수 있는지 (신청 기간에는 수정할 수 없다)
  isEditAvailable: boolean;
};

const toSlotJson = ({ date, start, end }: WorkSlotRequest) => ({
  date: toApiDate(date),
  start: toApiTime(start),
  end: toApiTime(end),
});

/**
 * GET /api/v1/work-schedules?startDate=&endDate=
 * 기간 안 날짜별 시간표. 칸마다 상태와 지금 근무 인원이 온다
 */
export const getWorkScheduleTable = ({
  startDate,
  endDate,
}: GetWorkScheduleTableRequest): GetWorkScheduleTableResponse => {
  const json = getWorkScheduleTableMock(toApiDate(startDate), toApiDate(endDate));

  return {
    ...json,
    startDate: parseApiDate(json.startDate),
    endDate: parseApiDate(json.endDate),
    days: json.days.map(({ date, slots }) => ({
      date: parseApiDate(date),
      slots: slots.map((slot) => ({
        ...slot,
        start: parseApiTime(slot.start),
        end: parseApiTime(slot.end),
      })),
    })),
  };
};

/**
 * POST /api/v1/work-schedules/apply
 * body: { addSlots, deleteSlots }. 신청 기간에 처음 신청하거나 신청한 칸을 더하고 뺀다
 */
export const applyWorkSchedules = ({
  addSlots,
  deleteSlots,
}: ApplyWorkSchedulesRequest): ApplyWorkSchedulesResponse => {
  const json = applyWorkSchedulesMock({
    addSlots: addSlots.map(toSlotJson),
    deleteSlots: deleteSlots.map(toSlotJson),
  });
  const toRange = ({ start, end }: { start: string; end: string }) => ({
    start: parseApiDate(start),
    end: parseApiDate(end),
  });

  return { success: json.success.map(toRange), failure: json.failure.map(toRange) };
};

/**
 * POST /api/v1/work-schedules/edit
 * body: { deleteSlots, addSlots, reason }. 관리자가 승인하면 시간표에 반영된다
 */
export const editWorkSchedules = ({
  deleteSlots,
  addSlots,
  reason,
}: EditWorkSchedulesRequest): EditWorkSchedulesResponse =>
  editWorkSchedulesMock({
    deleteSlots: deleteSlots.map(toSlotJson),
    addSlots: addSlots.map(toSlotJson),
    reason,
  });

/**
 * GET /api/v1/work-schedules/monthly-limit/{year}/{month}
 * 그 달 한 칸에 함께 근무할 수 있는 최대 인원
 */
export const getMonthlyLimit = ({ year, month }: GetMonthlyLimitRequest): GetMonthlyLimitResponse =>
  getMonthlyLimitMock(year, month);

/**
 * GET /api/v1/work-schedules/summary?startDate=&endDate=
 * 기간(주)과 그 달의 근로시간과 최소·최대 시간
 */
export const getWorkHoursSummary = ({
  startDate,
  endDate,
}: GetWorkHoursSummaryRequest): GetWorkHoursSummaryResponse => {
  const json = getWorkHoursSummaryMock(toApiDate(startDate), toApiDate(endDate));

  return {
    ...json,
    startDate: parseApiDate(json.startDate),
    endDate: parseApiDate(json.endDate),
  };
};

/**
 * GET /api/v1/work-schedules/apply-period/{year}/{month}
 * 그 달 신청 기간과 지금 신청·수정 요청을 할 수 있는지
 */
export const getApplyPeriod = ({ year, month }: GetApplyPeriodRequest): GetApplyPeriodResponse => {
  const json = getApplyPeriodMock(year, month);

  return {
    ...json,
    applyStartDate: json.applyStartDate ? parseApiDate(json.applyStartDate) : null,
    applyEndDate: json.applyEndDate ? parseApiDate(json.applyEndDate) : null,
  };
};
