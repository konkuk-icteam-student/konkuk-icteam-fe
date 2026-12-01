import { useRouter } from 'next/navigation';
import { useEffect, useState, type ComponentProps } from 'react';
import type { ConfirmModal } from '@konkuk-icteam-fe/design-system/ui';

type LeaveModalText = {
  title: string;
  description: string;
  // 머무르기 버튼 문구 (예: '계속 수정')
  stayLabel: string;
};

// 이탈방지. 바꾼 내용이 있으면 뒤로 가기 전에 확인 모달을 띄운다
export const useLeaveGuard = (
  hasUnsavedChanges: boolean,
  { title, description, stayLabel }: LeaveModalText,
) => {
  const router = useRouter();
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);

  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const handleBack = () => {
    if (hasUnsavedChanges) {
      setIsLeaveModalOpen(true);
      return;
    }

    router.back();
  };

  return {
    handleBack,
    // ConfirmModal에 그대로 넘긴다
    leaveModalProps: {
      open: isLeaveModalOpen,
      handleOpenChange: setIsLeaveModalOpen,
      title,
      description,
      buttons: [
        { label: stayLabel, tone: 'subtle_2', color: 'black' },
        { label: '나가기', color: 'red', onClick: () => router.back() },
      ],
    } satisfies ComponentProps<typeof ConfirmModal>,
  };
};
