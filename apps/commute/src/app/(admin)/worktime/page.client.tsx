'use client';

import { useState } from 'react';
import { Toggle } from '@konkuk-icteam-fe/design-system/ui';
import { formatMonthDay } from '@/shared/utils/formatDate';

import { useScheduleWeek } from './_hooks/useScheduleWeek';
import Grid from './_components/schedule/Grid';
import Header from './_components/schedule/Header';
import WorkerTimePanel from './_components/WorkerTimePanel';
import { IconFilter } from '@konkuk-icteam-fe/design-system/assets';
import { WorkerSearch } from '@/shared/ui';
import { searchWorkers, type Member } from '@/app/(admin)/_apis/members';

export default function PageClient() {
  const [isEditMode, setIsEditMode] = useState(false);
  const [filteredWorker, setFilteredWorker] = useState<Member | null>(null);
  const {
    weekStartKey,
    canMoveNext,
    handleWeekMove,
    days,
    maxConcurrentWorkers,
    nextMonthApplication,
    handleWorkerAdd,
    handleWorkerRemove,
  } = useScheduleWeek();

  return (
    <>
      <section className='bg-black-1 flex flex-col gap-[2rem] rounded-[1.2rem] border border-gray-50 p-[2.4rem]'>
        <div className='flex items-center justify-between gap-[1.6rem]'>
          <Header
            weekStartKey={weekStartKey}
            canMoveNext={canMoveNext}
            handleWeekMove={handleWeekMove}
          />
          <Toggle
            checked={isEditMode}
            label='편집하기'
            onCheckedChange={() => setIsEditMode((prev) => !prev)}
          />
        </div>

        {nextMonthApplication.settings && nextMonthApplication.applicationStatus === 'OPEN' && (
          <p className='caption-14-md bg-blue/10 rounded-[0.8rem] px-[1.6rem] py-[1.2rem] text-black'>
            {`${nextMonthApplication.month}월은 학생 신청을 받는 중이에요 (~${formatMonthDay(nextMonthApplication.settings.applyEndAt)}). 신청이 끝나기 전까지는 ${nextMonthApplication.month}월 근무를 고칠 수 없어요.`}
          </p>
        )}

        <Grid
          days={days}
          maxConcurrentWorkers={maxConcurrentWorkers}
          focusedUserId={filteredWorker?.memberId ?? null}
          isEditMode={isEditMode}
          onWorkerAdd={handleWorkerAdd}
          onWorkerRemove={handleWorkerRemove}
        />
      </section>

      <div className='sticky top-[2.4rem] flex flex-col gap-[1.6rem]'>
        <aside className='bg-black-1 flex items-center gap-[1.2rem] rounded-[1.6rem] border border-gray-50 p-[2.4rem] shadow-[0_4px_20px_0_rgba(0,0,0,0.04)]'>
          <IconFilter />
          <WorkerSearch
            placeholder='이름을 입력하여 시간 확인'
            search={searchWorkers}
            onSelect={setFilteredWorker}
            className='flex-1'
          />
        </aside>
        {filteredWorker && (
          <WorkerTimePanel
            member={filteredWorker}
            weekStartKey={weekStartKey}
            onClose={() => setFilteredWorker(null)}
          />
        )}
      </div>
    </>
  );
}
