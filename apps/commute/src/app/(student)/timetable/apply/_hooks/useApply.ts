import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { TimeTableData } from '@/app/(student)/_apis/timeTable';
import { applyWorkSchedules } from '@/app/(student)/_apis/workSchedules';
import { ROUTES } from '@/shared/constants/routes';
import { useTimeTable } from '../../_hooks';

type ApplyModal = 'leave' | 'done';

type UseApplyParams = {
  data: TimeTableData;
  onBlockedClick: (message: string) => void;
  onSubmitError: (message: string) => void;
};

export const useApply = ({ data, onBlockedClick, onSubmitError }: UseApplyParams) => {
  const router = useRouter();
  const timeTable = useTimeTable({ data, onBlockedClick });
  const [openedModal, setOpenedModal] = useState<ApplyModal | null>(null);

  const submit = () => {
    try {
      applyWorkSchedules({ addSlots: timeTable.addSlots, deleteSlots: timeTable.deleteSlots });
    } catch {
      onSubmitError('신청에 실패했어요. 잠시 후 다시 시도해 주세요');
      return;
    }

    setOpenedModal('done');
  };

  return {
    ...timeTable,
    openedModal,
    closeModal: (modal: ApplyModal) =>
      setOpenedModal((current) => (current === modal ? null : current)),
    handleBack: () => (timeTable.hasChangedSlots ? setOpenedModal('leave') : router.back()),
    leave: () => router.back(),
    finish: () => router.replace(ROUTES.TIMETABLE),
    submit,
  };
};
