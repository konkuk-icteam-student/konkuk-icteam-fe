'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ConfirmModal, ResultModal } from '@konkuk-icteam-fe/design-system/ui';
import { ROUTES } from '@/shared/constants/routes';
import { useToast } from '@/shared/hooks/useToast';
import { APPLY_LEGEND_ITEMS, SlotStatusLegend, TimeTable } from '@/shared/ui';
import { formatMonthDay } from '@/shared/utils/formatDate';
import { useApplyPeriod } from '@/shared/hooks/useApplyPeriod';
import { getApplyTimeTable } from '@/shared/apis/student/timeTable';
import {
  BackHeader,
  WeekTabs,
  TimeTableSubmitButtons,
  WorkHoursSummary,
  WorkRuleNotice,
} from '../_components';
import { useApply } from './_hooks/useApply';

export default function PageClient() {
  const router = useRouter();
  const { showToast, toast } = useToast();
  const applyPeriod = useApplyPeriod();

  const [data] = useState(() => getApplyTimeTable(applyPeriod));
  const { limits, maxConcurrentWorkers } = data;
  const {
    tableWeek,
    days,
    cells,
    hourCount,
    hasChangedSlots,
    resetEdits,
    shortShiftDates,
    openedModal,
    closeModal,
    handleBack,
    leave,
    finish,
    submit,
  } = useApply({
    data,
    onBlockedClick: (message) => showToast(message, 'help'),
    onSubmitError: (message) => showToast(message),
  });

  useEffect(() => {
    if (!applyPeriod.isApplyOpen) router.replace(ROUTES.TIMETABLE);
  }, [applyPeriod.isApplyOpen, router]);

  return (
    <div className='relative flex w-full flex-col gap-[2rem] pb-[2rem]'>
      <header className='bg-black-1 sticky top-0 z-10 flex flex-col pt-[2rem]'>
        <BackHeader
          title='근로시간 신청'
          year={tableWeek.year}
          month={tableWeek.month}
          onBack={handleBack}
        />
        <WeekTabs tableWeek={tableWeek} />
      </header>
      <TimeTable days={days} cells={cells} />

      <WorkRuleNotice
        limits={limits}
        notices={[
          `${applyPeriod.month}월은 한 타임에 최대 ${maxConcurrentWorkers}명까지 배정돼요. 다른 팀 회의 시간과 겹치지 않게 확인해 주세요.`,
        ]}
      >
        <SlotStatusLegend items={APPLY_LEGEND_ITEMS} />
      </WorkRuleNotice>
      {/* 고른 칸을 반영한 근무시간 */}
      <WorkHoursSummary tableWeek={tableWeek} hourCount={hourCount} limits={limits} />
      <TimeTableSubmitButtons
        hasChangedSlots={hasChangedSlots}
        shortShiftDates={shortShiftDates}
        submitLabel='신청하기'
        onReset={resetEdits}
        onSubmit={submit}
      />

      <ConfirmModal
        open={openedModal === 'leave'}
        handleOpenChange={(open) => !open && closeModal('leave')}
        title='신청을 그만두고 나갈까요?'
        description='고른 근무 시간은 저장되지 않아요.'
        buttons={[
          { label: '계속 신청', tone: 'subtle_2', color: 'black' },
          { label: '나가기', color: 'red', onClick: leave },
        ]}
      />
      <ResultModal
        open={openedModal === 'done'}
        handleOpenChange={(open) => !open && finish()}
        type='success'
        title='근로 신청이 완료되었어요'
        description={
          applyPeriod.applyEndDate
            ? `${formatMonthDay(applyPeriod.applyEndDate)} 마감 전까지 다시 바꿀 수 있어요.`
            : undefined
        }
        buttons={[{ label: '확인', color: 'blue' }]}
      />
      {toast}
    </div>
  );
}
