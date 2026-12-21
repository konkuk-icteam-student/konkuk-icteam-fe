'use client';

import { useState } from 'react';
import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import useCurrentTime from '@/shared/hooks/useCurrentTime';
import { useToast } from '@/shared/hooks/useToast';
import { getAttendanceSummary } from '@/shared/apis/admin/attendances';
import {
  AttendanceSummaryCards,
  DateSelector,
  NoticePanel,
  RequestNoticeCard,
  RestDayNotice,
  Schedule,
  TodoBoard,
} from './_components';
import useDailyAttendances from './_hooks/useDailyAttendances';

// 관리자 메인 대시보드
export default function PageClient() {
  const { showToast, toast } = useToast();
  const currentTime = useCurrentTime();
  // 승인 요청은 고른 날짜와 상관없이 이번 달 기준이다
  const { pendingChangeRequestCount } = getAttendanceSummary({ date: currentTime });
  // 오늘 0시
  const [selectedDate, setSelectedDate] = useState(() => parseISO(toISO(new Date())));
  const { attendances, summary, isRestDay, updateStatus } = useDailyAttendances(
    selectedDate,
    showToast,
  );

  return (
    <div className='flex w-full flex-col gap-[2.4rem]'>
      <header className='flex w-full items-center justify-between'>
        <DateSelector selectedDate={selectedDate} onSelect={setSelectedDate} />
        <RequestNoticeCard count={pendingChangeRequestCount} />
      </header>

      {isRestDay ? (
        <RestDayNotice date={selectedDate} onDateMove={setSelectedDate} />
      ) : (
        <>
          <AttendanceSummaryCards summary={summary} />
          <div className='flex w-full gap-[1.6rem]'>
            <Schedule attendances={attendances} onStatusChange={updateStatus} />
            <TodoBoard selectedDate={selectedDate} attendances={attendances} onNotify={showToast} />
          </div>
        </>
      )}

      <NoticePanel onNotify={showToast} />
      {toast}
    </div>
  );
}
