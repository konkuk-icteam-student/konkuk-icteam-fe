import { useState } from 'react';
import { getApplyPeriod } from '@/app/(student)/_apis/workSchedules';
import { getNextYearMonth } from '@/shared/utils/calendar';

// 다음 달 근로 신청 기간. 관리자가 신청을 열면 그 기간 안에서 신청하고 마감 전까지 바꿀 수 있다
// 기간은 화면에 들어올 때 한 번만 불러온다
export const useApplyPeriod = () => {
  const [{ year, month, period }] = useState(() => {
    const nextMonth = getNextYearMonth(new Date());

    return { ...nextMonth, period: getApplyPeriod(nextMonth) };
  });

  return {
    year,
    month,
    isApplyOpen: period.isApplyAvailable,
    // 신청 마감 날짜. 신청을 열지 않은 달은 null
    applyEndDate: period.applyEndDate,
  };
};
