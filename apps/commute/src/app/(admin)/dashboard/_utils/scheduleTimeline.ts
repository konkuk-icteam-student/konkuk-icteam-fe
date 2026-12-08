import { SLOT_TIMES } from '@/shared/constants/slot';
import { MINUTES_PER_HOUR, convertTimeToMinutes } from '@/shared/utils/time';

export type TimelineRange = {
  startMinutes: number;
  endMinutes: number;
};

// 근무 시간표 가로 범위. 근무 가능한 하루 전체(첫 칸 시작 ~ 마지막 칸 끝)로 고정해 날마다 눈금이 같다
export const TIMELINE_RANGE: TimelineRange = {
  startMinutes: convertTimeToMinutes(SLOT_TIMES[0]?.start ?? '09:00'),
  endMinutes: convertTimeToMinutes(SLOT_TIMES.at(-1)?.end ?? '18:00'),
};

/**
 * 타임라인 범위 안의 정시 목록을 얻습니다. 눈금과 세로선에 씁니다.
 * @param range 타임라인 범위
 * @param range.startMinutes 시작 (자정부터 지난 분)
 * @param range.endMinutes 끝 (자정부터 지난 분)
 * @returns 정시 목록 (시)
 * @example getTimelineHours({ startMinutes: 540, endMinutes: 1080 }); // [9, 10, ..., 18]
 */
export const getTimelineHours = ({ startMinutes, endMinutes }: TimelineRange) => {
  const firstHour = Math.ceil(startMinutes / MINUTES_PER_HOUR);
  const lastHour = Math.floor(endMinutes / MINUTES_PER_HOUR);

  return Array.from({ length: lastHour - firstHour + 1 }, (_, index) => firstHour + index);
};

/**
 * 시각이 타임라인 가로 범위의 몇 % 자리인지 구합니다. 범위 밖이면 0~100으로 자릅니다.
 * @param minutesFromMidnight 자정부터 지난 분
 * @param range 타임라인 범위
 * @param range.startMinutes 시작 (자정부터 지난 분)
 * @param range.endMinutes 끝 (자정부터 지난 분)
 * @returns 왼쪽 끝에서의 위치 (%)
 * @example getTimelinePercent(810, { startMinutes: 540, endMinutes: 1080 }); // 50
 */
export const getTimelinePercent = (
  minutesFromMidnight: number,
  { startMinutes, endMinutes }: TimelineRange,
) => {
  const percent = ((minutesFromMidnight - startMinutes) / (endMinutes - startMinutes)) * 100;

  return Math.min(100, Math.max(0, percent));
};

/**
 * 그날 한 사람의 근무 시간을 모두 더합니다. 근무 시간표를 오래 일하는 사람 순으로 세울 때 씁니다.
 * @param shifts 그 사람의 근무 목록
 * @param shifts[].startTime 근무 시작 시각 (HH:mm)
 * @param shifts[].endTime 근무 끝 시각 (HH:mm)
 * @returns 근무 시간 합 (분)
 * @example getTotalShiftMinutes([{ startTime: '10:30', endTime: '11:30' }, { startTime: '13:00', endTime: '14:30' }]); // 150
 */
export const getTotalShiftMinutes = (shifts: { startTime: string; endTime: string }[]) =>
  shifts.reduce(
    (total, { startTime, endTime }) =>
      total + convertTimeToMinutes(endTime) - convertTimeToMinutes(startTime),
    0,
  );
