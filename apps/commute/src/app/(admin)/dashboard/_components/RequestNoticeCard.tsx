'use client';

import Link from 'next/link';
import { IconArrowRight, IconInfo } from '@konkuk-icteam-fe/design-system/assets';
import { WORK_CHANGE_REQUEST_STATUS } from '@/shared/constants/workChangeRequestStatus';
import {
  createStatusFilterHref,
  STATUS_FILTER_ALL,
} from '../../worktime/change-requests/_utils/statusFilter';

type RequestNoticeCardProps = {
  count: number;
};

export default function RequestNoticeCard({ count }: RequestNoticeCardProps) {
  const href = createStatusFilterHref(
    count > 0 ? WORK_CHANGE_REQUEST_STATUS.PENDING : STATUS_FILTER_ALL,
  );

  return (
    <Link
      href={href}
      className='group flex items-center gap-[1.2rem] rounded-[1.2rem] bg-black px-[2rem] py-[1.4rem]'
    >
      <IconInfo aria-hidden className='text-black-1 h-[1.6rem] w-[1.6rem]' />

      <span className='flex min-w-0 flex-1 items-center gap-[4rem]'>
        <span className='caption-12-md text-black-1'>
          근로시간 승인 요청 <strong className='caption-14-bd text-black-1'>{`${count}`}</strong>건
        </span>

        <span className='caption-12-md flex items-center gap-[0.2rem] text-gray-200'>
          요청 내역 보기
          <IconArrowRight />
        </span>
      </span>
    </Link>
  );
}
