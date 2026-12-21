import Link from 'next/link';
import { IconArrowRight } from '@konkuk-icteam-fe/design-system/assets';
import { ROUTES } from '@/shared/constants/routes';
import { formatMonthDayTime } from '@/shared/utils/formatDate';
import type { WorkChangeRequest } from '@/shared/apis/admin/workChangeRequests';
import ScheduleChanges from '../../_components/ScheduleChanges';

type PendingRequestPreviewProps = {
  pendingCount: number;
  requests: WorkChangeRequest[];
};

export default function PendingRequestPreview({
  pendingCount,
  requests,
}: PendingRequestPreviewProps) {
  return (
    <aside className='bg-black-1 flex flex-col gap-[1.6rem] rounded-[1.6rem] border border-gray-50 p-[2.4rem] shadow-[0_4px_20px_0_rgba(0,0,0,0.04)]'>
      <div className='flex items-center justify-between'>
        <h2 className='font-16-bd text-black'>
          승인 대기 <span className='text-blue'>{pendingCount}</span>건
        </h2>
        <Link
          href={ROUTES.ADMIN_CHANGE_REQUESTS}
          className='caption-12-md flex items-center gap-[0.2rem] text-gray-500 hover:text-black'
        >
          전체 보기
          <IconArrowRight />
        </Link>
      </div>

      {requests.length === 0 ? (
        <p className='caption-14-rg py-[2rem] text-center text-gray-500'>
          승인을 기다리는 요청이 없습니다.
        </p>
      ) : (
        <ul className='flex flex-col divide-y divide-gray-50'>
          {requests.map(({ requestId, userName, requestedAt, deleteSchedules, addSchedules }) => (
            <li
              key={requestId}
              className='flex flex-col gap-[0.6rem] py-[1.2rem] first:pt-0 last:pb-0'
            >
              <div className='flex items-center justify-between gap-[0.8rem]'>
                <span className='font-14-bd text-black'>{userName}</span>
                <span className='caption-12-md text-gray-500'>
                  {`${formatMonthDayTime(requestedAt)} 요청`}
                </span>
              </div>
              <ScheduleChanges changes={{ deleteSchedules, addSchedules }} />
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
