import { toISO } from '@konkuk-icteam-fe/design-system/date';

import { SLOT_MINUTES } from '@/shared/constants/slot';
import { convertMinutesToTime, convertTimeToMinutes, type TimeRange } from '@/shared/utils/time';

/**
 * 칸이 근무 불가 시간대에 걸리는지 확인합니다. 시간대의 시작은 포함하고 끝은 포함하지 않습니다.
 * @param start 칸 시작 시각 (HH:mm)
 * @param unavailableTimeRanges 그 달 근로신청 기준의 근무 불가 시간대
 * @returns 근무 불가 칸이면 true
 * @example checkUnavailableSlot('12:00', [{ start: '11:30', end: '13:00' }]); // true
 */
export const checkUnavailableSlot = (start: string, unavailableTimeRanges: readonly TimeRange[]) =>
  unavailableTimeRanges.some((range) => start >= range.start && start < range.end);

/**
 * 시간표 칸 하나를 가리키는 key를 만듭니다. 근로학생 시간표와 관리자 수정요청 시간표가 같은 형식을 쓴다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @param startTime 칸 시작 시각 (HH:mm)
 * @returns 'YYYY-MM-DD HH:mm'
 * @example createSlotKey('2026-10-27', '09:00'); // '2026-10-27 09:00'
 */
export const createSlotKey = (dateKey: string, startTime: string) => `${dateKey} ${startTime}`;

/**
 * 근무 구간들을 30분 칸 key로 펼칩니다. 서버가 준 구간을 시간표 칸과 맞춰 볼 때 씁니다.
 * @param ranges 근무 구간 목록
 * @param ranges[].date 날짜
 * @param ranges[].start 시작 시각 (HH:mm)
 * @param ranges[].end 끝 시각 (HH:mm)
 * @returns 칸 key 모음 (createSlotKey 형식)
 * @example createSlotKeys([{ date: new Date(2026, 10, 25), start: '11:00', end: '12:00' }]); // Set { '2026-11-25 11:00', '2026-11-25 11:30' }
 */
export const createSlotKeys = (ranges: { date: Date; start: string; end: string }[]) =>
  new Set(
    ranges.flatMap(({ date, start, end }) => {
      const startMinutes = convertTimeToMinutes(start);
      const slotCount = (convertTimeToMinutes(end) - startMinutes) / SLOT_MINUTES;

      return Array.from({ length: slotCount }, (_, index) =>
        createSlotKey(toISO(date), convertMinutesToTime(startMinutes + index * SLOT_MINUTES)),
      );
    }),
  );
