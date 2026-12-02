import { useState } from 'react';
import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import { clockIn, getMyWorkShifts, type WorkShift } from '@/app/(student)/_apis/workShifts';
import useCurrentTime from '@/shared/hooks/useCurrentTime';
import { convertTimeToMinutes } from '@/shared/utils/time';
import { WORK_STATUS } from '@/shared/constants/workStatus';
import type { WorkShiftView } from '../_types/workShift';

// 근무 시작 앞뒤로 출근할 수 있는 시간(분)
const CLOCK_IN_WINDOW_MINUTES = 10;

// 고른 날의 내 근무와 출근 상태를 관리한다
export const useAttendance = (selectedDate: string) => {
  const currentDate = useCurrentTime();
  // 출근한 시각 (근무 일정 id → 출근 시각).
  const [checkInTimes, setCheckInTimes] = useState<Record<number, Date>>({});

  const { schedules } = getMyWorkShifts({ date: parseISO(selectedDate) });

  const isToday = selectedDate === toISO(currentDate);
  const nowMinutes = currentDate.getHours() * 60 + currentDate.getMinutes();

  // 출근은 오늘 근무에만, 시작 10분 전부터 시작 10분 뒤까지 할 수 있다
  const shifts: WorkShiftView[] = schedules.map((schedule) => {
    const checkInTime = checkInTimes[schedule.scheduleId];
    const shift: WorkShift = checkInTime
      ? { ...schedule, checkedIn: true, checkInTime, workStatusCode: WORK_STATUS.WORKING }
      : schedule;
    const minutesFromStart = nowMinutes - convertTimeToMinutes(shift.start);

    return {
      ...shift,
      canClockIn:
        isToday &&
        !shift.checkedIn &&
        minutesFromStart >= -CLOCK_IN_WINDOW_MINUTES &&
        minutesFromStart < CLOCK_IN_WINDOW_MINUTES,
    };
  });

  const handleClockIn = (shift: WorkShift) => {
    const { scheduleId, checkInTime } = clockIn({ scheduleId: shift.scheduleId });

    setCheckInTimes((prev) => ({ ...prev, [scheduleId]: checkInTime }));
  };

  const currentShift =
    shifts.find(
      (shift) =>
        shift.workStatusCode !== WORK_STATUS.DONE && shift.workStatusCode !== WORK_STATUS.ABSENT,
    ) ?? shifts.at(-1);

  return { shifts, currentShift, handleClockIn };
};
