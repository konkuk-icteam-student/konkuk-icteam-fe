import { TODO_PERIODS, type TodoPeriod } from '@/app/(student)/_apis/todos';
import { convertDateToTime } from '@/shared/utils/time';

export const PERIOD_LABELS: Record<TodoPeriod, string> = {
  MORNING: '오전',
  AFTERNOON: '오후',
};

const NOON = '12:00';

/**
 * 주소 쿼리(?period=)에서 시간대를 얻습니다. 쿼리는 서버 enum(MORNING·AFTERNOON) 그대로이고,
 * 없거나 모르는 값이면 지금 시각으로 정합니다 (12시 전이면 오전).
 * @param periodParam ?period= 값
 * @param now 지금 시각
 * @returns 보여 줄 시간대
 * @example getPeriodFromParam('AFTERNOON', new Date()); // 'AFTERNOON'
 * @example getPeriodFromParam(undefined, new Date(2026, 10, 24, 9)); // 'MORNING'
 */
export const getPeriodFromParam = (periodParam: string | undefined, now: Date): TodoPeriod =>
  TODO_PERIODS.find((period) => period === periodParam) ??
  (convertDateToTime(now) < NOON ? 'MORNING' : 'AFTERNOON');
