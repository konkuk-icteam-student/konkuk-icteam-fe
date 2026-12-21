'use client';

import { ArrowButton } from '@/shared/ui';
import { PendingRequestsView, ProcessedRequestList, StatusFilterTabs } from './_components';
import useViewMonth from './_hooks/useViewMonth';
import useWorkChangeRequests from './_hooks/useWorkChangeRequests';
import { STATUS_FILTER, type StatusFilter } from './_utils/statusFilter';

type PageClientProps = {
  statusFilter: StatusFilter;
};

export default function PageClient({ statusFilter }: PageClientProps) {
  const { viewMonth, year, month, canMoveNext, moveMonth } = useViewMonth(new Date());
  const { pendingRequests, doneRequests, approve, approveAllPending, reject } =
    useWorkChangeRequests(viewMonth);

  return (
    <div className='mx-auto flex w-full max-w-[140rem] flex-col gap-[3.2rem] p-[3.4rem]'>
      <header className='flex items-center justify-center gap-[2rem]'>
        <ArrowButton
          direction='left'
          size='medium'
          aria-label='이전 달'
          onClick={() => moveMonth(-1)}
        />
        <h1 className='title-26-eb min-w-[24rem] text-center text-black'>
          {`${year}년 ${month}월 수정요청`}
        </h1>
        <ArrowButton
          direction='right'
          size='medium'
          aria-label='다음 달'
          disabled={!canMoveNext}
          onClick={() => moveMonth(1)}
        />
      </header>

      <StatusFilterTabs
        selected={statusFilter}
        pendingCount={pendingRequests.length}
        doneCount={doneRequests.length}
      />

      {statusFilter === STATUS_FILTER.PENDING && (
        <PendingRequestsView
          viewMonth={viewMonth}
          requests={pendingRequests}
          onApprove={approve}
          onApproveAll={approveAllPending}
          onReject={reject}
        />
      )}
      {statusFilter === STATUS_FILTER.DONE && <ProcessedRequestList requests={doneRequests} />}
    </div>
  );
}
