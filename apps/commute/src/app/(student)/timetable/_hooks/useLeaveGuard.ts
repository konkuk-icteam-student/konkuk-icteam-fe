import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

// 이탈방지 모달
export const useLeaveGuard = (hasUnsavedChanges: boolean) => {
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

  const handleLeave = () => {
    router.back();
  };

  return { isLeaveModalOpen, setIsLeaveModalOpen, handleBack, handleLeave };
};
