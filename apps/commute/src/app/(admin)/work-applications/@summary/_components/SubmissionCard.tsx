import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { StateChip } from '@konkuk-icteam-fe/design-system/ui';
import { formatMonthDayTime } from '@/shared/utils/formatDate';
import { formatWorkDuration } from '@/shared/utils/time';
import type {
  SubmissionStatus,
  WorkApplicationSubmission,
} from '@/shared/apis/admin/workApplications';

type SubmissionCardProps = Omit<WorkApplicationSubmission, 'memberId' | 'grade'>;

// 신청 상태별 칩 문구와 색
const STATUS_CHIP: Record<SubmissionStatus, { label: string; tone: 'blue' | 'gray' }> = {
  MET: { label: '충족', tone: 'blue' },
  UNMET: { label: '미충족', tone: 'gray' },
  NOT_SUBMITTED: { label: '미제출', tone: 'gray' },
};

// 근로장학생 한 명의 제출 카드
export default function SubmissionCard({
  name,
  department,
  studentId,
  submittedMinutes,
  lastAppliedAt,
  status,
}: SubmissionCardProps) {
  const isMet = status === 'MET';

  return (
    <li className='flex flex-col gap-[0.4rem] rounded-[1.2rem] border border-gray-50 p-[1.4rem]'>
      <div className='flex items-center justify-between gap-[0.8rem]'>
        <span className='font-14-bd text-black'>{name}</span>
        <StateChip label={STATUS_CHIP[status].label} tone={STATUS_CHIP[status].tone} />
      </div>
      <span className='caption-12-rg truncate text-gray-500'>
        {[department, studentId].join(' · ')}
      </span>
      <div className='caption-12-rg flex items-center justify-between gap-[0.8rem] text-gray-500'>
        <span>
          총 제출시간{' '}
          <span className={cn('caption-12-md', isMet ? 'text-black' : 'text-red')}>
            {formatWorkDuration(submittedMinutes)}
          </span>
        </span>
        <span>{lastAppliedAt ? `최근 신청 ${formatMonthDayTime(lastAppliedAt)}` : '미제출'}</span>
      </div>
    </li>
  );
}
