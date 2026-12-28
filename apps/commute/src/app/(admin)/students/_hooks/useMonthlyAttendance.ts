import { useMemo, useState } from 'react';
import { daysInMonth, startOfMonth } from '@konkuk-icteam-fe/design-system/date';
import { getWorkerShifts } from '@/shared/apis/admin/workers';
import { createAttendanceSummary, createLateRecords } from '@/shared/utils/workerShift';

// 이번 달 근태 요약과 지각 기록
export default function useMonthlyAttendance(userId: number) {
  // 상세보기를 연 순간이 속한 달을 본다
  const [now] = useState(() => new Date());

  return useMemo(() => {
    const { shifts } = getWorkerShifts({
      userId,
      startDate: startOfMonth(now),
      endDate: new Date(now.getFullYear(), now.getMonth(), daysInMonth(now)),
    });

    return {
      summary: createAttendanceSummary(shifts),
      lateRecords: createLateRecords(shifts),
    };
  }, [userId, now]);
}
