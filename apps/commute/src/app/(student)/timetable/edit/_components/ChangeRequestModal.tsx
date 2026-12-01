'use client';

import { useState } from 'react';
import { ConfirmModal, Textarea } from '@konkuk-icteam-fe/design-system/ui';
import type { WorkTimeRange } from '@/app/(student)/_apis/common';
import { formatMonthDayWithWeekday } from '@/shared/utils/formatDate';

type ChangeRequestModalProps = {
  open: boolean;
  deleteSchedules: WorkTimeRange[];
  addSchedules: WorkTimeRange[];
  onClose: () => void;
  onSubmit: (reason: string) => void;
};

export default function ChangeRequestModal({
  open,
  deleteSchedules,
  addSchedules,
  onClose,
  onSubmit,
}: ChangeRequestModalProps) {
  const [reason, setReason] = useState('');
  const trimmedReason = reason.trim();

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) return;
    onClose();
  };

  const handleSubmit = () => {
    onSubmit(trimmedReason);
    setReason('');
  };

  return (
    <ConfirmModal
      open={open}
      handleOpenChange={handleOpenChange}
      title='근로시간 수정 요청'
      buttons={[
        { label: '취소', tone: 'subtle_2', color: 'gray', size: 'medium' },
        {
          label: '요청 보내기',
          color: 'blue',
          size: 'medium',
          disabled: trimmedReason.length === 0,
          onClick: handleSubmit,
        },
      ]}
    >
      <div className='flex flex-col gap-[1.2rem]'>
        <ScheduleChangeList label='삭제' tone='red' schedules={deleteSchedules} />
        <ScheduleChangeList label='추가' tone='blue' schedules={addSchedules} />
      </div>
      <Textarea
        aria-label='수정 사유'
        placeholder='수정 사유를 입력해 주세요. 관리자가 승인할 때 확인해요.'
        rows={4}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        className='resize-none'
      />
    </ConfirmModal>
  );
}

type ScheduleChangeListProps = {
  label: string;
  tone: 'red' | 'blue';
  schedules: WorkTimeRange[];
};

const ScheduleChangeList = ({ label, tone, schedules }: ScheduleChangeListProps) => {
  if (schedules.length === 0) return null;

  return (
    <div className='flex flex-col gap-[0.4rem]'>
      <p className={tone === 'red' ? 'caption-12-md text-red' : 'caption-12-md text-blue'}>
        {`${label} ${schedules.length}건`}
      </p>
      <ul className='caption-14-md flex flex-col gap-[0.2rem] text-black'>
        {schedules.map(({ date, start, end }) => (
          <li key={`${date.getTime()}-${start}`}>
            {`${formatMonthDayWithWeekday(date)} ${start} - ${end}`}
          </li>
        ))}
      </ul>
    </div>
  );
};
