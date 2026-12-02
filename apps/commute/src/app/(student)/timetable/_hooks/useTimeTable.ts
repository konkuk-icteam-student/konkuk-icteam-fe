import { useState } from 'react';

import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';

import type { TimeTableData } from '@/app/(student)/_apis/timeTable';
import { SLOT_STATUS } from '@/shared/constants/slotStatus';
import { MIN_WORK_HOURS_PER_SHIFT } from '@/shared/constants/workHours';
import useCurrentTime from '@/shared/hooks/useCurrentTime';
import { TIME_TABLE_MODE, type TimeTableCell } from '@/shared/ui';
import { createSlotKey } from '@/shared/utils/slot';
import { convertTimeToMinutes, MINUTES_PER_HOUR } from '@/shared/utils/time';

import {
  checkBlockedDate,
  checkWorkingStatus,
  countWorkingHours,
  createTimeTableDays,
  getCellDisplay,
  getWeekSlots,
  toRanges,
} from '../_utils/timeTable';
import { useTimeTableWeek } from './useTimeTableWeek';

type UseTimeTableParams = {
  data: TimeTableData;
  // 막힌 칸을 눌렀을 때 왜 막혔는지 알려 줄 함수
  onBlockedClick: (message: string) => void;
};

// 수정 요청·신청 공통 hook
export const useTimeTable = ({ data, onBlockedClick }: UseTimeTableParams) => {
  const tableWeek = useTimeTableWeek(data.baseDate);
  // 누른 칸을 바로 바꿔 두는 칸 목록 (낙관적 업데이트)
  const [currentSlots, setCurrentSlots] = useState(data.slots);
  // 지금보다 먼저 시작한 칸은 바꿀 수 x
  const currentTime = useCurrentTime();

  const { limits, maxConcurrentWorkers } = data;

  // 처음 상태와 비교해 바뀐 칸인지 붙인다.
  const slots = currentSlots.map((slot, index) => {
    const originalStatus = data.slots[index]?.status ?? slot.status;

    return {
      ...slot,
      index,
      key: createSlotKey(slot.date, slot.start),
      originalStatus,
      isEdited: slot.status !== originalStatus,
    };
  });
  const changedSlots = slots.filter(({ isEdited }) => isEdited);
  const hourCount = countWorkingHours(data, slots, tableWeek.dates);

  // 칸을 누를 수 없는 이유
  const getBlockedMessage = (slot: (typeof slots)[number], isPast: boolean) => {
    if (isPast) return '이미 지난 시간은 바꿀 수 없어요';

    if (checkBlockedDate(data, slot.date) || slot.originalStatus === SLOT_STATUS.UNAVAILABLE)
      return '근무할 수 없는 시간이에요';

    if (
      slot.originalStatus !== SLOT_STATUS.EMPTY &&
      slot.originalStatus !== SLOT_STATUS.MY_SCHEDULE
    )
      return '승인을 기다리는 수정 요청이 있는 시간이에요';

    if (slot.isEdited || slot.originalStatus !== SLOT_STATUS.EMPTY) return undefined;

    if (hourCount.week >= limits.weeklyMaxHours)
      return `이번 주 최대 ${limits.weeklyMaxHours}시간을 모두 채웠어요`;

    if (hourCount.month >= limits.monthlyMaxHours)
      return `이번 달 최대 ${limits.monthlyMaxHours}시간을 모두 채웠어요`;

    if (slot.workers >= maxConcurrentWorkers)
      return `이 시간은 최대 인원 ${maxConcurrentWorkers}명이 모두 찼어요`;

    return undefined;
  };

  const toggleSlot = (index: number) =>
    setCurrentSlots((prev) =>
      prev.map((slot, slotIndex) => {
        if (slotIndex !== index) return slot;

        const originalStatus = data.slots[index]?.status ?? slot.status;
        // 바꾼 칸은 되돌리고, 아니면 빈 칸은 추가 예정·내 근무는 삭제 예정으로 바꾼다
        const status =
          slot.status !== originalStatus
            ? originalStatus
            : originalStatus === SLOT_STATUS.EMPTY
              ? SLOT_STATUS.PENDING_ADD
              : SLOT_STATUS.PENDING_DELETE;

        return { ...slot, status, workers: slot.workers + (checkWorkingStatus(status) ? 1 : -1) };
      }),
    );

  const cells: TimeTableCell[][] = getWeekSlots(slots, tableWeek.dates).map((daySlots) =>
    daySlots.map((slot) => {
      const slotStart = parseISO(slot.date);
      slotStart.setMinutes(convertTimeToMinutes(slot.start));

      const isPast = slotStart < currentTime && !slot.isEdited;
      const blockedMessage = getBlockedMessage(slot, isPast);

      return {
        key: slot.key,
        mode: TIME_TABLE_MODE.EDIT,
        ...getCellDisplay(data, slot, isPast),
        onClick: blockedMessage
          ? () => onBlockedClick(blockedMessage)
          : () => toggleSlot(slot.index),
        disabled: blockedMessage !== undefined,
        occupancy: { count: slot.workers, maxCount: maxConcurrentWorkers },
      };
    }),
  );

  const changedDates = new Set(changedSlots.map(({ date }) => date));
  const shortShiftDates = [
    ...new Set(
      toRanges(
        slots.filter(({ date, status }) => changedDates.has(date) && checkWorkingStatus(status)),
      )
        .filter(
          ({ start, end }) =>
            convertTimeToMinutes(end) - convertTimeToMinutes(start) <
            MIN_WORK_HOURS_PER_SHIFT * MINUTES_PER_HOUR,
        )
        .map(({ date }) => toISO(date)),
    ),
  ];

  return {
    tableWeek,
    days: createTimeTableDays(tableWeek.dates),
    cells,
    hourCount,
    deleteSlots: toRanges(
      changedSlots.filter(({ status }) => status === SLOT_STATUS.PENDING_DELETE),
    ),
    addSlots: toRanges(changedSlots.filter(({ status }) => status === SLOT_STATUS.PENDING_ADD)),
    shortShiftDates,
    hasChangedSlots: changedSlots.length > 0,
    resetEdits: () => setCurrentSlots(data.slots),
  };
};
