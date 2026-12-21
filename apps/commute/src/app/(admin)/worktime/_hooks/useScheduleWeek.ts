import { useState } from 'react';
import { addMonths, parseISO, startOfMonth, toISO } from '@konkuk-icteam-fe/design-system/date';
import { checkHoliday } from '@/shared/utils/calendar';
import { formatMonthDay } from '@/shared/utils/formatDate';
import { checkUnavailableSlot } from '@/shared/utils/slot';
import { getWorkApplication } from '@/shared/apis/admin/workApplications';
import { getWorkSchedules } from '@/shared/apis/admin/workSchedules';
import {
  getMonthLastWeekStartKey,
  getWeekDays,
  getWeekRange,
  getWeekStartKey,
  shiftWeek,
} from '../../_utils/weekKey';
import toYearMonth from '../../_utils/yearMonth';
import type { ScheduleDay } from '../_types/schedule';

// 보고 있는 주(월~금)의 30분 단위 근무 칸. 서버에 있는 근무만 다루고, 아직 보내지 않은 수정은 편집 쪽에서 얹는다.
// 다음 달까지 넘겨 볼 수 있고, 다음 달 근로신청 상태로 고칠 수 있는 날을 정한다
export default function useScheduleWeek() {
  const [weekStartKey, setWeekStartKey] = useState(() => getWeekStartKey(new Date()));
  // 이번 달과 다음 달. 둘 다 그 달 1일이다
  const currentMonth = startOfMonth(new Date());
  const nextMonth = addMonths(currentMonth, 1);
  const nextMonthApplication = getWorkApplication(toYearMonth(nextMonth));
  // 다음 달은 근로신청을 열고 학생 신청 기간이 끝나야 고칠 수 있다 (보기는 늘 된다)
  const isNextMonthEditable =
    nextMonthApplication.isConfigured && nextMonthApplication.applicationStatus !== 'OPEN';
  const lastEditableMonth = isNextMonthEditable ? nextMonth : currentMonth;

  const { maxConcurrentWorkers, days: scheduleDays } = getWorkSchedules(getWeekRange(weekStartKey));
  const days: ScheduleDay[] = getWeekDays(weekStartKey).map((day, index) => {
    const date = parseISO(day.dateKey);
    const { settings } = getWorkApplication(toYearMonth(date));
    const unavailableTimeRanges = settings?.unavailableTimeRanges ?? [];

    return {
      ...day,
      // 공휴일, 그 달 근무 불가 날짜
      isBlocked:
        checkHoliday(day.dateKey) ||
        (settings?.unavailableDates ?? []).some((date) => toISO(date) === day.dateKey),
      // 아직 열지 않았거나 학생 신청을 받는 중인 달은 근무자만 보여 주고 고칠 수 없다
      isEditable: startOfMonth(date) <= lastEditableMonth,
      cells: (scheduleDays[index]?.slots ?? []).map(({ start, end, users }) => ({
        dateKey: day.dateKey,
        start,
        end,
        users,
        isUnavailable: checkUnavailableSlot(start, unavailableTimeRanges),
      })),
    };
  });

  // 다음 달이 학생 신청을 받는 중이면 그 달은 못 고친다고 알린다
  const { month, settings, applicationStatus } = nextMonthApplication;
  const applicationNotice =
    settings && applicationStatus === 'OPEN'
      ? `${month}월은 학생 신청을 받는 중이에요 (~${formatMonthDay(settings.applyEndAt)}). 신청이 끝나기 전까지는 ${month}월 근무를 고칠 수 없어요.`
      : null;

  return {
    weekStartKey,
    canMoveNext: weekStartKey < getMonthLastWeekStartKey(nextMonth),
    moveWeek: (delta: number) => setWeekStartKey((prev) => shiftWeek(prev, delta)),
    days,
    maxConcurrentWorkers,
    applicationNotice,
  };
}
