import { useMemo, useState } from 'react';
import { daysInMonth, startOfMonth } from '@konkuk-icteam-fe/design-system/date';
import { getWorkerShifts } from '@/shared/apis/admin/workers';
import { createAttendanceSummary, createLateRecords } from '@/shared/utils/workerShift';

// 이번 달 근태 요약과 지각 기록
export default function useMonthlyAttendance(userId: number) {
  // 상세보기를 연 순간을 기준으로 끝난 근무·결근을 가른다
  const [now] = useState(() => new Date());

  return useMemo(() => {
    const { shifts } = getWorkerShifts({
      userId,
      startDate: startOfMonth(now),
      endDate: new Date(now.getFullYear(), now.getMonth(), daysInMonth(now)),
    });

    return {
      summary: createAttendanceSummary(shifts, now),
      lateRecords: createLateRecords(shifts),
    };
  }, [userId, now]);
}
