import { useState } from 'react';

import {
  createWorkChangeRequest,
  getMyWorkChangeRequests,
} from '@/app/(student)/_apis/workChangeRequests';
import { SCHEDULE_CHANGE_RULES } from '@/shared/constants/workHours';
import { SLOT_STATUS } from '@/shared/constants/slotStatus';
import { TIME_TABLE_MODE } from '@/shared/ui';
import { getMonthWeekInfo } from '@/shared/utils/week';
import { useTimeTable, useTimeTableWeek, useWorkApplicationSettings } from '../../_hooks';
import { createScheduleSource } from '../../_lib/createTimeTableSource';
import type { SlotEdit } from '../../_types/timeTable';
import { mergeSlotsToRanges } from '../../_utils/timeTable';

/**
 * 같은 상태로 바꾼 칸을 이어진 근무 구간으로 묶습니다.
 * @param slots 바꾼 칸 목록
 * @param status 고를 상태 (추가 예정·삭제 예정)
 * @returns 근무 구간 목록
 * @example createChangedRanges(changedSlots, SLOT_STATUS.PENDING_ADD);
 */
const createChangedRanges = (slots: SlotEdit[], status: SlotEdit['status']) =>
  mergeSlotsToRanges(slots.filter((slot) => slot.status === status));

type UseWorkChangeRequestParams = {
  // 막힌 칸을 눌렀을 때 왜 막혔는지 알려 줄 함수
  onBlockedClick: (message: string) => void;
};

// 근로시간 수정 요청 로직
export const useWorkChangeRequest = ({ onBlockedClick }: UseWorkChangeRequestParams) => {
  const [today] = useState(() => new Date());
  const tableWeek = useTimeTableWeek(today);
  // 주차는 목요일이 속한 달로 세서 오늘이 속한 주의 달을 쓴다
  const [{ year, month }] = useState(() => getMonthWeekInfo(today));
  const settings = useWorkApplicationSettings(year, month);
  // 이번 달 팀 근무와 이번 달 보낸 변경 요청 수.
  // 새로고침하면 다시 불러온다 (바꾼 칸은 useTimeTable이 들고 있어 그대로 남는다)
  const loadSchedule = () => ({
    source: createScheduleSource({ year, month }),
    usedChangeCount: getMyWorkChangeRequests({ year, month }).requests.length,
  });
  const [{ source, usedChangeCount }, setSchedule] = useState(loadSchedule);
  const { days, cells, changedSlots, resetEdits, hourCount, getShortShiftDates } = useTimeTable({
    mode: TIME_TABLE_MODE.EDIT,
    dates: tableWeek.dates,
    source,
    settings,
    onBlockedClick,
  });

  // 한 달 한도를 다 쓰면 더 요청할 수 없다
  const isChangeLimitReached = usedChangeCount >= SCHEDULE_CHANGE_RULES.maxPerMonth;
  const deleteSchedules = createChangedRanges(changedSlots, SLOT_STATUS.PENDING_DELETE);
  const addSchedules = createChangedRanges(changedSlots, SLOT_STATUS.PENDING_ADD);

  const refresh = () => {
    setSchedule(loadSchedule());
  };

  // 수정 요청은 관리자가 승인해야 반영된다
  const submitChangeRequest = (reason: string) => {
    createWorkChangeRequest({ reason, deleteSchedules, addSchedules });
  };

  return {
    tableWeek,
    settings,
    days,
    cells,
    // 추가·삭제 예정을 반영한, 보고 있는 주·달의 근무시간
    hourCount,
    hasChangedSlots: changedSlots.length > 0,
    resetEdits,
    usedChangeCount,
    isChangeLimitReached,
    deleteSchedules,
    addSchedules,
    refresh,
    // 1회 최소 근무 시간을 못 채우게 바꾼 날짜. 있으면 요청하지 않는다
    getShortShiftDates,
    submitChangeRequest,
  };
};
