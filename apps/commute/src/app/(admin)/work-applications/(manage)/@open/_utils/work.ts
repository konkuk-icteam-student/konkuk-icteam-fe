import type { WorkApplicationSettings } from '../../../../_apis/workApplications';
import { toISO } from '@konkuk-icteam-fe/design-system/date';
import { convertDateToTime, MINUTES_PER_HOUR } from '@/shared/utils/time';
import type { WorkApplication, WorkApplicationInput } from '../_lib/workApplicationSchema';
import { combineDateTime } from './date';

/**
 * 검사를 통과한 근로신청 열기 폼 값을 저장 API가 받는 설정으로 바꿉니다. 폼은 시간, API는 분 단위입니다.
 * @param application 폼 값
 * @param application.applyDate 신청 기간 (날짜·시각을 따로 받은 값)
 * @param application.maxWorkers 동시 근무 최대 인원
 * @param application.weeklyHoursLimit 주간 최소·최대 근로시간
 * @param application.monthlyHoursLimit 월간 최소·최대 근로시간
 * @param application.unavailableDates 근무 불가 날짜
 * @param application.unavailableTimeRanges 근무 불가 시간대
 * @returns 저장할 근로신청 기준
 * @example toWorkApplicationSettings(values).weeklyMinMinutes; // 360 (6시간)
 */
export const toWorkApplicationSettings = ({
  applyDate,
  maxWorkers,
  weeklyHoursLimit,
  monthlyHoursLimit,
  unavailableDates,
  unavailableTimeRanges,
}: WorkApplication): WorkApplicationSettings => ({
  applyStartAt: combineDateTime(applyDate.startDate, applyDate.startTime),
  applyEndAt: combineDateTime(applyDate.endDate, applyDate.endTime),
  maxConcurrentWorkers: maxWorkers,
  weeklyMinMinutes: weeklyHoursLimit.min * MINUTES_PER_HOUR,
  weeklyMaxMinutes: weeklyHoursLimit.max * MINUTES_PER_HOUR,
  monthlyMinMinutes: monthlyHoursLimit.min * MINUTES_PER_HOUR,
  monthlyMaxMinutes: monthlyHoursLimit.max * MINUTES_PER_HOUR,
  unavailableDates,
  unavailableTimeRanges,
});

/**
 * 저장된 근로신청 기준을 근로신청 열기 폼 값으로 바꿉니다. 이미 연 달의 기준을 폼에 채울 때 씁니다.
 * @param settings 저장된 근로신청 기준
 * @returns 폼 값
 * @example toWorkApplicationInput(settings).applyDate; // { startDate: '2026-11-26', startTime: '09:00', ... }
 */
export const toWorkApplicationInput = (
  settings: WorkApplicationSettings,
): WorkApplicationInput => ({
  applyDate: {
    startDate: toISO(settings.applyStartAt),
    endDate: toISO(settings.applyEndAt),
    startTime: convertDateToTime(settings.applyStartAt),
    endTime: convertDateToTime(settings.applyEndAt),
  },
  maxWorkers: settings.maxConcurrentWorkers,
  weeklyHoursLimit: {
    min: settings.weeklyMinMinutes / MINUTES_PER_HOUR,
    max: settings.weeklyMaxMinutes / MINUTES_PER_HOUR,
  },
  monthlyHoursLimit: {
    min: settings.monthlyMinMinutes / MINUTES_PER_HOUR,
    max: settings.monthlyMaxMinutes / MINUTES_PER_HOUR,
  },
  unavailableDates: settings.unavailableDates,
  unavailableTimeRanges: settings.unavailableTimeRanges,
});
