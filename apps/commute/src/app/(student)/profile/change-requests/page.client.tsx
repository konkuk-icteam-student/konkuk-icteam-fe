'use client';

import Link from 'next/link';
import { IconArrowLeft } from '@konkuk-icteam-fe/design-system/assets';
import { ROUTES } from '@/shared/constants/routes';
import { ArrowButton } from '@/shared/ui';
import { RequestCard, RequestCountSummary } from './_components';
import { useRequestHistory } from './_hooks/useRequestHistory';

export default function PageClient() {
  const {
    monthLabel,
    periodLabel,
    counts,
    requests,
    canMoveNext,
    handlePrevMonth,
    handleNextMonth,
  } = useRequestHistory();

  return (
    <div className='flex flex-col gap-[2rem]'>
      <header className='flex items-center gap-[0.8rem]'>
        <Link href={ROUTES.PROFILE} aria-label='마이페이지로 돌아가기'>
          <IconArrowLeft aria-hidden className='h-[2.4rem] w-[2.4rem] text-black' />
        </Link>
        <h1 className='title-20-bd text-black'>근무시간 신청기록</h1>
      </header>
      <div className='flex items-center justify-center gap-[1.2rem]'>
        <ArrowButton direction='left' aria-label='이전 달' onClick={handlePrevMonth} />
        <p aria-live='polite' className='font-16-bd text-black'>
          {monthLabel}
        </p>
        <ArrowButton
          direction='right'
          aria-label='다음 달'
          disabled={!canMoveNext}
          onClick={handleNextMonth}
        />
      </div>
      <RequestCountSummary counts={counts} />
      <p className='caption-12-md text-right text-gray-400'>{periodLabel}</p>
      {requests.length === 0 ? (
        <p className='caption-14-md py-[6rem] text-center text-gray-400'>
          조회된 근무시간 신청 내역이 없습니다.
        </p>
      ) : (
        <ul className='flex flex-col gap-[1.2rem]'>
          {requests.map((request) => (
            <li key={request.requestId}>
              <RequestCard request={request} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
