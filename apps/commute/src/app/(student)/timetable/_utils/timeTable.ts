import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';

import type { WorkTimeRange } from '@/app/(student)/_apis/common';
import type { WorkApplicationSettings } from '@/app/(student)/_apis/workApplications';
import { PUBLIC_HOLIDAYS } from '@/shared/constants/holidays';
import { SLOT_MINUTES } from '@/shared/constants/slot';
import { createSlotKey } from '@/shared/utils/slot';
import {
  convertMinutesToTime,
  convertTimeToMinutes,
  mergeContinuousSlots,
} from '@/shared/utils/time';

/**
 * 칸들을 날짜별로 이어진 근무 구간으로 묶습니다. 수정 요청·신청을 보낼 때 씁니다.
 * @param slots 칸 목록
 * @param slots[].date 날짜 'YYYY-MM-DD'
 * @param slots[].startTime 칸 시작 시각 'HH:mm'
 * @returns 날짜·시작 시각 순으로 정렬한 근무 구간 목록
 * @example mergeSlotsToRanges([{ date: '2026-10-27', startTime: '09:00' }, { date: '2026-10-27', startTime: '09:30' }]); // [{ date: Date(2026-10-27), start: '09:00', end: '10:00' }]
 */
export const mergeSlotsToRanges = (
  slots: { date: string; startTime: string }[],
): WorkTimeRange[] => {
  const sortedSlots = [...slots].sort((a, b) =>
    createSlotKey(a.date, a.startTime).localeCompare(createSlotKey(b.date, b.startTime)),
  );
  const dateKeys = [...new Set(sortedSlots.map(({ date }) => date))];

  return dateKeys.flatMap((dateKey) =>
    mergeContinuousSlots(
      sortedSlots
        .filter(({ date }) => date === dateKey)
        .map(({ startTime }) => ({
          start: startTime,
          end: convertMinutesToTime(convertTimeToMinutes(startTime) + SLOT_MINUTES),
        })),
    ).map((range) => ({ date: parseISO(dateKey), ...range })),
  );
};

/**
 * 근무할 수 없는 날을 모읍니다. 공휴일과 관리자가 그 달 막아 둔 날입니다.
 * @param settings 그 달 근로신청 기준 (없으면 null)
 * @returns 날짜 목록 ('YYYY-MM-DD')
 * @example getUnavailableDateKeys(null); // 공휴일만
 */
export const getUnavailableDateKeys = (settings: WorkApplicationSettings | null) => [
  ...PUBLIC_HOLIDAYS,
  ...(settings?.unavailableDates.map(toISO) ?? []),
];
