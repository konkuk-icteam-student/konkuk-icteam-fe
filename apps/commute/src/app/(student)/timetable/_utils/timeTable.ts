import { formatNumber, parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';

import type { WorkTimeRange } from '@/app/(student)/_apis/common';
import type { TimeTableData } from '@/app/(student)/_apis/timeTable';
import { SLOT_MINUTES } from '@/shared/constants/slot';
import { SLOT_STATUS, type SlotStatus } from '@/shared/constants/slotStatus';
import { TIME_TABLE_MODE, type TimeTableCell, type TimeTableDay } from '@/shared/ui';
import { formatMonthDay, formatWeekday } from '@/shared/utils/formatDate';
import { checkHoliday } from '@/shared/utils/calendar';
import { createSlotKey } from '@/shared/utils/slot';
import { convertMinutesToTime, convertTimeToMinutes, MINUTES_PER_HOUR } from '@/shared/utils/time';

// 30분 칸 하나의 시간 (0.5시간)
const SLOT_HOURS = SLOT_MINUTES / MINUTES_PER_HOUR;

// 근무로 치는 상태인지. 삭제 예정은 빠질 칸이라 넣지 않는다
export const checkWorkingStatus = (status: SlotStatus) =>
  status === SLOT_STATUS.MY_SCHEDULE || status === SLOT_STATUS.PENDING_ADD;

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
 * 칸 목록에서 보고 있는 주의 칸만 요일별로 나눕니다.
 * @param slots 칸 목록
 * @param dates 월~금 날짜
 * @returns 요일별 칸 목록
 * @example getWeekSlots(data.slots, tableWeek.dates)[0][0].start; // '09:00'
 */
export const getWeekSlots = <T extends { date: string }>(slots: T[], dates: Date[]) =>
  dates.map(toISO).map((dateKey) => slots.filter(({ date }) => date === dateKey));

/**
 * 날짜 → 시각 순으로 정렬된 칸을 이어진 근무 구간으로 묶습니다. 같은 날이고 앞 구간이 끝나는 시각에 시작하면 앞 구간을 늘립니다.
 * @param slots 정렬된 칸 목록
 * @returns 근무 구간 목록
 * @example toRanges([{ date: '2026-12-03', start: '09:00' }, { date: '2026-12-03', start: '09:30' }]); // [{ date: Date(2026-12-03), start: '09:00', end: '10:00' }]
 */
export const toRanges = (slots: { date: string; start: string }[]) =>
  slots.reduce<WorkTimeRange[]>((ranges, { date, start }) => {
    const lastRange = ranges.at(-1);
    const end = convertMinutesToTime(convertTimeToMinutes(start) + SLOT_MINUTES);

    return lastRange && toISO(lastRange.date) === date && lastRange.end === start
      ? [...ranges.slice(0, -1), { ...lastRange, end }]
      : [...ranges, { date: parseISO(date), start, end }];
  }, []);

/**
 * 표에서 막는 날짜인지 확인합니다. 달이 걸친 주에 나오는 다른 달 날짜와 공휴일은 누를 수 없습니다.
 * 칸 상태는 그대로 두어 다른 달 날짜의 근무도 주 근무시간에 넣습니다.
 * @param data 시간표 데이터
 * @param date 날짜 (YYYY-MM-DD)
 * @returns 막는 날짜면 true
 * @example checkBlockedDate(data, '2026-11-30'); // true (12월 시간표)
 */
export const checkBlockedDate = ({ year, month }: TimeTableData, date: string) =>
  !date.startsWith(`${year}-${formatNumber(month)}-`) || checkHoliday(date);

/**
 * 칸이 표에 어떻게 보일지 정합니다 (조회·수정 요청·신청 공통).
 * 지난 칸·다른 달·공휴일 칸은 신청 불가처럼 보여 주고, 이미 보낸 요청이 승인을 기다리는 칸은 점선으로 구분합니다.
 * @param data 시간표 데이터
 * @param slot 칸 (지금 상태와 서버가 준 처음 상태)
 * @param isPast 지난 칸이라 막는지
 * @returns 표에 넘길 상태·승인 대기 여부
 * @example getCellDisplay(data, { date: '2026-11-30', status: 'EMPTY', originalStatus: 'EMPTY' }).status; // 'UNAVAILABLE'
 */
export const getCellDisplay = (
  data: TimeTableData,
  slot: { date: string; status: SlotStatus; originalStatus: SlotStatus },
  isPast = false,
) => ({
  status: isPast || checkBlockedDate(data, slot.date) ? SLOT_STATUS.UNAVAILABLE : slot.status,
  // 서버가 처음부터 추가·삭제 예정으로 준 칸은 이미 보낸 요청이 승인을 기다리는 칸이다
  isRequested:
    slot.originalStatus === SLOT_STATUS.PENDING_ADD ||
    slot.originalStatus === SLOT_STATUS.PENDING_DELETE,
});

/**
 * 보고 있는 주와 시간표 달의 근무 시간을 count
 * 주는 표에서 막은 다른 달 날짜의 근무까지 넣고, 달은 그 달 날짜만 셉니다.
 * @param data 시간표 데이터
 * @param slots 칸 목록 (근무 상태인 칸만 셉니다)
 * @param dates 보고 있는 주의 월~금 날짜
 * @returns 주·달 근무 시간
 * @example countWorkingHours(data, slots, tableWeek.dates); // { week: 6, month: 30 }
 */
export const countWorkingHours = (
  { year, month }: TimeTableData,
  slots: { date: string; status: SlotStatus }[],
  dates: Date[],
) => {
  const workingSlots = slots.filter(({ status }) => checkWorkingStatus(status));
  const weekDateKeys = new Set(dates.map(toISO));
  const monthPrefix = `${year}-${formatNumber(month)}-`;

  return {
    week: workingSlots.filter(({ date }) => weekDateKeys.has(date)).length * SLOT_HOURS,
    month: workingSlots.filter(({ date }) => date.startsWith(monthPrefix)).length * SLOT_HOURS,
  };
};

/**
 * 보기 전용 시간표
 * @param data 시간표 데이터
 * @param dates 보고 있는 주의 월~금 날짜
 * @returns 요일·칸·근무 시간
 * @example createReadTimeTable(data, tableWeek.dates).hourCount.week; // 6
 */
export const createReadTimeTable = (data: TimeTableData, dates: Date[]) => ({
  days: createTimeTableDays(dates),
  cells: getWeekSlots(data.slots, dates).map((daySlots): TimeTableCell[] =>
    daySlots.map((slot) => ({
      key: createSlotKey(slot.date, slot.start),
      mode: TIME_TABLE_MODE.READ,
      ...getCellDisplay(data, { ...slot, originalStatus: slot.status }),
    })),
  ),
  hourCount: countWorkingHours(data, data.slots, dates),
});
