import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { TimeTableData } from '@/shared/apis/student/timeTable';
import { editWorkSchedules } from '@/shared/apis/student/workSchedules';
import { ROUTES } from '@/shared/constants/routes';
import { useTimeTable } from '../../_hooks';

// 수정 요청 화면의 모달
type ChangeRequestModal = 'leave' | 'reason' | 'done';

type UseChangeRequestParams = {
  data: TimeTableData;
  onBlockedClick: (message: string) => void;
  onSubmitError: (message: string) => void;
};

// 근로시간 수정 요청 화면의 상태
export const useChangeRequest = ({
  data,
  onBlockedClick,
  onSubmitError,
}: UseChangeRequestParams) => {
  const router = useRouter();
  const timeTable = useTimeTable({ data, onBlockedClick });
  const [openedModal, setOpenedModal] = useState<ChangeRequestModal | null>(null);
  const [reason, setReason] = useState('');

  const submit = () => {
    try {
      editWorkSchedules({
        deleteSlots: timeTable.deleteSlots,
        addSlots: timeTable.addSlots,
        reason: reason.trim(),
      });
    } catch {
      onSubmitError('수정 요청을 보내지 못했어요. 잠시 후 다시 시도해 주세요');
      return;
    }

    setReason('');
    setOpenedModal('done');
  };

  return {
    ...timeTable,
    openedModal,
    // 디자인 시스템 모달은 버튼을 누른 뒤 스스로 닫기를 부른다.
    // 그 사이 다른 모달을 열었으면(요청 보내기 → 완료) 그 모달은 두고, 닫으려는 모달이 열려 있을 때만 닫는다
    closeModal: (modal: ChangeRequestModal) =>
      setOpenedModal((current) => (current === modal ? null : current)),
    handleBack: () => (timeTable.hasChangedSlots ? setOpenedModal('leave') : router.back()),
    openReason: () => setOpenedModal('reason'),
    leave: () => router.back(),
    finish: () => router.replace(ROUTES.TIMETABLE),
    reason,
    setReason,
    submit,
  };
};
