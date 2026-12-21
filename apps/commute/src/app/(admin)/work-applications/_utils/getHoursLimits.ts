import { MINUTES_PER_HOUR } from '@/shared/utils/time';
import type { WorkApplicationSettings } from '@/shared/apis/admin/workApplications';

/**
 * 저장된 근로신청 기준의 주간·월간 최소·최대 근로시간을 시간 단위로 묶어 얻습니다. API는 분 단위입니다.
 * @param settings 저장된 근로신청 기준
 * @param settings.weeklyMinMinutes 주간 최소 (분)
 * @param settings.weeklyMaxMinutes 주간 최대 (분)
 * @param settings.monthlyMinMinutes 월간 최소 (분)
 * @param settings.monthlyMaxMinutes 월간 최대 (분)
 * @returns 주간·월간 최소·최대 (시간)
 * @example getHoursLimits(settings).weekly; // { min: 6, max: 15 }
 */
export default function getHoursLimits({
  weeklyMinMinutes,
  weeklyMaxMinutes,
  monthlyMinMinutes,
  monthlyMaxMinutes,
}: WorkApplicationSettings) {
  return {
    weekly: { min: weeklyMinMinutes / MINUTES_PER_HOUR, max: weeklyMaxMinutes / MINUTES_PER_HOUR },
    monthly: {
      min: monthlyMinMinutes / MINUTES_PER_HOUR,
      max: monthlyMaxMinutes / MINUTES_PER_HOUR,
    },
  };
}
