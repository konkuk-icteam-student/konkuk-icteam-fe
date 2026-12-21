import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { parseISO } from '@konkuk-icteam-fe/design-system/date';
import {
  createWorkSchedule,
  deleteWorkSchedule,
  type WorkScheduleUser,
} from '@/shared/apis/admin/workSchedules';
import type {
  ScheduleCell,
  ScheduleCellWorker,
  ScheduleDay,
  ScheduleEdit,
} from '../_types/schedule';
import useLeaveGuard from './useLeaveGuard';

// 편집을 끝내려는 곳. 편집 끄기거나, 다른 화면으로 가는 이동이다
type LeaveTarget = { type: 'EDIT_OFF' } | { type: 'NAVIGATE'; href: string };

/**
 * 모아 둔 수정을 칸에 얹습니다. 뺀 사람은 지우고, 넣은 사람은 임시 id로 더합니다.
 * @param days 서버에 있는 근무 칸
 * @param edits 아직 보내지 않은 수정
 * @returns 수정이 반영된 근무 칸
 * @example applyEdits(days, edits)[0].cells[0].users.length; // 2
 */
const applyEdits = (days: ScheduleDay[], edits: ScheduleEdit[]): ScheduleDay[] =>
  days.map((day) => ({
    ...day,
    cells: day.cells.map((cell) => ({
      ...cell,
      users: [
        ...cell.users.filter(
          ({ scheduleId }) =>
            !edits.some((edit) => edit.type === 'REMOVE' && edit.scheduleId === scheduleId),
        ),
        ...edits
          .filter(
            (edit) =>
              edit.type === 'ADD' && edit.dateKey === cell.dateKey && edit.start === cell.start,
          )
          .map(({ scheduleId, userId, userName }) => ({ scheduleId, userId, userName })),
      ],
    })),
  }));

// 시간표 편집 흐름. 편집 중 넣고 뺀 것은 바로 보내지 않고 모아 두었다가 한 번에 보낸다.
// 보내지 않은 수정이 있으면 편집을 끄거나 다른 화면으로 가기 전에 버릴지 묻고, 새로 고침·창 닫기는 브라우저가 막는다
export default function useScheduleEditor(onNotify: (message: string) => void) {
  const router = useRouter();
  const [isEditMode, setIsEditMode] = useState(false);
  const [edits, setEdits] = useState<ScheduleEdit[]>([]);
  // 버릴지 묻는 중인 이동. 있으면 확인 모달이 열린다
  const [leaveTarget, setLeaveTarget] = useState<LeaveTarget | null>(null);

  useLeaveGuard(edits.length > 0, (href) => setLeaveTarget({ type: 'NAVIGATE', href }));

  const addWorker = (cell: ScheduleCell, { userId, userName }: ScheduleCellWorker) => {
    const isSameSlot = (edit: ScheduleEdit) =>
      edit.dateKey === cell.dateKey && edit.start === cell.start && edit.userId === userId;

    setEdits((prev) => {
      if (prev.some((edit) => edit.type === 'REMOVE' && isSameSlot(edit)))
        return prev.filter((edit) => !(edit.type === 'REMOVE' && isSameSlot(edit)));

      const tempScheduleId = Math.min(0, ...prev.map(({ scheduleId }) => scheduleId)) - 1;

      return [
        ...prev,
        {
          type: 'ADD',
          scheduleId: tempScheduleId,
          dateKey: cell.dateKey,
          start: cell.start,
          end: cell.end,
          userId,
          userName,
        },
      ];
    });
  };

  const removeWorker = (cell: ScheduleCell, { scheduleId, userId, userName }: WorkScheduleUser) =>
    setEdits((prev) => {
      if (prev.some((edit) => edit.scheduleId === scheduleId))
        return prev.filter((edit) => edit.scheduleId !== scheduleId);

      return [
        ...prev,
        {
          type: 'REMOVE',
          scheduleId,
          dateKey: cell.dateKey,
          start: cell.start,
          end: cell.end,
          userId,
          userName,
        },
      ];
    });

  const undoEdit = (scheduleId: number) =>
    setEdits((prev) => prev.filter((edit) => edit.scheduleId !== scheduleId));

  const clearEdits = () => setEdits([]);

  const toggleEditMode = () => {
    if (isEditMode && edits.length > 0) {
      setLeaveTarget({ type: 'EDIT_OFF' });
      return;
    }
    setIsEditMode((prev) => !prev);
  };

  const submitEdits = () => {
    edits.forEach(({ type, scheduleId, dateKey, start, end, userId }) => {
      if (type === 'ADD')
        createWorkSchedule({
          memberId: userId,
          date: parseISO(dateKey),
          startTime: start,
          endTime: end,
        });
      if (type === 'REMOVE') deleteWorkSchedule({ scheduleId });
    });
    setEdits([]);
    setIsEditMode(false);
    onNotify(`근무 시간 수정 ${edits.length}건을 반영했어요.`);
  };

  const confirmLeave = () => {
    setEdits([]);
    setIsEditMode(false);
    setLeaveTarget(null);
    if (leaveTarget?.type === 'NAVIGATE') router.push(leaveTarget.href);
  };

  const cancelLeave = () => setLeaveTarget(null);

  return {
    isEditMode,
    edits,
    applyEdits: (days: ScheduleDay[]) => applyEdits(days, edits),
    addWorker,
    removeWorker,
    undoEdit,
    clearEdits,
    toggleEditMode,
    submitEdits,
    isLeaveConfirmOpen: leaveTarget !== null,
    confirmLeave,
    cancelLeave,
  };
}
