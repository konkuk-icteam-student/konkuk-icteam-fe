import { useMemo, useState } from 'react';
import { addMonths, startOfMonth } from '@konkuk-icteam-fe/design-system/date';
import { getMyWorkChangeRequests } from '@/shared/apis/student/workChangeRequests';
import { formatDateRange } from '@/shared/utils/formatDate';

// 고른 달에 내가 보낸 근무 변경 요청. 처음에는 이번 달을 보여 준다
export const useRequestHistory = () => {
  const [thisMonth] = useState(() => startOfMonth(new Date()));
  const [viewMonth, setViewMonth] = useState(thisMonth);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth() + 1;
  const { startDate, endDate, counts, requests } = useMemo(
    () => getMyWorkChangeRequests({ year, month }),
    [year, month],
  );

  return {
    monthLabel: `${year}년 ${month}월`,
    periodLabel: formatDateRange(startDate, endDate),
    counts,
    requests,
    // 달은 요청한 날짜로 세므로, 아직 오지 않은 달에는 요청이 있을 수 없다
    canMoveNext: viewMonth < thisMonth,
    handlePrevMonth: () => setViewMonth((prev) => addMonths(prev, -1)),
    handleNextMonth: () => setViewMonth((prev) => addMonths(prev, 1)),
  };
};
