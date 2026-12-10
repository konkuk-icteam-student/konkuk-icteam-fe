'use client';

import { useState } from 'react';
import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import useCurrentTime from '@/shared/hooks/useCurrentTime';
import { useToast } from '@/shared/hooks/useToast';
import { getAttendanceSummary } from '../_apis/attendances';
import { DateSelector, NoticePanel, RequestNoticeCard, Schedule, TodoBoard } from './_components';

// 관리자 메인 대시보드
export default function PageClient() {
  const { showToast, toast } = useToast();
  const currentTime = useCurrentTime();
  const { pendingChangeRequestCount } = getAttendanceSummary({ date: currentTime });
  // 오늘 0시
  const [selectedDate, setSelectedDate] = useState(() => parseISO(toISO(new Date())));

  return (
    <div className='flex w-full flex-col gap-[2.4rem]'>
      <header className='flex w-full justify-between'>
        <DateSelector selectedDate={selectedDate} onSelect={setSelectedDate} />
        <RequestNoticeCard count={pendingChangeRequestCount} />
      </header>
      <div className='flex w-full gap-[1.6rem]'>
        <Schedule selectedDate={selectedDate} />
        <TodoBoard selectedDate={selectedDate} onNotify={showToast} />
      </div>

      <NoticePanel onNotify={showToast} />
      {toast}
    </div>
  );
}
