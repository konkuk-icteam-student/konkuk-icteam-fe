import { StateChip } from '@konkuk-icteam-fe/design-system/ui';
import type { MyWorkChangeRequest } from '@/shared/apis/student/workChangeRequests';
import {
  WORK_CHANGE_REQUEST_STATUS,
  WORK_CHANGE_REQUEST_STATUS_THEME,
} from '@/shared/constants/workChangeRequestStatus';
import { ScheduleChanges } from '@/shared/ui';
import { formatMonthDayTime } from '@/shared/utils/formatDate';

type RequestCardProps = {
  request: MyWorkChangeRequest;
};

export default function RequestCard({
  request: { status, requestedAt, deleteItems, addItems, reason, rejectReason },
}: RequestCardProps) {
  const { label, tone } = WORK_CHANGE_REQUEST_STATUS_THEME[WORK_CHANGE_REQUEST_STATUS[status]];

  return (
    <article className='flex flex-col gap-[1.2rem] rounded-[0.6rem] border border-gray-50 p-[2rem]'>
      <div className='flex items-center justify-between'>
        <StateChip label={label} tone={tone} />
        <p className='caption-12-md text-gray-500'>{`${formatMonthDayTime(requestedAt)} 요청`}</p>
      </div>
      <ScheduleChanges changes={{ deleteSchedules: deleteItems, addSchedules: addItems }} />
      <div className='flex flex-col gap-[0.4rem] text-gray-700'>
        <span className='font-14-bd'>사유</span>
        <p className='caption-14-rg break-words whitespace-pre-line'>{reason}</p>
      </div>
      {rejectReason && (
        <div className='flex flex-col gap-[0.4rem] text-gray-700'>
          <span className='font-14-bd text-red'>반려 사유</span>
          <p className='caption-14-rg break-words whitespace-pre-line'>{rejectReason}</p>
        </div>
      )}
    </article>
  );
}
