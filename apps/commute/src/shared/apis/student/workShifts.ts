import {
  parseApiDate,
  parseApiDateTime,
  toApiDate,
  type ApiJson,
  type TimeString,
} from '../common';
import { clockInMock, getMyWorkDatesMock, getMyWorkShiftsMock } from '../mock/student/workShifts';
import type { WorkStatusCode } from '@/shared/constants/workStatus';

export type { WorkStatusCode } from '@/shared/constants/workStatus';

// 하루 근무 한 건. 서버가 내가 배치된 30분 칸 중 이어진 칸끼리 묶어 준다. 하루에 여러 건일 수 있다
export type WorkShift = {
  // 근무 일정 id. 출근할 때 보낸다
  scheduleId: number;
  // 화면에 보여 줄 근무 이름 (예: '오전 근무')
  label: string;
  start: TimeString;
  end: TimeString;
  workStatusCode: WorkStatusCode;
  checkedIn: boolean;
  // 출근 체크한 시각. 아직 출근하지 않았으면 null
  checkInTime: Date | null;
};

export type GetMyWorkShiftsRequest = {
  date: Date;
};

export type GetMyWorkShiftsResponse = {
  date: Date;
  // 시작 시각 순. 근무가 없으면 빈 배열
  schedules: WorkShift[];
};

export type GetMyWorkDatesRequest = {
  year: number;
  // 1~12
  month: number;
};

export type GetMyWorkDatesResponse = {
  year: number;
  month: number;
  // 그 달 내 근무가 있는 날
  dates: Date[];
};

export type ClockInRequest = {
  scheduleId: number;
};

export type ClockInResponse = {
  scheduleId: number;
  checkInTime: Date;
};

const toWorkShift = (json: ApiJson<WorkShift>): WorkShift => ({
  ...json,
  checkInTime: json.checkInTime ? parseApiDateTime(json.checkInTime) : null,
});

/**
 * GET /api/v1/home/me?date=
 * 그날 내 근무 일정과 출근 상태 (홈 출근 카드·근무 일정)
 */
export const getMyWorkShifts = ({ date }: GetMyWorkShiftsRequest): GetMyWorkShiftsResponse => {
  const dateKey = toApiDate(date);

  return {
    date: parseApiDate(dateKey),
    schedules: getMyWorkShiftsMock(dateKey).map(toWorkShift),
  };
};

/**
 * GET /me/work-dates?year=&month=
 * 그 달 내 근무가 있는 날짜 (근무 달력 표시용). 서버에서 추가할 예정이라 주소는 바뀔 수 있다
 */
export const getMyWorkDates = ({ year, month }: GetMyWorkDatesRequest): GetMyWorkDatesResponse => ({
  year,
  month,
  dates: getMyWorkDatesMock(year, month).map(parseApiDate),
});

/**
 * POST /api/v1/home/check-in
 * body: { scheduleId }. 출근 처리한 일정 id와 출근 시각을 돌려준다
 */
export const clockIn = ({ scheduleId }: ClockInRequest): ClockInResponse => {
  const json = clockInMock(scheduleId);

  return { scheduleId: json.scheduleId, checkInTime: parseApiDateTime(json.checkInTime) };
};
