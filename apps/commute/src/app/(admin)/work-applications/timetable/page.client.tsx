'use client';

import Link from 'next/link';
import { useState } from 'react';
import { IconArrowLeft } from '@konkuk-icteam-fe/design-system/assets';
import { ROUTES } from '@/shared/constants/routes';
import { getWorkApplication } from '../../_apis/workApplications';
import { getCurrentMonthKey, parseMonthKey, shiftMonthKey } from '../../_utils/monthKey';
import WorktimePageClient from '../../worktime/page.client';

// 근로신청 시간표. 근로시간 관리와 같은 주간 시간표 위에 제목 줄을 붙인다
// (주소가 근로신청 관리 아래라 사이드바도 근로신청 관리가 켜진다)
export default function PageClient() {
  const [currentMonthKey] = useState(getCurrentMonthKey);
  const nextMonthKey = shiftMonthKey(currentMonthKey, 1);
  // 다음 달 신청을 열었으면 그 달, 아니면 이번 달 시간표
  const titleMonthKey = getWorkApplication(parseMonthKey(nextMonthKey)).isConfigured
    ? nextMonthKey
    : currentMonthKey;

  return (
    <div className='flex flex-col'>
      <h1 className='title-20-bd flex items-center gap-[1.2rem] px-[3.4rem] pt-[3.4rem] text-black'>
        <Link
          href={ROUTES.ADMIN_WORK_APPLICATIONS}
          aria-label='근로신청 관리로 돌아가기'
          className='flex h-[2.4rem] w-[2.4rem] items-center justify-center text-black'
        >
          <IconArrowLeft aria-hidden className='h-[2rem] w-[2rem]' />
        </Link>
        {`근로신청 관리 - ${parseMonthKey(titleMonthKey).month}월 근로신청 시간표`}
      </h1>
      <div className='mx-auto grid w-full max-w-[160rem] grid-cols-[minmax(0,1fr)_38rem] items-start gap-[2.4rem] p-[3.4rem]'>
        <WorktimePageClient />
      </div>
    </div>
  );
}
