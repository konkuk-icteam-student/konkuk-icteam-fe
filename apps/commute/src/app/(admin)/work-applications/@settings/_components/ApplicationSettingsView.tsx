'use client';

import { useState } from 'react';
import { Button } from '@konkuk-icteam-fe/design-system/ui';
import { formatMonthDay, formatMonthDayTime } from '@/shared/utils/formatDate';
import ApplicationCard from '../../_components/ApplicationCard';
import { useWorkApplication } from '../../_components/WorkApplicationProvider';
import getHoursLimits from '../../_utils/getHoursLimits';

export default function ApplicationSettingsView() {
  const {
    application: { settings, canEditSettings },
    startEditing,
  } = useWorkApplication();

  const [isClosed] = useState(() => settings !== null && !canEditSettings);

  if (!settings) return null;

  const { weekly, monthly } = getHoursLimits(settings);

  const rows = [
    {
      title: '신청 기간',
      value: `${formatMonthDayTime(settings.applyStartAt)} - ${formatMonthDayTime(settings.applyEndAt)}`,
    },
    {
      title: '근로시간 기준',
      value: `주간 ${weekly.min} - ${weekly.max}시간 · 월간 ${monthly.min} - ${monthly.max}시간`,
    },
    { title: '동시 근무 최대 인원', value: `${settings.maxConcurrentWorkers}명` },
    {
      title: '근무 불가 날짜',
      value: settings.unavailableDates.map(formatMonthDay).join(', ') || '없음',
    },
    {
      title: '근무 불가 시간대',
      value:
        settings.unavailableTimeRanges.map(({ start, end }) => `${start} - ${end}`).join(', ') ||
        '없음',
    },
  ];

  return (
    <ApplicationCard
      footer={
        <>
          {isClosed && (
            <p className='caption-12-rg text-gray-500'>신청이 마감돼서 기준을 고칠 수 없어요.</p>
          )}
          <Button
            display='inline'
            size='medium'
            color='blue'
            className='w-[14rem]'
            disabled={isClosed}
            onClick={startEditing}
          >
            {isClosed ? '신청 마감' : '수정'}
          </Button>
        </>
      }
    >
      <dl className='grid grid-cols-[14rem_1fr] gap-y-[2rem]'>
        {rows.map(({ title, value }) => (
          <div key={title} className='contents'>
            <dt className='font-14-bd text-black'>{title}</dt>
            <dd className='caption-14-md text-gray-700'>{value}</dd>
          </div>
        ))}
      </dl>
    </ApplicationCard>
  );
}
