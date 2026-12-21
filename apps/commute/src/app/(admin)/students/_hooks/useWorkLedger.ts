import { useMemo, useState } from 'react';
import { addMonths, daysInMonth, startOfMonth } from '@konkuk-icteam-fe/design-system/date';
import { getWorkApplication } from '@/shared/apis/admin/workApplications';
import { getWorkerDetail, getWorkerShifts, type Worker } from '@/shared/apis/admin/workers';
import { createWorkLedgerRows, getTotalWorkedMinutes } from '@/shared/utils/workerShift';
import toYearMonth from '../../_utils/yearMonth';

// 카드 숫자는 상세 API에서, 근로대장 표는 상세 API에 없어서 근무 구간에서 만든다
export default function useWorkLedger({
  userId,
  workStartDate,
}: Pick<Worker, 'userId' | 'workStartDate'>) {
  // 상세보기를 연 순간을 기준으로 끝난 근무를 가른다
  const [now] = useState(() => new Date());
  const [monthOffset, setMonthOffset] = useState(0);

  const currentMonth = startOfMonth(now);
  const workStartMonth = startOfMonth(workStartDate);
  // 근로 시작 달부터 이번 달까지 넘길 수 있다. 근로 시작 달이 이번 달보다 뒤면 이번 달만 본다
  const minMonthOffset = Math.min(
    (workStartMonth.getFullYear() - currentMonth.getFullYear()) * 12 +
      workStartMonth.getMonth() -
      currentMonth.getMonth(),
    0,
  );
  const viewMonth = addMonths(currentMonth, monthOffset);
  const isCurrentMonth = monthOffset === 0;

  const ledger = useMemo(() => {
    const month = addMonths(startOfMonth(now), monthOffset);
    const lastDate = new Date(month.getFullYear(), month.getMonth(), daysInMonth(month));
    // 이번 달은 오늘까지(이번 주·이번 달 누적), 지난달은 그 달 마지막 날까지(그 달 누적) 센다
    const record = getWorkerDetail({ userId, date: monthOffset === 0 ? now : lastDate });
    const { shifts } = getWorkerShifts({ userId, startDate: month, endDate: lastDate });
    const rows = createWorkLedgerRows(shifts, now);

    return {
      rows,
      // 근무 완료 건만 싣기 때문에 표의 월 총 근로시간은 그 달 누적 근무시간과 같아야 한다
      totalWorkedMinutes: getTotalWorkedMinutes(rows),
      monthlyWorkedMinutes: record.monthlyWorkedMinutes,
      monthlyLimitMinutes: record.monthlyLimitMinutes,
      weeklyWorkedMinutes: record.weeklyWorkedMinutes,
      weeklyLimitMinutes: record.weeklyLimitMinutes,
      // 그 달 근로신청에서 정한 근무 불가 시간대(기본은 점심시간)를 휴게 시간으로 보여 준다
      breakTimeRanges: getWorkApplication(toYearMonth(month)).settings?.unavailableTimeRanges ?? [],
    };
  }, [userId, monthOffset, now]);

  const handleMonthMove = (delta: number) => {
    setMonthOffset((previous) => Math.min(Math.max(previous + delta, minMonthOffset), 0));
  };

  return {
    ...toYearMonth(viewMonth),
    isCurrentMonth,
    isPrevMonthDisabled: monthOffset <= minMonthOffset,
    isNextMonthDisabled: isCurrentMonth,
    ...ledger,
    handleMonthMove,
  };
}
