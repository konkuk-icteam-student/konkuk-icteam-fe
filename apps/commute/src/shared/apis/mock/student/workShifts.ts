import { toISO } from '@konkuk-icteam-fe/design-system/date';
import { getMonthDates } from '@/shared/utils/calendar';
import { convertMinutesToTime, convertTimeToMinutes } from '@/shared/utils/time';
import type { ApiJson } from '../../common';
import type { TodoPeriod } from '../../student/todos';
import { WORK_STATUS, type WorkStatusCode } from '@/shared/constants/workStatus';
import type { WorkShift } from '../../student/workShifts';
import { getMyDaySlotsMock } from './workSchedules';

// 출근 체크한 시각 (근무 일정 id → YYYY-MM-DDTHH:mm:ss). 새로 고침하면 처음으로 돌아간다
const CHECKED_IN_AT: Record<number, string> = {};

const NOON = '12:00';

const SHIFT_LABEL: Record<TodoPeriod, string> = {
  MORNING: '오전 근무',
  AFTERNOON: '오후 근무',
};

const getNowTime = (now: Date) => now.toTimeString().slice(0, 5);

// 근무 시작 후 이 시간(분)이 지나도록 출근하지 않으면 결근이다
const ABSENT_AFTER_MINUTES = 10;

/**
 * 근무 상태를 정합니다 (API 명세의 workStatusCode 판단 기준).
 * 출근했으면 끝나기 전엔 근무중·끝나면 완료, 출근하지 않았으면 시작 10분이 지나면 결근·그 전엔 예정입니다.
 * @param shift 근무 구간과 출근 시각
 * @param shift.dateKey 날짜 (YYYY-MM-DD)
 * @param shift.start 시작 시각 (HH:mm)
 * @param shift.end 끝 시각 (HH:mm)
 * @param shift.checkInTime 출근 시각 (없으면 null)
 * @param now 기준 시각
 * @returns 근무 상태 코드
 * @example getWorkStatusCode({ dateKey: '2026-10-20', start: '09:00', end: '12:00', checkInTime: null }, new Date()); // 'WK04'
 */
const getWorkStatusCode = (
  {
    dateKey,
    start,
    end,
    checkInTime,
  }: { dateKey: string; start: string; end: string; checkInTime: string | null },
  now: Date,
): WorkStatusCode => {
  const nowKey = `${toISO(now)} ${getNowTime(now)}`;

  if (checkInTime) {
    return `${dateKey} ${end}` <= nowKey ? WORK_STATUS.DONE : WORK_STATUS.WORKING;
  }

  const absentTime = convertMinutesToTime(convertTimeToMinutes(start) + ABSENT_AFTER_MINUTES);

  return `${dateKey} ${absentTime}` <= nowKey ? WORK_STATUS.ABSENT : WORK_STATUS.SCHEDULED;
};

/**
 * 그날 내 근무 목업을 만듭니다. 서버처럼 내가 배치된 칸 중 이어진 칸끼리 근무 한 건으로 묶고,
 * 정오를 넘어가면 오전·오후로 끊습니다. 지난 날 근무는 시작 시각에 출근한 것으로 둡니다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @returns 근무 JSON (시작 시각 순)
 * @example getMyWorkShiftsMock('2026-10-27');
 */
export const getMyWorkShiftsMock = (dateKey: string): ApiJson<WorkShift>[] => {
  const now = new Date();
  const isPastDate = dateKey < toISO(now);
  const slots = getMyDaySlotsMock(dateKey);
  const getPeriod = (start: string): TodoPeriod => (start < NOON ? 'MORNING' : 'AFTERNOON');

  // 앞 칸 끝과 이 칸 시작이 같고 같은 오전·오후면 앞 근무에 잇는다
  const groups = slots.reduce<(typeof slots)[]>((result, slot) => {
    const lastGroup = result.at(-1);
    const lastSlot = lastGroup?.at(-1);

    if (
      lastGroup &&
      lastSlot?.end === slot.start &&
      getPeriod(lastSlot.start) === getPeriod(slot.start)
    ) {
      return [...result.slice(0, -1), [...lastGroup, slot]];
    }

    return [...result, [slot]];
  }, []);

  return groups.flatMap((groupSlots) => {
    const first = groupSlots[0];
    const last = groupSlots.at(-1);
    if (!first || !last) return [];

    const checkInTime =
      CHECKED_IN_AT[first.scheduleId] ?? (isPastDate ? `${dateKey}T${first.start}:00` : null);

    return [
      {
        // 서버는 근무마다 일정 id 하나를 준다. 목업은 첫 칸의 배치 id를 쓴다
        scheduleId: first.scheduleId,
        label: SHIFT_LABEL[getPeriod(first.start)],
        start: first.start,
        end: last.end,
        workStatusCode: getWorkStatusCode(
          { dateKey, start: first.start, end: last.end, checkInTime },
          now,
        ),
        checkedIn: checkInTime !== null,
        checkInTime,
      },
    ];
  });
};

/**
 * 그 달 내 근무가 있는 날짜 목업을 얻습니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 근무가 있는 날짜 (YYYY-MM-DD)
 * @example getMyWorkDatesMock(2026, 10);
 */
export const getMyWorkDatesMock = (year: number, month: number) =>
  getMonthDates(new Date(year, month - 1, 1)).filter(
    (dateKey) => getMyDaySlotsMock(dateKey).length > 0,
  );

/**
 * 출근 목업. 오늘 근무 일정에 지금 시각으로 출근을 기록합니다.
 * @param scheduleId 근무 일정 id
 * @returns 일정 id와 출근 시각 JSON
 * @example clockInMock(9202612020900);
 */
export const clockInMock = (scheduleId: number) => {
  const now = new Date();
  const todayKey = toISO(now);
  const shift = getMyWorkShiftsMock(todayKey).find((item) => item.scheduleId === scheduleId);
  if (!shift) throw new Error('오늘 예정된 근무가 없습니다.');

  const checkInTime = `${todayKey}T${now.toTimeString().slice(0, 8)}`;
  CHECKED_IN_AT[scheduleId] = checkInTime;

  return { scheduleId, checkInTime };
};
