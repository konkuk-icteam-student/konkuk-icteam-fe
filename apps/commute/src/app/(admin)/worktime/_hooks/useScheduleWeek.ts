import { useReducer, useState } from 'react';
import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import { checkHoliday } from '@/shared/utils/calendar';
import { checkUnavailableSlot } from '@/shared/utils/slot';
import { getWorkApplication } from '../../_apis/workApplications';
import {
  createWorkSchedule,
  deleteWorkSchedule,
  getWorkSchedules,
} from '../../_apis/workSchedules';
import { getMonthLastWeekStartKey } from '../../_utils/viewableWeeks';
import { getWeekDays, getWeekStartKey, shiftWeek } from '../../_utils/weekKey';
import { getCurrentMonthKey, parseMonthKey, shiftMonthKey } from '../../_utils/monthKey';
import type { ScheduleCell, ScheduleCellWorker, ScheduleDay } from '../_types/schedule';

// 날짜가 든 달의 근로신청 설정
const getMonthSettings = (dateKey: string) =>
  getWorkApplication(parseMonthKey(dateKey.slice(0, 7))).settings;

// 보고 있는 주(월~금)의 30분 단위 근무 칸. 다음 달까지 넘겨 볼 수 있고, 다음 달 근로신청 상태로 고칠 수 있는 날을 정한다
export const useScheduleWeek = () => {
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
  const response = getWorkSchedules({
    startDate: parseISO(weekStartKey),
    endDate: parseISO(weekDays[weekDays.length - 1]?.dateKey ?? weekStartKey),
  });
  const days: ScheduleDay[] = weekDays.map((day, index) => {
    const settings = getMonthSettings(day.dateKey);
    const unavailableTimeRanges = settings?.unavailableTimeRanges ?? [];

    return {
      ...day,
      // 공휴일, 그 달 근무 불가 날짜
      isBlocked:
        checkHoliday(day.dateKey) ||
        (settings?.unavailableDates ?? []).some((date) => toISO(date) === day.dateKey),
      // 아직 열지 않았거나 학생 신청을 받는 중인 달은 근무자만 보여 주고 고칠 수 없다
      isEditable: day.dateKey.slice(0, 7) <= lastEditableMonthKey,
      cells: (response.days[index]?.slots ?? []).map(({ start, end, users }) => ({
        dateKey: day.dateKey,
        start,
        end,
        users,
        isUnavailable: checkUnavailableSlot(start, unavailableTimeRanges),
      })),
    };
  });

  // 막힌 칸엔 추가 버튼이 없고, 이미 있는 사람은 검색 목록에서 빠져 있어서 따로 막지 않는다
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
    weekStartKey,
    canMoveNext: weekStartKey < lastWeekStartKey,
    days,
    maxConcurrentWorkers: response.maxConcurrentWorkers,
    nextMonthApplication,
    handleWorkerAdd,
    handleWorkerRemove,
    handleWeekMove: (delta: number) => setWeekStartKey((prev) => shiftWeek(prev, delta)),
  };
};
