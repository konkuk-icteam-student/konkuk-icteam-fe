'use client';

import { useToast } from '@/shared/hooks/useToast';
import DateBoard from './_components/schedule/Schedule';
import NoticePanel from './_components/notice/NoticePanel';
import { getAttendanceSummary } from '../_apis/attendances';
import useCurrentTime from '@/shared/hooks/useCurrentTime';
import RequestNoticeCard from './_components/RequestNoticeCard';
import { useState } from 'react';
import { toISO } from '@konkuk-icteam-fe/design-system/date';
import DateSelector from './_components/DateSelector';
import Task from './_components/task/Task';

// 관리자 메인 대시보드
export default function PageClient() {
  const { showToast, toast } = useToast();
  const currentTime = useCurrentTime();
  const { pendingChangeRequestCount } = getAttendanceSummary({ date: currentTime });
  const [selectedDateKey, setSelectedDateKey] = useState(() => toISO(new Date()));

  return (
    <div className='flex w-full flex-col gap-[2.4rem]'>
      <header className='flex w-full justify-between'>
        <DateSelector selectedDateKey={selectedDateKey} onSelect={setSelectedDateKey} />
        <RequestNoticeCard count={pendingChangeRequestCount} />
      </header>
      <div className='flex w-full gap-[1.6rem]'>
        <DateBoard selectedDateKey={selectedDateKey} />
        <Task selectedDateKey={selectedDateKey} onNotify={showToast} />
      </div>

      <NoticePanel onNotify={showToast} />
      {toast}
    </div>
  );
}
