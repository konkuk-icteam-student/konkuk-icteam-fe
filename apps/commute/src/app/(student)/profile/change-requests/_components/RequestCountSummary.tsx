import { cn } from '@konkuk-icteam-fe/design-system/cn';
import type { WorkChangeRequestCounts } from '@/shared/apis/student/workChangeRequests';
import {
  WORK_CHANGE_REQUEST_STATUS,
  WORK_CHANGE_REQUEST_STATUS_THEME,
} from '@/shared/constants/workChangeRequestStatus';

type RequestCountSummaryProps = {
  counts: WorkChangeRequestCounts;
};

const COUNT_TILES = [
  {
    countKey: 'pending',
    statusCode: WORK_CHANGE_REQUEST_STATUS.PENDING,
    tileClassName: 'bg-gray-50',
    labelClassName: 'text-gray-500',
  },
  {
    countKey: 'approved',
    statusCode: WORK_CHANGE_REQUEST_STATUS.APPROVED,
    tileClassName: 'bg-blue/10',
    labelClassName: 'text-blue',
  },
  {
    countKey: 'rejected',
    statusCode: WORK_CHANGE_REQUEST_STATUS.REJECTED,
    tileClassName: 'bg-red/10',
    labelClassName: 'text-red',
  },
] as const;

export default function RequestCountSummary({ counts }: RequestCountSummaryProps) {
  return (
    <section className='flex flex-col gap-[1.2rem] rounded-[0.6rem] border border-gray-50 px-[2rem] py-[1.6rem]'>
      <div className='flex items-center justify-between'>
        <h2 className='font-14-bd text-black'>근무신청현황</h2>
        <p className='caption-12-md text-gray-400'>{`총 신청 ${counts.total}건`}</p>
      </div>
      <dl className='grid grid-cols-3 gap-[0.8rem]'>
        {COUNT_TILES.map(({ countKey, statusCode, tileClassName, labelClassName }) => (
          <div
            key={countKey}
            className={cn(
              'flex flex-col items-center gap-[0.4rem] rounded-[0.6rem] px-[0.8rem] py-[1.2rem]',
              tileClassName,
            )}
          >
            <dt className={cn('caption-12-md', labelClassName)}>
              {WORK_CHANGE_REQUEST_STATUS_THEME[statusCode].label}
            </dt>
            <dd className='font-16-bd text-black'>{`${counts[countKey]}건`}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
