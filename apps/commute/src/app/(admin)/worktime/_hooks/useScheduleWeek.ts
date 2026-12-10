import { useReducer, useState } from 'react';
import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import { checkHoliday } from '@/shared/utils/calendar';
import { checkUnavailableSlot } from '@/shared/utils/slot';

import type { ScheduleCell, ScheduleCellWorker, ScheduleDay } from '../_types/schedule';
import {
  getCurrentMonthKey,
  parseMonthKey,
  shiftMonthKey,
  toMonthKey,
} from '../../_utils/monthKey';
import { getWeekDays, getWeekRange, getWeekStartKey, shiftWeek } from '../../_utils/weekKey';
import { getWorkApplication } from '../../_apis/workApplications';
import {
  createWorkSchedule,
  deleteWorkSchedule,
  getWorkSchedules,
} from '../../_apis/workSchedules';

// 보고 있는 주(월~금)의 30분 단위 근무 칸. 다음 달까지 넘겨 볼 수 있고, 다음 달 근로신청 상태로 고칠 수 있는 날을 정한다
export default function useScheduleWeek() {
  const [weekStartKey, setWeekStartKey] = useState(() => getWeekStartKey(new Date()));
  // 넣고 뺀 뒤 시간표를 다시 불러온다
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const monthKey = getCurrentMonthKey();

  const nextMonthKey = shiftMonthKey(monthKey, 1);
  const nextMonthApplication = getWorkApplication(parseMonthKey(nextMonthKey));
  // 다음 달은 근로신청을 열고 학생 신청 기간이 끝나야 고칠 수 있다 (보기는 늘 된다)
  const isNextMonthEditable =
    nextMonthApplication.isConfigured && nextMonthApplication.applicationStatus !== 'OPEN';
  const lastEditableMonthKey = isNextMonthEditable ? nextMonthKey : monthKey;
  const lastWeekStartKey = getMonthLastWeekStartKey(nextMonthKey);

  const weekDays = getWeekDays(weekStartKey);
  const response = getWorkSchedules(getWeekRange(weekStartKey));
  const days: ScheduleDay[] = weekDays.map((day, index) => {
    const settings = getWorkApplication(parseMonthKey(toMonthKey(day.dateKey))).settings;
    const unavailableTimeRanges = settings?.unavailableTimeRanges ?? [];

    return {
      ...day,
      // 공휴일, 그 달 근무 불가 날짜
      isBlocked:
        checkHoliday(day.dateKey) ||
        (settings?.unavailableDates ?? []).some((date) => toISO(date) === day.dateKey),
      // 아직 열지 않았거나 학생 신청을 받는 중인 달은 근무자만 보여 주고 고칠 수 없다
      isEditable: toMonthKey(day.dateKey) <= lastEditableMonthKey,
      cells: (response.days[index]?.slots ?? []).map(({ start, end, users }) => ({
        dateKey: day.dateKey,
        start,
        end,
        users,
        isUnavailable: checkUnavailableSlot(start, unavailableTimeRanges),
      })),
    };
  });

  const handleWorkerAdd = (cell: ScheduleCell, worker: ScheduleCellWorker) => {
    createWorkSchedule({
      memberId: worker.userId,
      date: parseISO(cell.dateKey),
      startTime: cell.start,
      endTime: cell.end,
    });
    refresh();
  };

  const handleWorkerRemove = (scheduleId: number) => {
    deleteWorkSchedule({ scheduleId });
    refresh();
  };

  return {
    weekNavigation: {
      weekStartKey,
      canMoveNext: weekStartKey < lastWeekStartKey,
      onWeekMove: (delta: number) => setWeekStartKey((prev) => shiftWeek(prev, delta)),
    },
    days,
    maxConcurrentWorkers: response.maxConcurrentWorkers,
    nextMonthApplication,
    handleWorkerAdd,
    handleWorkerRemove,
  };
}
// 그 달 말일이 든 주의 월요일. 말일이 주말이어도 그 주 월요일이라 마지막 평일의 주가 된다
const getMonthLastWeekStartKey = (monthKey: string) => {
  const { year, month } = parseMonthKey(monthKey);
  return getWeekStartKey(new Date(year, month, 0));
};
