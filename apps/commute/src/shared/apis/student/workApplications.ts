import { parseApiDate, parseApiDateTime, type ApiJson } from '../common';
import type { TimeRange } from '@/shared/utils/time';
import { getWorkApplicationSettingsMock } from '../mock/student/workApplications';

// 한 달 근로신청 기준. 관리자가 정한다 (관리자 WorkApplicationSettings와 같은 모양). 시간은 모두 시간 단위다
export type WorkApplicationSettings = {
  // 근무 시간을 신청할 수 있는 기간 (보통 전달). 날짜와 시각까지 정해져 있다
  applyStartDate: Date;
  applyEndDate: Date;
  // 한 칸(30분)에 함께 근무할 수 있는 최대 인원
  maxConcurrentWorkers: number;
  weeklyMinHours: number;
  weeklyMaxHours: number;
  monthlyMinHours: number;
  monthlyMaxHours: number;
  // 근무할 수 없는 날. 주말·공휴일은 원래 근무가 없어서 들어 있지 않다
  unavailableDates: Date[];
  // 매일 근무할 수 없는 시간대 (예: 점심시간 11:30 - 13:00)
  unavailableTimeRanges: TimeRange[];
};

export type GetWorkApplicationSettingsRequest = {
  year: number;
  // 1~12
  month: number;
};

export type GetWorkApplicationSettingsResponse = {
  year: number;
  month: number;
  // 관리자가 그 달 신청을 열었는지. 열지 않은 달은 settings가 null이다
  isOpened: boolean;
  settings: WorkApplicationSettings | null;
};

const toSettings = (json: ApiJson<WorkApplicationSettings>): WorkApplicationSettings => ({
  ...json,
  applyStartDate: parseApiDateTime(json.applyStartDate),
  applyEndDate: parseApiDateTime(json.applyEndDate),
  unavailableDates: json.unavailableDates.map(parseApiDate),
});

/**
 * GET /me/work-applications/settings?year=&month=
 * 그 달 근로신청 기준. 신청이 열려 있으면 승인된 근로장학생은 누구나 신청할 수 있다
 */
export const getWorkApplicationSettings = ({
  year,
  month,
}: GetWorkApplicationSettingsRequest): GetWorkApplicationSettingsResponse => {
  const saved = getWorkApplicationSettingsMock(year, month);

  return saved
    ? {
        year,
        month,
        isOpened: true,
        settings: toSettings(saved.settings),
      }
    : { year, month, isOpened: false, settings: null };
};
