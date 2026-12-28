import { toISO } from '@konkuk-icteam-fe/design-system/date';
import { formatMonthDay } from '@/shared/utils/formatDate';
import type { WorkScheduleChanges, WorkTimeRange } from '@/shared/apis/admin/workChangeRequests';

type ScheduleGroupProps = {
  label: string;
  labelClassName: string;
  schedules: WorkTimeRange[];
};

const ScheduleGroup = ({ label, labelClassName, schedules }: ScheduleGroupProps) =>
  schedules.length === 0 ? null : (
    <div className='flex flex-col gap-[0.4rem]'>
      <span className={`font-14-bd ${labelClassName}`}>{label}</span>
      {schedules.map(({ date, start, end }) => (
        <span key={`${toISO(date)}-${start}`} className='caption-14-rg text-gray-700'>
          {`${formatMonthDay(date)} ${start} - ${end}`}
        </span>
      ))}
    </div>
  );

type ScheduleChangesProps = {
  changes: WorkScheduleChanges;
};

// 관리자 수정요청·근로시간 관리와 근로학생 신청기록이 함께 쓴다. 요청 한 건에서 뺄 근무(삭제)와 더할 근무(추가). 없는 쪽은 그리지 않는다
export default function ScheduleChanges({ changes }: ScheduleChangesProps) {
  return (
    <>
      <ScheduleGroup label='삭제' labelClassName='text-red' schedules={changes.deleteSchedules} />
      <ScheduleGroup label='추가' labelClassName='text-blue' schedules={changes.addSchedules} />
    </>
  );
}
