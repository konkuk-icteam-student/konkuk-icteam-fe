import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { Dropdown } from '@konkuk-icteam-fe/design-system/ui';
import { formatMonthDayTime } from '@/shared/utils/formatDate';
import type { WorkChangeRequest } from '@/shared/apis/admin/workChangeRequests';
import ScheduleChanges from '../../_components/ScheduleChanges';

// 카드에서 고를 수 있는 처리
const ACTION = { APPROVE: '승인', REJECT: '반려' } as const;

type WorkChangeRequestCardProps = {
  request: WorkChangeRequest;
  // 오른쪽 시간표에서 보고 있는 요청인지
  isSelected: boolean;
  onSelect: () => void;
  onApprove: () => void;
  onReject: () => void;
};

export default function WorkChangeRequestCard({
  request,
  isSelected,
  onSelect,
  onApprove,
  onReject,
}: WorkChangeRequestCardProps) {
  const handleActionChange = (action: string) => {
    if (action === ACTION.APPROVE) onApprove();
    if (action === ACTION.REJECT) onReject();
  };

  return (
    <article
      className={cn(
        'bg-black-1 relative flex flex-col gap-[1.2rem] rounded-[1.2rem] border p-[2rem]',
        isSelected ? 'border-blue' : 'border-gray-50 hover:border-gray-400/40',
      )}
    >
      <div className='flex items-center justify-between gap-[0.8rem]'>
        <h3 className='font-18-bd text-black'>
          <button
            type='button'
            aria-pressed={isSelected}
            aria-label={`${request.userName} 요청 시간표 보기`}
            onClick={onSelect}
            className='cursor-pointer after:absolute after:inset-0 after:rounded-[1.2rem]'
          >
            {request.userName}
          </button>
        </h3>
        <span className='caption-12-md text-gray-500'>
          {`${formatMonthDayTime(request.requestedAt)} 요청`}
        </span>
      </div>

      <ScheduleChanges changes={request} />

      <div className='flex flex-col gap-[0.4rem]'>
        <span className='font-14-bd text-gray-700'>사유</span>
        <p className='caption-14-rg text-gray-700'>{request.reason}</p>
      </div>

      {/* 고른 값은 남기지 않는다. 늘 '처리'로 보이고 고르는 즉시 승인·반려한다.
          드롭다운은 카드 위에 떠 있어 카드 선택이 안 눌리므로, 여기를 눌러도 이 요청을 고른다 */}
      <div className='relative z-10 mt-auto flex justify-end pt-[0.4rem]'>
        <div className='w-[10rem]' onClick={onSelect}>
          <Dropdown
            options={[ACTION.APPROVE, ACTION.REJECT]}
            placeholder='처리'
            value=''
            onChange={handleActionChange}
          />
        </div>
      </div>
    </article>
  );
}
