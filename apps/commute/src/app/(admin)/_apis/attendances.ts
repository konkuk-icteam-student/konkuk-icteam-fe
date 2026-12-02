import {
  parseApiDate,
  parseApiDateTime,
  parseApiTime,
  toApiDate,
  type ApiJson,
  type TimeString,
} from '@/app/(student)/_apis/common';
import {
  getAttendanceSummaryMock,
  getDailyAttendancesMock,
  updateAttendanceStatusMock,
} from './mock/attendances';

// 대시보드 카드·칩에 보여 줄 사람
export type AttendanceMember = {
  memberId: number;
  name: string;
};

export type GetAttendanceSummaryRequest = {
  date: Date;
};

export type GetAttendanceSummaryResponse = {
  date: Date;
  currentWorkingCount: number;
  currentWorkingUsers: AttendanceMember[];
  // 아직 근무 시작 전인 출근 예정 인원
  expectedWorkingCount: number;
  expectedWorkingUsers: AttendanceMember[];
  lateOrAbsentCount: number;
  lateOrAbsentUsers: AttendanceMember[];
  // 그날 업무 완료 현황
  taskProgress: { completedCount: number; totalCount: number };
  // 처리 대기 중인 근로시간 수정 요청 수
  pendingChangeRequestCount: number;
};

// 칩 색. 근무 예정 · 근무중 · 근무 완료
export type AttendanceWorkStatus = 'SCHEDULED' | 'WORKING' | 'DONE';

// 칩 점. 정상 출근 · 지각 · 결근
export type AttendanceStatus = 'NORMAL' | 'LATE' | 'ABSENT';

// 한 사람의 이어진 근무 한 건과 출근 기록
export type DailyAttendanceSchedule = {
  workScheduleId: number;
  memberId: number;
  startTime: TimeString;
  endTime: TimeString;
  workStatus: AttendanceWorkStatus;
  // 출근 전이면 null
  attendanceStatus: AttendanceStatus | null;
  // 출근하지 않았으면 null
  checkInAt: Date | null;
};

// 근무자가 1명 이상인 30분 칸
export type AttendanceSlot = {
  time: TimeString;
  count: number;
  // 그 칸에 근무하는 사람의 근무 일정. members 순서와 같다
  workScheduleIds: number[];
};

export type GetDailyAttendancesRequest = {
  date: Date;
};

export type GetDailyAttendancesResponse = {
  date: Date;
  // 그날 근무가 있는 사람. 이 순서가 칩 열 순서다 (첫 근무 시작 시각 순, 같으면 이름 순)
  members: AttendanceMember[];
  schedules: DailyAttendanceSchedule[];
  // 오전·오후 칸. 시각 순
  morning: AttendanceSlot[];
  afternoon: AttendanceSlot[];
};

export type UpdateAttendanceStatusRequest = {
  workScheduleId: number;
  status: AttendanceStatus;
};

export type UpdateAttendanceStatusResponse = DailyAttendanceSchedule & { name: string };

const toSchedule = <T extends ApiJson<DailyAttendanceSchedule>>(json: T) => ({
  ...json,
  startTime: parseApiTime(json.startTime),
  endTime: parseApiTime(json.endTime),
  checkInAt: json.checkInAt ? parseApiDateTime(json.checkInAt) : null,
});

const toSlot = (json: ApiJson<AttendanceSlot>): AttendanceSlot => ({
  ...json,
  time: parseApiTime(json.time),
});

/**
 * GET /api/v1/admin/attendances/summary?date=
 * 그날 근로 현황 카드 (근무 중·출근 예정·지각/결근·업무 현황·승인 대기 요청)
 */
export const getAttendanceSummary = ({
  date,
}: GetAttendanceSummaryRequest): GetAttendanceSummaryResponse => {
  const json = getAttendanceSummaryMock(toApiDate(date));

  return { ...json, date: parseApiDate(json.date) };
};

/**
 * GET /api/v1/admin/attendances?date=
 * 대시보드 근무 시간표. 그날 근무자와 근무마다 근태, 오전·오후 칸별 근무자
 */
export const getDailyAttendances = ({
  date,
}: GetDailyAttendancesRequest): GetDailyAttendancesResponse => {
  const json = getDailyAttendancesMock(toApiDate(date));

  return {
    date: parseApiDate(json.date),
    members: json.members,
    schedules: json.schedules.map(toSchedule),
    morning: json.morning.map(toSlot),
    afternoon: json.afternoon.map(toSlot),
  };
};

/**
 * PATCH /api/v1/admin/attendances/{workScheduleId}
 * body: { status }. 근무 한 건의 출근 상태를 바꾼다
 */
export const updateAttendanceStatus = ({
  workScheduleId,
  status,
}: UpdateAttendanceStatusRequest): UpdateAttendanceStatusResponse =>
  toSchedule(updateAttendanceStatusMock(workScheduleId, status));
