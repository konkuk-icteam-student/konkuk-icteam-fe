'use client';

import { useState } from 'react';
import { Button, ConfirmModal } from '@konkuk-icteam-fe/design-system/ui';
import { useToast } from '@/shared/hooks/useToast';
import type { WorkChangeRequest } from '@/shared/apis/admin/workChangeRequests';
import RejectModal from './RejectModal';
import RequestTimeTablePanel from './RequestTimeTablePanel';
import WorkChangeRequestCard from './WorkChangeRequestCard';

type PendingRequestsViewProps = {
  viewMonth: Date;

  requests: WorkChangeRequest[];
  onApprove: (requestId: number) => void;
  onApproveAll: () => void;
  onReject: (requestId: number, reason: string) => void;
};

export default function PendingRequestsView({
  viewMonth,
  requests,
  onApprove,
  onApproveAll,
  onReject,
}: PendingRequestsViewProps) {
  const [focusedUserId, setFocusedUserId] = useState<number | null>(null);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [isBulkApproveOpen, setIsBulkApproveOpen] = useState(false);
  const { showToast, toast } = useToast();

  const rejectTarget = requests.find(({ userId }) => userId === focusedUserId);

  const handleApproveClick = ({ requestId, userName }: WorkChangeRequest) => {
    onApprove(requestId);
    showToast(`${userName}님의 요청을 승인했어요.`);
  };

  const handleBulkApproveConfirm = () => {
    onApproveAll();
    showToast(`승인 대기 ${requests.length}건을 모두 승인했어요.`);
  };

  const handleRejectClick = ({ userId }: WorkChangeRequest) => {
    setFocusedUserId(userId);
    setIsRejectOpen(true);
  };

  const handleRejectSubmit = (reason: string) => {
    if (!rejectTarget) return;
    onReject(rejectTarget.requestId, reason);
    showToast(`${rejectTarget.userName}님의 요청을 반려했어요.`);
    setIsRejectOpen(false);
  };

  return (
    <div className='grid grid-cols-[minmax(0,1fr)_36rem] items-start gap-[2.4rem]'>
      <div className='sticky top-[2.4rem]'>
        <RequestTimeTablePanel
          focusedUserId={focusedUserId}
          pendingRequests={requests}
          viewMonth={viewMonth}
          onWorkerSelect={({ memberId }) => setFocusedUserId(memberId)}
          onReset={() => setFocusedUserId(null)}
        />
      </div>
      <section className='flex flex-col gap-[1.2rem]'>
        <div className='flex items-center justify-between'>
          <h2 className='font-16-bd text-black'>{`승인 대기 ${requests.length}건`}</h2>
          <Button
            display='inline'
            size='small'
            color='black'
            disabled={requests.length === 0}
            onClick={() => setIsBulkApproveOpen(true)}
          >
            일괄 승인
          </Button>
        </div>
        {requests.length === 0 ? (
          <p className='bg-black-1 font-16-rg rounded-[1.2rem] border border-gray-50 py-[6rem] text-center text-gray-500'>
            승인을 기다리는 요청이 없습니다.
          </p>
        ) : (
          <ul className='flex flex-col gap-[1.2rem]'>
            {requests.map((request) => (
              <li key={request.requestId}>
                <WorkChangeRequestCard
                  request={request}
                  isSelected={request.userId === focusedUserId}
                  onSelect={() => setFocusedUserId(request.userId)}
                  onApprove={() => handleApproveClick(request)}
                  onReject={() => handleRejectClick(request)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <RejectModal
        open={isRejectOpen}
        requesterName={rejectTarget?.userName ?? ''}
        onClose={() => setIsRejectOpen(false)}
        onSubmit={handleRejectSubmit}
      />
      <ConfirmModal
        open={isBulkApproveOpen}
        handleOpenChange={setIsBulkApproveOpen}
        title={`승인 대기 ${requests.length}건을 모두 승인하시겠습니까?`}
        description='승인하면 요청한 근무가 바로 반영됩니다.'
        buttons={[
          { label: '취소', tone: 'subtle_2', color: 'gray', size: 'medium' },
          { label: '모두 승인', color: 'blue', size: 'medium', onClick: handleBulkApproveConfirm },
        ]}
      />
      {toast}
    </div>
  );
}
