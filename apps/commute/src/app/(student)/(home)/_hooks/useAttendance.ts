import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import { useState } from 'react';
import { clockIn, getMyWorkShifts, type WorkShift } from '@/app/(student)/_apis/workShifts';
import useCurrentTime from '@/shared/hooks/useCurrentTime';
import { checkClockInAvailable } from '../_utils/checkClockInAvailable';
import type { WorkShiftView } from '../_types';

// 고른 날의 내 근무와 출근 상태를 관리한다
export const useAttendance = (selectedDate: string) => {
  const currentDate = useCurrentTime();
  // 출근 처리로 바뀐 근무 (첫 배치 id → 근무). 다시 조회하지 않고 화면에 바로 반영한다
  const [clockedInShifts, setClockedInShifts] = useState<Record<number, WorkShift>>({});

  const { shifts: responseShifts } = getMyWorkShifts({ date: parseISO(selectedDate) });
  const isToday = selectedDate === toISO(currentDate);

  // 출근은 오늘 근무에만 할 수 있다
  const shifts: WorkShiftView[] = responseShifts.map((responseShift) => {
    const shift = clockedInShifts[responseShift.scheduleIds[0] ?? -1] ?? responseShift;

    return { ...shift, canClockIn: isToday && checkClockInAvailable(shift, currentDate) };
  });

  const handleClockIn = (shift: WorkShift) => {
    const updatedShift = clockIn({ scheduleIds: shift.scheduleIds });

    // 출근한 근무는 checkedInAt이 생겨 출근 버튼이 바로 사라진다
    setClockedInShifts((prev) => ({ ...prev, [shift.scheduleIds[0] ?? -1]: updatedShift }));
  };

  return { shifts, handleClockIn };
};
