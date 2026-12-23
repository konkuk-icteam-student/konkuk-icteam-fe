import { useState } from 'react';
import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import { checkHoliday } from '@/shared/utils/calendar';
import type { WorkChangeRequest } from '@/shared/apis/admin/workChangeRequests';
import { getWorkApplication } from '@/shared/apis/admin/workApplications';
import { getWorkSchedules } from '@/shared/apis/admin/workSchedules';
import {
  getMonthFirstWeekStartKey,
  getMonthLastWeekStartKey,
  getWeekDays,
  getWeekRange,
  getWeekStartKey,
  shiftWeek,
} from '../../_utils/weekKey';
import toYearMonth from '../../_utils/yearMonth';
import type { RequestTimeTableDay } from '../_utils/requestTimeTable';

/**
 * 시간표를 처음 열 주를 얻습니다. 요청이 있으면 가장 이른 근무가 든 주, 없으면 그 달이 이번 달일 때 이번 주, 아니면 그 달 첫 주입니다.
 * @param viewMonth 보고 있는 달 (1일)
 * @param requests 보고 있는 학생의 승인 대기 요청
 * @returns 그 주 월요일 (YYYY-MM-DD)
 * @example getInitialWeekStartKey(new Date(2026, 11, 1), []); // '2026-11-30'
 */
const getInitialWeekStartKey = (viewMonth: Date, requests: WorkChangeRequest[]) => {
  const [earliest] = requests
    .flatMap(({ addSchedules, deleteSchedules }) => [...deleteSchedules, ...addSchedules])
    .map(({ date }) => date)
    .sort((a, b) => a.getTime() - b.getTime());
  if (earliest) return getWeekStartKey(earliest);

  const today = new Date();
  const isCurrentMonth =
    today.getFullYear() === viewMonth.getFullYear() && today.getMonth() === viewMonth.getMonth();

  return isCurrentMonth ? getWeekStartKey(today) : getMonthFirstWeekStartKey(viewMonth);
};

// 수정요청 시간표의 주와 그 주 근무 칸. 주는 보고 있는 달 안에서만 오가고, 달이나 학생이 바뀌면 처음 열 주로 돌아간다.
// 경계 주에서 보고 있는 달이 아닌 날은 근무 불가로 막는다
export default function useRequestTimeTable(
  viewMonth: Date,
  focusedUserId: number | null,
  focusedRequests: WorkChangeRequest[],
) {
  // 마지막으로 주를 옮긴 달·학생과 그때의 주. 지금 보는 달·학생이 그것과 다르면 처음 열 주를 쓴다
  const [movedWeek, setMovedWeek] = useState<{ viewKey: string; weekStartKey: string } | null>(
    null,
  );
  const viewKey = `${toISO(viewMonth)}:${focusedUserId}`;
  const weekStartKey =
    movedWeek?.viewKey === viewKey
      ? movedWeek.weekStartKey
      : getInitialWeekStartKey(viewMonth, focusedRequests);

  const moveWeek = (delta: number) =>
    setMovedWeek({ viewKey, weekStartKey: shiftWeek(weekStartKey, delta) });

  const weekDays = getWeekDays(weekStartKey);
  const { maxConcurrentWorkers, days } = getWorkSchedules(getWeekRange(weekStartKey));
  const { settings } = getWorkApplication(toYearMonth(viewMonth));

  const timeTableDays: RequestTimeTableDay[] = weekDays.map(({ dateKey }, index) => {
    const isOtherMonth = parseISO(dateKey).getMonth() !== viewMonth.getMonth();

    return {
      dateKey,
      slots: days[index]?.slots ?? [],
      isUnavailableDate:
        isOtherMonth ||
        checkHoliday(dateKey) ||
        (settings?.unavailableDates.map(toISO).includes(dateKey) ?? false),
      unavailableTimeRanges: settings?.unavailableTimeRanges ?? [],
    };
  });

  return {
    weekStartKey,
    canMovePrevWeek: weekStartKey > getMonthFirstWeekStartKey(viewMonth),
    canMoveNextWeek: weekStartKey < getMonthLastWeekStartKey(viewMonth),
    moveWeek,
    weekDays,
    maxConcurrentWorkers,
    timeTableDays,
  };
}
