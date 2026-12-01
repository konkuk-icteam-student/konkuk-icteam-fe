import { createWorkChangeRequest } from '@/app/(student)/_apis/workChangeRequests';
import { SLOT_STATUS } from '@/shared/constants/slotStatus';
import { TIME_TABLE_MODE } from '@/shared/ui';
import type { TimeTableData } from '@/app/(student)/_apis/timeTable';
import { mergeSlotsToRanges } from '../_utils/timeTable';
import { useTimeTable } from './useTimeTable';

type UseWorkChangeRequestParams = {
  // 페이지가 불러온 이번 달 시간표 데이터
  data: TimeTableData;
  onBlockedClick: (message: string) => void;
};

// 근로시간 수정 요청
export const useWorkChangeRequest = ({ data, onBlockedClick }: UseWorkChangeRequestParams) => {
  const timeTable = useTimeTable({ mode: TIME_TABLE_MODE.EDIT, data, onBlockedClick });
  const deleteSchedules = mergeSlotsToRanges(
    timeTable.changedSlots.filter(({ status }) => status === SLOT_STATUS.PENDING_DELETE),
  );
  const addSchedules = mergeSlotsToRanges(
    timeTable.changedSlots.filter(({ status }) => status === SLOT_STATUS.PENDING_ADD),
  );

  // 수정 요청은 관리자가 승인해야 반영된다
  const submitChangeRequest = (reason: string) => {
    createWorkChangeRequest({ reason, deleteSchedules, addSchedules });
  };

  return {
    ...timeTable,
    deleteSchedules,
    addSchedules,
    submitChangeRequest,
  };
};
