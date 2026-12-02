'use client';

import Link from 'next/link';

import { IconArrowRight, IconWorkRequest } from '@konkuk-icteam-fe/design-system/assets';

import { ROUTES } from '@/shared/constants/routes';
import { useApplyPeriod } from '@/shared/hooks/useApplyPeriod';
import { formatMonthDayTime } from '@/shared/utils/formatDate';

export default function ApplyOpenBanner() {
  const { month, isApplyOpen, settings } = useApplyPeriod();

  if (!isApplyOpen || !settings) return null;

  return (
    <Link
      href={ROUTES.TIMETABLE_APPLY}
      className='flex min-h-[5.6rem] items-center gap-[1.2rem] px-[2.4rem] transition-colors hover:bg-gray-50'
    >
      <IconWorkRequest aria-hidden className='text-blue h-[2rem] w-[2rem] shrink-0' />
      <p className='caption-14-md min-w-0 flex-1 text-black'>
        {`${month}월 근로 신청`}
        <span className='caption-12-md text-gray-500'>{` · ${formatMonthDayTime(settings.applyEndDate)}까지`}</span>
      </p>
      <IconArrowRight aria-hidden className='text-blue h-[2rem] w-[2rem] shrink-0' />
    </Link>
  );
}
