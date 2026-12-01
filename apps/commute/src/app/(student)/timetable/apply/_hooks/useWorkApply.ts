import { useState } from 'react';

import { saveMyWorkApplication } from '@/app/(student)/_apis/workApplications';
import { useApplyPeriod } from '@/shared/hooks/useApplyPeriod';
import { TIME_TABLE_MODE } from '@/shared/ui';
import { getFirstWeekMonday } from '@/shared/utils/week';

import { useTimeTable, useTimeTableWeek } from '../../_hooks';
import { createApplySource } from '../../_lib/createTimeTableSource';
import { mergeSlotsToRanges } from '../../_utils/timeTable';

type UseWorkApplyParams = {
  // 막힌 칸을 눌렀을 때 왜 막혔는지 알려 줄 함수
  onBlockedClick: (message: string) => void;
};

// 근로시간 신청 로직. 다음 달 근무 칸을 골라 한 번에 신청하고, 마감일까지는 다시 들어와 바꿀 수 있다
export const useWorkApply = ({ onBlockedClick }: UseWorkApplyParams) => {
  const applyPeriod = useApplyPeriod();
  const { year, month, settings } = applyPeriod;
  // 다음 달 1주차 월요일. 주차 이동이 다음 달 안에서만 되도록 이 날짜를 기준으로 삼는다.
  const [baseDate] = useState(() => getFirstWeekMonday(year, month));
  const tableWeek = useTimeTableWeek(baseDate);
  // 다음 달 내가 신청해 둔 근무와 팀 신청 인원.
  // 새로고침하면 다시 불러온다 (고른 칸은 useTimeTable이 들고 있어 그대로 남는다)
  const loadSource = () =>
    createApplySource({
      year,
      month,
      maxConcurrentWorkers: settings?.maxConcurrentWorkers ?? 0,
    });
  const [source, setSource] = useState(loadSource);
  const { days, cells, changedSlots, resetEdits, hourCount, getShortShiftDates, getWorkingSlots } =
    useTimeTable({
      mode: TIME_TABLE_MODE.APPLY,
      dates: tableWeek.dates,
      source,
      settings,
      onBlockedClick,
    });

  const refresh = () => {
    setSource(loadSource());
  };

  // 신청은 그 달 근무를 통째로 저장한다.
  // 1회 최소 근무 시간을 못 채운 날이 있으면 저장하지 않고 그 날짜들('YYYY-MM-DD')을 돌려준다
  const submitApplication = () => {
    const shortShiftDates = getShortShiftDates();

    if (shortShiftDates.length > 0) return shortShiftDates;

    saveMyWorkApplication({ year, month, schedules: mergeSlotsToRanges(getWorkingSlots()) });

    return [];
  };

  return {
    applyPeriod,
    tableWeek,
    days,
    cells,
    hourCount,
    hasChangedSlots: changedSlots.length > 0,
    resetEdits,
    refresh,
    submitApplication,
  };
};
