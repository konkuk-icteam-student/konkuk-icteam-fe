'use client';

import { ConfirmModal, Textarea } from '@konkuk-icteam-fe/design-system/ui';
import type { WorkSlotRequest } from '@/app/(student)/_apis/workSchedules';
import { formatMonthDayWithWeekday } from '@/shared/utils/formatDate';

type ChangeRequestModalProps = {
  open: boolean;
  deleteSlots: WorkSlotRequest[];
  addSlots: WorkSlotRequest[];
  reason: string;
  onReasonChange: (reason: string) => void;
  onClose: () => void;
  onSubmit: () => void;
};

export default function ChangeRequestModal({
  open,
  deleteSlots,
  addSlots,
  reason,
  onReasonChange,
  onClose,
  onSubmit,
}: ChangeRequestModalProps) {
  return (
    <ConfirmModal
      open={open}
      handleOpenChange={(nextOpen) => !nextOpen && onClose()}
      title='근로시간 수정 요청'
      buttons={[
        { label: '취소', tone: 'subtle_2', color: 'gray', size: 'medium' },
        {
          label: '요청 보내기',
          color: 'blue',
          size: 'medium',
          disabled: reason.trim().length === 0,
          onClick: onSubmit,
        },
      ]}
    >
      <div className='flex flex-col gap-[1.2rem]'>
        <ScheduleChangeList label='삭제' tone='red' slots={deleteSlots} />
        <ScheduleChangeList label='추가' tone='blue' slots={addSlots} />
      </div>
      <Textarea
        aria-label='수정 사유'
        placeholder='수정 사유를 입력해 주세요.'
        rows={4}
        value={reason}
        onChange={(event) => onReasonChange(event.target.value)}
        className='resize-none'
      />
    </ConfirmModal>
  );
}

type ScheduleChangeListProps = {
  label: string;
  tone: 'red' | 'blue';
  slots: WorkSlotRequest[];
};

const ScheduleChangeList = ({ label, tone, slots }: ScheduleChangeListProps) => {
  if (slots.length === 0) return null;

  return (
    <div className='flex flex-col gap-[0.4rem]'>
      <p className={tone === 'red' ? 'caption-12-md text-red' : 'caption-12-md text-blue'}>
        {`${label} ${slots.length}건`}
      </p>
      <ul className='caption-14-md flex flex-col gap-[0.2rem] text-black'>
        {slots.map(({ date, start, end }) => (
          <li key={`${date.getTime()}-${start}`}>
            {`${formatMonthDayWithWeekday(date)} ${start} - ${end}`}
          </li>
        ))}
      </ul>
    </div>
  );
};
