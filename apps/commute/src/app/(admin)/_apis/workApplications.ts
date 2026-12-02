import {
  parseApiDate,
  parseApiDateTime,
  toApiDate,
  toApiDateTime,
  type ApiJson,
  type TimeString,
} from '@/app/(student)/_apis/common';
import type { TimeRange } from '@/shared/utils/time';
import {
  getWorkApplicationSummaryMock,
  getWorkScheduleSettingsMock,
  saveWorkScheduleSettingsMock,
} from './mock/workApplications';
import { getMonthlyScheduledMinutesMock } from './mock/workSchedules';

// 그 달 근로신청 상태. 설정 저장 전 · 신청 시작 전 · 신청 받는 중 · 신청 마감 후
export type ApplicationStatus = 'NOT_CONFIGURED' | 'BEFORE' | 'OPEN' | 'CLOSED';

// 한 달 근로신청 설정. 근로시간은 모두 분 단위다
export type WorkApplicationSettings = {
  // 근로학생이 근무 시간을 신청할 수 있는 기간 (대상 달의 전달). JSON으로는 'YYYY-MM-DDTHH:mm:ss'
  applyStartAt: Date;
  applyEndAt: Date;
  // 한 칸(30분)에 함께 근무할 수 있는 최대 인원
  maxConcurrentWorkers: number;
  weeklyMinMinutes: number;
  weeklyMaxMinutes: number;
  monthlyMinMinutes: number;
  monthlyMaxMinutes: number;
  // 근무할 수 없는 날. 대상 달 안의 날짜다
  unavailableDates: Date[];
  // 매일 근무할 수 없는 시간대 (예: 점심시간 11:30 - 13:00). 09:00~18:00 안, 30분 단위
  unavailableTimeRanges: TimeRange[];
};

// 연·월. 근로신청은 달 단위로 연다
export type YearMonth = {
  year: number;
  // 1~12
  month: number;
};

export type GetWorkApplicationRequest = YearMonth;

// 서버는 설정 값을 펼쳐서 보내고 설정 전이면 null로 보낸다. 화면에서 쓰기 쉽게 settings로 묶는다
export type GetWorkApplicationResponse = YearMonth & {
  isConfigured: boolean;
  applicationStatus: ApplicationStatus;
  // 설정을 고칠 수 있는지 (마감 전)
  canEditSettings: boolean;
  // 관리자가 시간표에 직접 배치할 수 있는지 (마감 후)
  canDirectAssign: boolean;
  operatingStartTime: TimeString;
  operatingEndTime: TimeString;
  slotMinutes: number;
  // 설정 전이면 null
  settings: WorkApplicationSettings | null;
};

// 처음 저장하면 그 달 신청 일정이 잡힌다. 신청 받는 중에 고치면 들어온 신청이 모두 초기화된다
export type SaveWorkApplicationRequest = YearMonth & {
  settings: WorkApplicationSettings;
};

export type SaveWorkApplicationResponse = YearMonth & {
  applicationStatus: ApplicationStatus;
  // 신청 받는 중에 고쳐서 초기화된 신청 칸 수와 사람 수. 그 밖에는 0
  resetScheduleCount: number;
  resetUserCount: number;
};

// 근로장학생 한 명의 신청 상태. 신청하지 않음 · 근로시간 기준 미충족 · 충족
export type SubmissionStatus = 'NOT_SUBMITTED' | 'UNMET' | 'MET';

export type WorkApplicationSubmission = {
  memberId: number;
  name: string;
  department: string | null;
  studentId: string | null;
  grade: number | null;
  // 신청한 근무 시간의 합 (분). 미제출이면 0
  submittedMinutes: number;
  status: SubmissionStatus;
  // 마지막으로 신청한 시각. 미제출이면 null
  lastAppliedAt: Date | null;
};

export type GetWorkApplicationSummaryRequest = YearMonth;

export type GetWorkApplicationSummaryResponse = {
  submittedUserCount: number;
  totalUserCount: number;
  unmetUserCount: number;
  // 신청 전에는 빈 배열
  members: WorkApplicationSubmission[];
};

/**
 * GET /api/v1/admin/work-schedule-settings/{year}/{month}
 * 그 달 근로신청 설정과 신청 상태
 */
export const getWorkApplication = ({
  year,
  month,
}: GetWorkApplicationRequest): GetWorkApplicationResponse => {
  const {
    applyStartAt,
    applyEndAt,
    maxConcurrentWorkers,
    weeklyMinMinutes,
    weeklyMaxMinutes,
    monthlyMinMinutes,
    monthlyMaxMinutes,
    unavailableDates,
    unavailableTimeRanges,
    ...json
  } = getWorkScheduleSettingsMock(year, month);
  const isFilled =
    applyStartAt !== null &&
    applyEndAt !== null &&
    maxConcurrentWorkers !== null &&
    weeklyMinMinutes !== null &&
    weeklyMaxMinutes !== null &&
    monthlyMinMinutes !== null &&
    monthlyMaxMinutes !== null;

  return {
    ...json,
    settings:
      json.isConfigured && isFilled
        ? {
            applyStartAt: parseApiDateTime(applyStartAt),
            applyEndAt: parseApiDateTime(applyEndAt),
            maxConcurrentWorkers,
            weeklyMinMinutes,
            weeklyMaxMinutes,
            monthlyMinMinutes,
            monthlyMaxMinutes,
            unavailableDates: unavailableDates.map(parseApiDate),
            unavailableTimeRanges,
          }
        : null,
  };
};

/**
 * PUT /api/v1/admin/work-schedule-settings/{year}/{month}
 * body: 설정 값. 그 달 신청 설정을 저장하거나 고친다 (마감 후에는 고칠 수 없다)
 */
export const saveWorkApplication = ({
  year,
  month,
  settings,
}: SaveWorkApplicationRequest): SaveWorkApplicationResponse =>
  saveWorkScheduleSettingsMock(year, month, {
    ...settings,
    applyStartAt: toApiDateTime(settings.applyStartAt),
    applyEndAt: toApiDateTime(settings.applyEndAt),
    unavailableDates: settings.unavailableDates.map(toApiDate),
  });

/**
 * GET /api/v1/admin/work-schedule-settings/{year}/{month}/summary
 * 그 달 근로장학생별 신청 현황
 */
export const getWorkApplicationSummary = ({
  year,
  month,
}: GetWorkApplicationSummaryRequest): GetWorkApplicationSummaryResponse => {
  const json = getWorkApplicationSummaryMock(
    year,
    month,
    getMonthlyScheduledMinutesMock(year, month),
  );

  return {
    ...json,
    members: json.members.map((member: ApiJson<WorkApplicationSubmission>) => ({
      ...member,
      lastAppliedAt: member.lastAppliedAt ? parseApiDateTime(member.lastAppliedAt) : null,
    })),
  };
};
