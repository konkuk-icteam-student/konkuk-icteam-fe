'use client';

import { useState } from 'react';
import { ConfirmModal, Textarea } from '@konkuk-icteam-fe/design-system/ui';

type RejectModalProps = {
  open: boolean;
  requesterName: string;
  onClose: () => void;
  onSubmit: (reason: string) => void;
};

export default function RejectModal({ open, requesterName, onClose, onSubmit }: RejectModalProps) {
  const [reason, setReason] = useState('');
  const trimmedReason = reason.trim();

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) return;
    setReason('');
    onClose();
  };

  const handleRejectClick = () => {
    onSubmit(trimmedReason);
    setReason('');
  };

  return (
    <ConfirmModal
      open={open}
      handleOpenChange={handleOpenChange}
      title={`${requesterName}님의 요청을 반려하시겠습니까?`}
      description='반려 사유는 근로학생에게 전달됩니다.'
      layoutClassName='w-[40rem]'
      buttons={[
        { label: '취소', tone: 'subtle_2', color: 'gray', size: 'medium' },
        {
          label: '반려',
          color: 'red',
          size: 'medium',
          disabled: trimmedReason.length === 0,
          onClick: handleRejectClick,
        },
      ]}
    >
      <Textarea
        aria-label='반려 사유'
        placeholder='반려 사유를 입력해 주세요.'
        rows={4}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
      />
    </ConfirmModal>
  );
}
