import { useState } from 'react';

import { formatNumber, parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';

import { SLOT_MINUTES, SLOT_TIMES } from '@/shared/constants/slot';
import { SLOT_STATUS, type SlotStatus } from '@/shared/constants/slotStatus';
import type { WorkApplicationSettings } from '@/app/(student)/_apis/workApplications';
import { MIN_WORK_HOURS_PER_SHIFT, SCHEDULE_CHANGE_RULES } from '@/shared/constants/workHours';
import { checkHoliday } from '@/shared/utils/calendar';
import { formatMonthDay, formatWeekday } from '@/shared/utils/formatDate';
import { checkUnavailableSlot, createSlotKey } from '@/shared/utils/slot';
import { convertTimeToMinutes, MINUTES_PER_HOUR } from '@/shared/utils/time';
import { getMonthWeekInfo } from '@/shared/utils/week';

import {
  TIME_TABLE_MODE,
  type SlotCellData,
  type TimeTableCell,
  type TimeTableDay,
  type TimeTableMode,
} from '@/shared/ui';

import { APPLY_NEXT_STATUS, EDIT_NEXT_STATUS } from '../_constants/nextSlotStatus';
import type { SlotEdit, TimeTableSource } from '../_types/timeTable';
import { getUnavailableDateKeys, mergeSlotsToRanges } from '../_utils/timeTable';

const HOUR_MS = 60 * 60 * 1000;

// 근무로 치는 상태. 삭제 예정은 빠질 칸이라 넣지 않는다.
const WORKING_STATUSES: SlotStatus[] = [SLOT_STATUS.APPLIED, SLOT_STATUS.PENDING_ADD];

const createDay = (date: Date): TimeTableDay => ({
  date: toISO(date),
  label: formatWeekday(date),
  dateLabel: formatMonthDay(date),
});

type UseTimeTableParams = {
  mode: TimeTableMode;
  // 표에 그릴 월~금 날짜
  dates: Date[];
  // 화면이 조회한 근무 데이터
  source: TimeTableSource;
  // 그 달 근로 기준. 근무 불가 날짜·시간대와 주 최대 시간을 정한다 (없으면 공휴일만 막는다)
  settings: WorkApplicationSettings | null;
  // edit·apply에서 막힌 칸을 눌렀을 때 왜 막혔는지 알려 줄 함수
  onBlockedClick?: (message: string) => void;
};

export const useTimeTable = ({
  mode,
  dates,
  source,
  settings,
  onBlockedClick,
}: UseTimeTableParams) => {
  // edit·apply 모드에서 사용자가 바꾼 슬롯. key는 createSlotKey로 만든다.
  // 주차를 옮겨도 남아 있어서 여러 주를 한 번에 고칠 수 있다.
  const [editedSlots, setEditedSlots] = useState<Record<string, SlotEdit>>({});
  // 이 시각보다 먼저 시작하는 칸은 바꿀 수 없다.
  // 수정은 근로 시작 deadlineHours시간 전까지만 바꿀 수 있고, 신청은 다음 달이라 막을 칸이 없다
  const [editableFrom] = useState(() =>
    mode === TIME_TABLE_MODE.EDIT
      ? new Date(Date.now() + SCHEDULE_CHANGE_RULES.deadlineHours * HOUR_MS)
      : undefined,
  );

  const unavailableDates = getUnavailableDateKeys(settings);
  const unavailableTimeRanges = settings?.unavailableTimeRanges ?? [];
  const weeklyMaxHours = settings?.weeklyMaxHours ?? Number.POSITIVE_INFINITY;
  const maxSlotsPerWeek = (weeklyMaxHours * MINUTES_PER_HOUR) / SLOT_MINUTES;

  // 칸을 눌렀을 때 바뀌는 상태. 수정은 예정 상태를 거치고, 신청은 바로 바뀐다.
  const nextStatusMap = mode === TIME_TABLE_MODE.APPLY ? APPLY_NEXT_STATUS : EDIT_NEXT_STATUS;

  const handleEditSlot = (key: string, edit: SlotEdit) => {
    const nextStatus = nextStatusMap[edit.status];

    if (!nextStatus) return;

    setEditedSlots((prev) => ({ ...prev, [key]: { ...edit, status: nextStatus } }));
  };

  const resetEdits = () => {
    setEditedSlots({});
  };

  // 서버에서 받은 원래 상태. 근무할 수 없는 날과 근무 불가 시간대는 언제나 신청 불가다.
  const getOriginalStatus = (dateKey: string, startTime: string): SlotStatus => {
    if (
      checkHoliday(dateKey) ||
      unavailableDates.includes(dateKey) ||
      checkUnavailableSlot(startTime, unavailableTimeRanges)
    ) {
      return SLOT_STATUS.UNAVAILABLE;
    }

    return source.mySlotKeys.has(createSlotKey(dateKey, startTime))
      ? SLOT_STATUS.APPLIED
      : SLOT_STATUS.AVAILABLE;
  };

  // 한 칸의 지금 상태. 사용자가 바꾼 값이 있으면 그것을, 없으면 원래 상태를 쓴다.
  const getSlotEdit = (dateKey: string, startTime: string): SlotEdit => {
    return (
      editedSlots[createSlotKey(dateKey, startTime)] ?? {
        date: dateKey,
        startTime,
        status: getOriginalStatus(dateKey, startTime),
      }
    );
  };

  // 원래 상태와 달라진 칸만. 눌렀다가 되돌린 칸은 빠진다. 요청·신청할 때 이 목록을 보낸다.
  const changedSlots = Object.values(editedSlots).filter(
    ({ date, startTime, status }) => status !== getOriginalStatus(date, startTime),
  );

  // 바꾼 뒤 내 근무가 되는 칸 전체 (보고 있지 않은 주 포함). 신청을 통째로 저장할 때 쓴다.
  const getWorkingSlots = () => {
    const originalSlots = [...source.mySlotKeys].map((key) => ({
      date: key.slice(0, 10),
      startTime: key.slice(11),
    }));
    const changedKeys = new Set(
      changedSlots.map(({ date, startTime }) => createSlotKey(date, startTime)),
    );

    return [
      ...originalSlots.filter(
        ({ date, startTime }) => !changedKeys.has(createSlotKey(date, startTime)),
      ),
      ...changedSlots.filter(({ status }) => WORKING_STATUSES.includes(status)),
    ];
  };

  const dateKeys = dates.map(toISO);

  // 보고 있는 주의 근무 칸 수. 주 최대 시간을 채우면 빈 칸을 더 누를 수 없다.
  const weekWorkingSlotCount = dateKeys
    .flatMap((dateKey) => SLOT_TIMES.map(({ start: startTime }) => getSlotEdit(dateKey, startTime)))
    .filter(({ status }) => WORKING_STATUSES.includes(status)).length;
  const isWeekFull = weekWorkingSlotCount >= maxSlotsPerWeek;
  // 보고 있는 주가 속한 달의 근무 칸 수. 표는 앞뒤 달 날짜도 보여 주므로 그 달 날짜만 센다.
  const { year, month } = getMonthWeekInfo(dates[0] ?? new Date());
  const monthPrefix = `${year}-${formatNumber(month)}-`;
  const monthWorkingSlotCount = getWorkingSlots().filter(({ date }) =>
    date.startsWith(monthPrefix),
  ).length;
  // 바꾼 칸을 반영한 근무 시간 (30분 칸은 0.5시간)
  const hourCount = {
    week: (weekWorkingSlotCount * SLOT_MINUTES) / MINUTES_PER_HOUR,
    month: (monthWorkingSlotCount * SLOT_MINUTES) / MINUTES_PER_HOUR,
  };

  // 바꾼 칸이 있는 날 중 최소 근무 시간보다 짧은 근무가 생긴 날짜 ('YYYY-MM-DD', 오름차순).
  // 바꾼 뒤의 근무 칸을 이어진 구간으로 묶어서 짧은 구간을 찾는다 (신청 불가·빈 칸에서 구간이 끊긴다)
  const getShortShiftDates = () => {
    const changedDates = new Set(changedSlots.map(({ date }) => date));
    const shortRanges = mergeSlotsToRanges(
      getWorkingSlots().filter(({ date }) => changedDates.has(date)),
    ).filter(
      ({ start, end }) =>
        convertTimeToMinutes(end) - convertTimeToMinutes(start) <
        MIN_WORK_HOURS_PER_SHIFT * MINUTES_PER_HOUR,
    );

    return [...new Set(shortRanges.map(({ date }) => toISO(date)))];
  };

  // 칸의 인원. 서버 인원에서 원래 내 몫을 빼고, 바꾼 뒤 내가 근무하면 다시 더한다
  const getOccupancyCount = ({ date, startTime, status }: SlotEdit) => {
    const key = createSlotKey(date, startTime);
    const othersCount =
      (source.workersBySlot[key]?.length ?? 0) - (source.mySlotKeys.has(key) ? 1 : 0);

    return othersCount + (WORKING_STATUSES.includes(status) ? 1 : 0);
  };

  // 칸을 누를 수 없는 이유. 누를 수 있으면 undefined
  const getBlockedMessage = (edit: SlotEdit) => {
    const { date, startTime, status } = edit;
    const dateISO = parseISO(date);
    dateISO.setMinutes(convertTimeToMinutes(startTime));
    // 이미 지났거나 바꿀 수 있는 마감이 지난 칸. 상태(신청 완료 등)는 그대로 보여 주고 누르지만 못하게 막는다
    if (editableFrom && dateISO < editableFrom) {
      return '이미 지났거나 곧 시작하는 시간은 바꿀 수 없어요';
    }

    if (nextStatusMap[status] === undefined) return '근무할 수 없는 시간이에요';

    // 주 최대 시간을 채웠으면 빈 칸은 더 추가할 수 없다. 이미 고른 칸은 되돌릴 수 있다.
    if (isWeekFull && status === SLOT_STATUS.AVAILABLE) {
      return `이번 주 최대 ${weeklyMaxHours}시간을 모두 채웠어요`;
    }

    // 수정 요청은 정원이 다 찬 빈 칸에 추가할 수 없다
    if (
      mode === TIME_TABLE_MODE.EDIT &&
      status === SLOT_STATUS.AVAILABLE &&
      getOccupancyCount(edit) >= source.maxConcurrentWorkers
    ) {
      return `이 시간은 최대 인원 ${source.maxConcurrentWorkers}명이 모두 찼어요`;
    }

    return undefined;
  };

  const createSlotCellData = (key: string, edit: SlotEdit): SlotCellData => {
    const { status } = edit;

    if (mode === TIME_TABLE_MODE.READ) return { mode, status };

    const blockedMessage = getBlockedMessage(edit);

    return {
      mode,
      status,
      // 막힌 칸은 상태를 바꾸지 않고 막힌 이유만 알려 준다
      onClick: blockedMessage
        ? () => onBlockedClick?.(blockedMessage)
        : () => handleEditSlot(key, edit),
      disabled: blockedMessage !== undefined,
      occupancy: {
        count: getOccupancyCount(edit),
        maxCount: source.maxConcurrentWorkers,
      },
    };
  };

  const createDayCells = (dateKey: string): TimeTableCell[] =>
    SLOT_TIMES.map(({ start: startTime }) => {
      const key = createSlotKey(dateKey, startTime);

      return { ...createSlotCellData(key, getSlotEdit(dateKey, startTime)), key };
    });

  const days = dates.map(createDay);
  const cells = dateKeys.map(createDayCells);

  return {
    days,
    cells,
    changedSlots,
    resetEdits,
    hourCount,
    getShortShiftDates,
    getWorkingSlots,
  };
};
