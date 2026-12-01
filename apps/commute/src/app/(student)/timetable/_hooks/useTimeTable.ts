import { useState } from 'react';

import { parseISO } from '@konkuk-icteam-fe/design-system/date';

import { SLOT_STATUS } from '@/shared/constants/slotStatus';
import useCurrentTime from '@/shared/hooks/useCurrentTime';
import { TIME_TABLE_MODE, type TimeTableCell } from '@/shared/ui';
import { createSlotKey } from '@/shared/utils/slot';
import { convertTimeToMinutes } from '@/shared/utils/time';

import { NEXT_SLOT_STATUS } from '../_constants/nextSlotStatus';
import type { TimeTableData } from '@/app/(student)/_apis/timeTable';

import type { SlotEdit } from '../_types/timeTable';
import {
  countWorkingHours,
  createTimeTableDays,
  getChangedSlots,
  getOccupancyCount,
  getShortShiftDates,
  getWeekSlots,
  getWorkingSlots,
} from '../_utils/timeTable';
import { useTimeTableWeek } from './useTimeTableWeek';

type UseTimeTableParams = {
  // 페이지가 불러온 시간표 데이터
  data: TimeTableData;
  // 막힌 칸을 눌렀을 때 왜 막혔는지 알려 줄 함수
  onBlockedClick: (message: string) => void;
};

// 칸을 눌러 고치는 시간표 (수정 요청·신청 공통).
export const useTimeTable = ({ data, onBlockedClick }: UseTimeTableParams) => {
  const tableWeek = useTimeTableWeek(data.baseDate);
  // 사용자가 바꾼 칸 (칸 key → 바꾼 값)
  const [editedSlots, setEditedSlots] = useState<Record<string, SlotEdit>>({});
  // 지금보다 먼저 시작한 칸은 바꿀 수 없다 (신청은 다음 달이라 해당하는 칸이 없다)
  const currentTime = useCurrentTime();

  const { source, settings } = data;
  const weeklyMaxHours = settings?.weeklyMaxHours ?? Number.POSITIVE_INFINITY;
  const monthlyMaxHours = settings?.monthlyMaxHours ?? Number.POSITIVE_INFINITY;

  const weekSlots = getWeekSlots(data, editedSlots, tableWeek.dates);
  const changedSlots = getChangedSlots(data, editedSlots);
  const workingSlots = getWorkingSlots(source, changedSlots);
  const hourCount = countWorkingHours(weekSlots, workingSlots, tableWeek.dates);
  // 주·월 최대 시간을 채우면 빈 칸을 더 누를 수 없다
  const isWeekFull = hourCount.week >= weeklyMaxHours;
  const isMonthFull = hourCount.month >= monthlyMaxHours;

  // 칸을 누를 수 없는 이유
  const changedKeys = new Set(
    changedSlots.map(({ date, startTime }) => createSlotKey(date, startTime)),
  );

  const getBlockedMessage = (key: string, slot: SlotEdit, occupancyCount: number) => {
    const { date, startTime, status } = slot;
    const slotStart = parseISO(date);
    slotStart.setMinutes(convertTimeToMinutes(startTime));

    // 이미 바꾼 칸은 지난 시간이 되어도 되돌릴 수 있다
    if (slotStart < currentTime && !changedKeys.has(key)) {
      return '이미 지난 시간은 바꿀 수 없어요';
    }

    if (NEXT_SLOT_STATUS[status] === undefined) return '근무할 수 없는 시간이에요';

    if (status !== SLOT_STATUS.AVAILABLE) return undefined;

    if (isWeekFull) return `이번 주 최대 ${weeklyMaxHours}시간을 모두 채웠어요`;

    if (isMonthFull) return `이번 달 최대 ${monthlyMaxHours}시간을 모두 채웠어요`;

    // 정원이 다 찬 빈 칸에는 추가할 수 없다 (수정 요청·신청 모두)
    if (occupancyCount >= source.maxConcurrentWorkers) {
      return `이 시간은 최대 인원 ${source.maxConcurrentWorkers}명이 모두 찼어요`;
    }

    return undefined;
  };

  const handleSlotClick = (key: string, slot: SlotEdit) => {
    const nextStatus = NEXT_SLOT_STATUS[slot.status];

    if (!nextStatus) return;

    setEditedSlots((prev) => ({ ...prev, [key]: { ...slot, status: nextStatus } }));
  };

  const cells: TimeTableCell[][] = weekSlots.map((daySlots) =>
    daySlots.map((slot) => {
      const key = createSlotKey(slot.date, slot.startTime);
      const occupancyCount = getOccupancyCount(source, slot);
      const blockedMessage = getBlockedMessage(key, slot, occupancyCount);

      return {
        key,
        mode: TIME_TABLE_MODE.EDIT,
        status: slot.status,
        // 막힌 칸은 상태를 바꾸지 않고 막힌 이유만 알려 준다
        onClick: blockedMessage
          ? () => onBlockedClick(blockedMessage)
          : () => handleSlotClick(key, slot),
        disabled: blockedMessage !== undefined,
        occupancy: {
          count: occupancyCount,
          maxCount: source.maxConcurrentWorkers,
        },
      };
    }),
  );

  return {
    tableWeek,
    days: createTimeTableDays(tableWeek.dates),
    cells,
    // 바꾼 칸을 반영한, 보고 있는 주·달의 근무시간
    hourCount,
    // 원래 상태와 달라진 칸. 요청·신청할 때 이 목록을 보낸다
    changedSlots,
    // 바꾼 뒤 내 근무가 되는 칸 전체.
    workingSlots,
    // 1회 최소 근무 시간을 못 채운 날짜 목록
    shortShiftDates: getShortShiftDates(workingSlots, changedSlots),
    hasChangedSlots: changedSlots.length > 0,
    resetEdits: () => setEditedSlots({}),
  };
};
