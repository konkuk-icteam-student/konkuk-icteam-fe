import { parseISO } from '@konkuk-icteam-fe/design-system/date';
import {
  parseApiDate,
  toApiDate,
  type ApiJson,
  type TimeString,
} from '@/app/(student)/_apis/common';
import type { GetWorkSchedulesRequest, WorkScheduleDay } from '@/app/(student)/_apis/workSchedules';
import {
  assignWorkScheduleMock,
  getDaySlotsMock,
  getMaxConcurrentWorkersMock,
  getMemberWeekScheduleMock,
  getWeeklyTimetableMock,
  unassignWorkScheduleMock,
} from './mock/workSchedules';

// 칸·날짜·조회 기간의 모양은 근로학생 API(shared/apis/workSchedules)와 같다
export type {
  GetWorkSchedulesRequest,
  WorkScheduleDay,
  WorkScheduleSlot,
  WorkScheduleUser,
} from '@/app/(student)/_apis/workSchedules';

export type GetWorkSchedulesResponse = {
  startDate: Date;
  endDate: Date;
  // 그 달 근로신청 기준의 동시 근무 최대 인원. 넘겨도 배치는 되고 화면에서 알려 준다
  maxConcurrentWorkers: number;
  // 기간 안의 모든 날짜가 순서대로 온다 (주말 포함)
  days: WorkScheduleDay[];
};

// 관리자가 근로학생을 한 칸에 바로 넣는다 (WS02, 승인 절차 없이 확정). 신청 마감 뒤에만 되고,
// 최대 인원·불가 날짜·시간대·주·월 시간 기준은 보지 않는다. 같은 사람을 같은 시간에 두 번 넣을 수는 없다
export type CreateWorkScheduleRequest = {
  memberId: number;
  date: Date;
  startTime: TimeString;
  endTime: TimeString;
};

// 넣은 뒤 그 칸 인원. 최대 인원을 넘겨도 실제 인원 그대로 온다
export type CreateWorkScheduleResponse = {
  scheduleId: number;
  memberId: number;
  name: string;
  date: Date;
  startTime: TimeString;
  endTime: TimeString;
  currentCount: number;
  maxConcurrentWorkers: number;
};

// 출퇴근 기록이 있는 배치는 뺄 수 없다
export type DeleteWorkScheduleRequest = {
  scheduleId: number;
};

export type DeleteWorkScheduleResponse = Omit<CreateWorkScheduleResponse, 'memberId' | 'name'>;

export type DayOfWeek = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI';

export type WeeklyTimetableMember = {
  memberId: number;
  name: string;
};

export type WeeklyTimetableSlot = {
  startTime: TimeString;
  endTime: TimeString;
  // 근무 불가 날짜·시간대 칸
  isUnavailable: boolean;
  currentCount: number;
  members: WeeklyTimetableMember[];
};

export type GetWeeklyTimetableRequest = {
  // 조회할 주의 월요일
  startDate: Date;
};

// 월~금, 09:00~18:00, 30분 칸
export type GetWeeklyTimetableResponse = {
  weekStartDate: Date;
  weekEndDate: Date;
  maxConcurrentWorkers: number;
  operatingStartTime: TimeString;
  operatingEndTime: TimeString;
  slotMinutes: number;
  days: { date: Date; dayOfWeek: DayOfWeek; slots: WeeklyTimetableSlot[] }[];
};

export type GetMemberWeekScheduleRequest = {
  memberId: number;
  startDate: Date;
  endDate: Date;
};

// 한 학생의 확정 근무(WS02). 이어진 30분 칸은 한 구간으로 묶고, 근무가 없는 날은 빠진다
export type GetMemberWeekScheduleResponse = {
  memberId: number;
  name: string;
  days: { date: Date; dayOfWeek: DayOfWeek; slots: { start: TimeString; end: TimeString }[] }[];
};

const toDays = <Day extends { date: string }>(days: Day[]) =>
  days.map((day) => ({ ...day, date: parseApiDate(day.date) }));

/**
 * GET /api/v1/admin/work-schedules?startDate=&endDate=&memberName=
 * 근로시간 관리 시간표. 명세에 응답 형식이 아직 없어서 날마다 30분 칸과 배치된 사람(배치 id 포함)을 받는 지금 모양을 쓴다
 */
export const getWorkSchedules = ({
  startDate,
  endDate,
}: GetWorkSchedulesRequest): GetWorkSchedulesResponse => {
  const dayCount =
    Math.round((endDate.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000)) + 1;
  const dateKeys = Array.from({ length: dayCount }, (_, index) => {
    const date = parseISO(toApiDate(startDate));
    date.setDate(date.getDate() + index);
    return toApiDate(date);
  });

  return {
    startDate,
    endDate,
    maxConcurrentWorkers: getMaxConcurrentWorkersMock(
      startDate.getFullYear(),
      startDate.getMonth() + 1,
    ),
    days: dateKeys.map((dateKey) => ({
      date: parseApiDate(dateKey),
      slots: getDaySlotsMock(dateKey),
    })),
  };
};

/**
 * POST /api/v1/admin/work-schedules
 * body: { memberId, date, startTime, endTime }. 근무 칸에 근로학생을 넣는다
 */
export const createWorkSchedule = ({
  date,
  ...request
}: CreateWorkScheduleRequest): CreateWorkScheduleResponse => {
  const json = assignWorkScheduleMock({ ...request, date: toApiDate(date) });

  return { ...json, date: parseApiDate(json.date) };
};

/**
 * DELETE /api/v1/admin/work-schedules/{scheduleId}
 * 근무 칸에서 근로학생을 빼고, 뺀 뒤 그 칸 인원을 돌려준다
 */
export const deleteWorkSchedule = ({
  scheduleId,
}: DeleteWorkScheduleRequest): DeleteWorkScheduleResponse => {
  const json = unassignWorkScheduleMock(scheduleId);

  return { ...json, date: parseApiDate(json.date) };
};

/**
 * GET /api/v1/admin/work-schedules/timetable?startDate=
 * 근로신청 시간표 자세히 보기. 한 주(월~금) 30분 칸마다 막힘 여부와 근무자
 */
export const getWeeklyTimetable = ({
  startDate,
}: GetWeeklyTimetableRequest): GetWeeklyTimetableResponse => {
  const json: ApiJson<GetWeeklyTimetableResponse> = getWeeklyTimetableMock(toApiDate(startDate));

  return {
    ...json,
    weekStartDate: parseApiDate(json.weekStartDate),
    weekEndDate: parseApiDate(json.weekEndDate),
    days: toDays(json.days),
  };
};

/**
 * GET /api/v1/admin/work-schedules/quick-search?memberId=&startDate=&endDate=
 * 근무자 찾기. 한 학생의 기간 안 확정 근무 구간
 */
export const getMemberWeekSchedule = ({
  memberId,
  startDate,
  endDate,
}: GetMemberWeekScheduleRequest): GetMemberWeekScheduleResponse => {
  const json = getMemberWeekScheduleMock(memberId, toApiDate(startDate), toApiDate(endDate));

  return { ...json, days: toDays(json.days) };
};
