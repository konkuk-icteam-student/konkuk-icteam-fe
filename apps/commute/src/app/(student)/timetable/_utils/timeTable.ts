import { formatNumber, parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';

import type { WorkTimeRange } from '@/app/(student)/_apis/common';
import { SLOT_MINUTES, SLOT_TIMES } from '@/shared/constants/slot';
import { SLOT_STATUS, type SlotStatus } from '@/shared/constants/slotStatus';
import { MIN_WORK_HOURS_PER_SHIFT } from '@/shared/constants/workHours';
import { TIME_TABLE_MODE, type TimeTableCell, type TimeTableDay } from '@/shared/ui';
import { checkHoliday } from '@/shared/utils/calendar';
import { formatMonthDay, formatWeekday } from '@/shared/utils/formatDate';
import { checkUnavailableSlot, createSlotKey } from '@/shared/utils/slot';
import {
  convertMinutesToTime,
  convertTimeToMinutes,
  MINUTES_PER_HOUR,
  mergeContinuousSlots,
} from '@/shared/utils/time';
import { getMonthWeekInfo } from '@/shared/utils/week';
import type { TimeTableData, TimeTableSource } from '@/app/(student)/_apis/timeTable';
import type { SlotEdit } from '../_types/timeTable';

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

// 30분 칸 하나의 시간 (0.5시간)
const SLOT_HOURS = SLOT_MINUTES / MINUTES_PER_HOUR;

// 근무로 치는 상태인지. 삭제 예정은 빠질 칸이라 넣지 않는다
const checkWorkingStatus = (status: SlotStatus) =>
  status === SLOT_STATUS.APPLIED || status === SLOT_STATUS.PENDING_ADD;

/**
 * 표 위에 보여 줄 요일 칸을 만듭니다.
 * @param dates 월~금 날짜
 * @returns 요일 칸 목록
 * @example createTimeTableDays(tableWeek.dates)[0].label; // '월'
 */
export const createTimeTableDays = (dates: Date[]): TimeTableDay[] =>
  dates.map((date) => ({
    date: toISO(date),
    label: formatWeekday(date),
    dateLabel: formatMonthDay(date),
  }));

/**
 * 서버 기준 칸의 원래 상태를 구합니다. 공휴일·근무 불가 날짜·근무 불가 시간대는 언제나 신청 불가입니다.
 * @param data 시간표 데이터
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @param startTime 칸 시작 시각 (HH:mm)
 * @returns 칸 상태
 * @example getOriginalStatus(data, '2026-12-02', '09:00'); // SLOT_STATUS.AVAILABLE
 */
const getOriginalStatus = (
  { source, settings }: TimeTableData,
  dateKey: string,
  startTime: string,
): SlotStatus => {
  if (
    checkHoliday(dateKey) ||
    settings?.unavailableDates.some((date) => toISO(date) === dateKey) ||
    checkUnavailableSlot(startTime, settings?.unavailableTimeRanges ?? [])
  ) {
    return SLOT_STATUS.UNAVAILABLE;
  }

  return source.mySlotKeys.has(createSlotKey(dateKey, startTime))
    ? SLOT_STATUS.APPLIED
    : SLOT_STATUS.AVAILABLE;
};

/**
 * 보고 있는 주의 칸을 요일별로 만듭니다. 사용자가 바꾼 칸은 바꾼 상태를, 아니면 원래 상태를 씁니다.
 * @param data 시간표 데이터
 * @param editedSlots 사용자가 바꾼 칸 (칸 key → 바꾼 값)
 * @param dates 월~금 날짜
 * @returns 요일별 칸 목록
 * @example getWeekSlots(data, {}, tableWeek.dates)[0][0]; // { date: '2026-11-30', startTime: '09:00', status: ... }
 */
export const getWeekSlots = (
  data: TimeTableData,
  editedSlots: Record<string, SlotEdit>,
  dates: Date[],
): SlotEdit[][] =>
  dates.map(toISO).map((dateKey) =>
    SLOT_TIMES.map(
      ({ start: startTime }) =>
        editedSlots[createSlotKey(dateKey, startTime)] ?? {
          date: dateKey,
          startTime,
          status: getOriginalStatus(data, dateKey, startTime),
        },
    ),
  );

/**
 * 원래 상태와 달라진 칸만 고릅니다. 눌렀다가 되돌린 칸은 빠집니다.
 * @param data 시간표 데이터
 * @param editedSlots 사용자가 바꾼 칸
 * @returns 바뀐 칸 목록
 * @example getChangedSlots(data, editedSlots).length; // 2
 */
export const getChangedSlots = (data: TimeTableData, editedSlots: Record<string, SlotEdit>) =>
  Object.values(editedSlots).filter(
    ({ date, startTime, status }) => status !== getOriginalStatus(data, date, startTime),
  );

/**
 * 바꾼 뒤 내 근무가 되는 칸 전체를 구합니다 (보고 있지 않은 주 포함).
 * @param source 시간표 근무 데이터
 * @param changedSlots 바뀐 칸 목록
 * @returns 근무 칸 목록
 * @example getWorkingSlots(source, changedSlots);
 */
export const getWorkingSlots = (source: TimeTableSource, changedSlots: SlotEdit[]) => {
  const changedKeys = new Set(
    changedSlots.map(({ date, startTime }) => createSlotKey(date, startTime)),
  );
  const originalSlots = [...source.mySlotKeys]
    .filter((key) => !changedKeys.has(key))
    .map((key) => ({ date: key.slice(0, 10), startTime: key.slice(11) }));

  return [...originalSlots, ...changedSlots.filter(({ status }) => checkWorkingStatus(status))];
};

/**
 * 보고 있는 주와 그 주가 속한 달의 근무 시간을 셉니다 (30분 칸은 0.5시간).
 * 표는 앞뒤 달 날짜도 보여 주므로 달 근무 시간은 그 달 날짜만 셉니다.
 * @param weekSlots 보고 있는 주의 칸
 * @param workingSlots 바꾼 뒤의 근무 칸 전체
 * @param dates 보고 있는 주의 월~금 날짜
 * @returns 주·달 근무 시간
 * @example countWorkingHours(weekSlots, workingSlots, tableWeek.dates); // { week: 6, month: 30 }
 */
export const countWorkingHours = (
  weekSlots: SlotEdit[][],
  workingSlots: { date: string }[],
  dates: Date[],
) => {
  const { year, month } = getMonthWeekInfo(dates[0] ?? new Date());
  const monthPrefix = `${year}-${formatNumber(month)}-`;

  return {
    week: weekSlots.flat().filter(({ status }) => checkWorkingStatus(status)).length * SLOT_HOURS,
    month: workingSlots.filter(({ date }) => date.startsWith(monthPrefix)).length * SLOT_HOURS,
  };
};

/**
 * 바꾼 칸이 있는 날 중 1회 최소 근무 시간보다 짧은 근무가 생긴 날짜를 찾습니다.
 * 바꾼 뒤의 근무 칸을 이어진 구간으로 묶어서 짧은 구간을 찾습니다 (신청 불가·빈 칸에서 구간이 끊긴다).
 * @param workingSlots 바꾼 뒤의 근무 칸 전체
 * @param changedSlots 바뀐 칸 목록
 * @returns 날짜 목록 ('YYYY-MM-DD', 오름차순)
 * @example getShortShiftDates(workingSlots, changedSlots); // ['2026-12-02']
 */
export const getShortShiftDates = (
  workingSlots: { date: string; startTime: string }[],
  changedSlots: SlotEdit[],
) => {
  const changedDates = new Set(changedSlots.map(({ date }) => date));
  const shortRanges = mergeSlotsToRanges(
    workingSlots.filter(({ date }) => changedDates.has(date)),
  ).filter(
    ({ start, end }) =>
      convertTimeToMinutes(end) - convertTimeToMinutes(start) <
      MIN_WORK_HOURS_PER_SHIFT * MINUTES_PER_HOUR,
  );

  return [...new Set(shortRanges.map(({ date }) => toISO(date)))];
};

/**
 * 칸의 인원을 셉니다. 서버 인원에서 원래 내 몫을 빼고, 바꾼 뒤 내가 근무하면 다시 더합니다.
 * @param source 시간표 근무 데이터
 * @param slot 칸
 * @returns 인원
 * @example getOccupancyCount(source, slot); // 3
 */
export const getOccupancyCount = (
  source: TimeTableSource,
  { date, startTime, status }: SlotEdit,
) => {
  const key = createSlotKey(date, startTime);
  const othersCount =
    (source.workersBySlot[key]?.length ?? 0) - (source.mySlotKeys.has(key) ? 1 : 0);

  return othersCount + (checkWorkingStatus(status) ? 1 : 0);
};

/**
 * 보기 전용 시간표(이번 달 근로 시간표)의 요일·칸과 근무 시간을 만듭니다.
 * @param data 시간표 데이터
 * @param dates 보고 있는 주의 월~금 날짜
 * @returns 요일·칸·근무 시간
 * @example createReadTimeTable(data, tableWeek.dates).hourCount.week; // 6
 */
export const createReadTimeTable = (data: TimeTableData, dates: Date[]) => {
  const weekSlots = getWeekSlots(data, {}, dates);
  const cells: TimeTableCell[][] = weekSlots.map((daySlots) =>
    daySlots.map(({ date, startTime, status }) => ({
      key: createSlotKey(date, startTime),
      mode: TIME_TABLE_MODE.READ,
      status,
    })),
  );

  return {
    days: createTimeTableDays(dates),
    cells,
    hourCount: countWorkingHours(weekSlots, getWorkingSlots(data.source, []), dates),
  };
};
