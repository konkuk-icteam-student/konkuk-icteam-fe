import { saveMyWorkApplication } from '@/app/(student)/_apis/workApplications';
import { TIME_TABLE_MODE } from '@/shared/ui';
import type { TimeTableData } from '@/app/(student)/_apis/timeTable';
import { mergeSlotsToRanges } from '../_utils/timeTable';
import { useTimeTable } from './useTimeTable';

type UseWorkApplyParams = {
  // 페이지가 불러온 다음 달 신청 시간표 데이터
  data: TimeTableData;
  onBlockedClick: (message: string) => void;
};

// 근로시간 신청
export const useWorkApply = ({ data, onBlockedClick }: UseWorkApplyParams) => {
  const timeTable = useTimeTable({ mode: TIME_TABLE_MODE.APPLY, data, onBlockedClick });

  const submitApplication = () => {
    saveMyWorkApplication({
      year: data.year,
      month: data.month,
      schedules: mergeSlotsToRanges(timeTable.workingSlots),
    });
  };

  return { ...timeTable, submitApplication };
};
