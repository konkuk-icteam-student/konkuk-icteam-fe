'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ConfirmModal, ResultModal } from '@konkuk-icteam-fe/design-system/ui';
import { ROUTES } from '@/shared/constants/routes';
import { useToast } from '@/shared/hooks/useToast';
import { APPLY_LEGEND_ITEMS, SlotStatusLegend, TimeTable } from '@/shared/ui';
import { formatMonthDayTime } from '@/shared/utils/formatDate';
import {
  BackHeader,
  MonthWeekNavigator,
  TimeTableSubmitButtons,
  WorkHoursSummary,
  WorkRuleNotice,
} from '../_components';
import { useApplyPeriod } from '@/shared/hooks/useApplyPeriod';
import { useLeaveGuard, useWorkApply } from '../_hooks';
import { getApplyTimeTable } from '@/app/(student)/_apis/timeTable';

// 근로시간 신청 화면
export default function PageClient() {
  const router = useRouter();
  const { showToast, toast } = useToast();
  const applyPeriod = useApplyPeriod();
  const { settings } = applyPeriod;
  const [data] = useState(() => getApplyTimeTable(applyPeriod));
  const {
    tableWeek,
    days,
    cells,
    hourCount,
    hasChangedSlots,
    resetEdits,
    shortShiftDates,
    submitApplication,
  } = useWorkApply({ data, onBlockedClick: (message) => showToast(message, 'help') });
  const { isLeaveModalOpen, setIsLeaveModalOpen, handleBack, handleLeave } =
    useLeaveGuard(hasChangedSlots);
  const [isApplyDoneModalOpen, setIsApplyDoneModalOpen] = useState(false);

  useEffect(() => {
    if (!applyPeriod.isApplyOpen) router.replace(ROUTES.TIMETABLE);
  }, [applyPeriod.isApplyOpen, router]);

  const handleSubmit = () => {
    submitApplication();
    setIsApplyDoneModalOpen(true);
  };

  const handleApplyDoneModalOpenChange = (open: boolean) => {
    setIsApplyDoneModalOpen(open);

    if (!open) router.replace(ROUTES.TIMETABLE);
  };

  return (
    <div className='flex w-full flex-col gap-[2rem] px-[2rem] py-[2.4rem]'>
      <BackHeader
        title='근로시간 신청'
        year={tableWeek.year}
        month={tableWeek.month}
        onBack={handleBack}
      />

      <MonthWeekNavigator tableWeek={tableWeek} />

      <TimeTable days={days} cells={cells} />

      <WorkRuleNotice
        settings={settings}
        notices={[
          `${applyPeriod.month}월은 한 타임에 최대 ${settings?.maxConcurrentWorkers ?? 0}명까지 배정돼요. 다른 팀 회의 시간과 겹치지 않게 확인해 주세요.`,
        ]}
      >
        <SlotStatusLegend items={APPLY_LEGEND_ITEMS} />
      </WorkRuleNotice>
      {/* 고른 칸을 반영한 근무시간 */}
      {settings && (
        <WorkHoursSummary
          items={[
            {
              title: `${tableWeek.week}주차 근무시간`,
              hours: hourCount.week,
              maxHours: settings.weeklyMaxHours,
            },
            {
              title: `${tableWeek.month}월 근무시간`,
              hours: hourCount.month,
              maxHours: settings.monthlyMaxHours,
            },
          ]}
        />
      )}
      <TimeTableSubmitButtons
        hasChangedSlots={hasChangedSlots}
        shortShiftDates={shortShiftDates}
        submitLabel='신청하기'
        onReset={resetEdits}
        onSubmit={handleSubmit}
      />
      <ConfirmModal
        open={isLeaveModalOpen}
        handleOpenChange={setIsLeaveModalOpen}
        title='신청을 그만두고 나갈까요?'
        description='고른 근무 시간은 저장되지 않아요.'
        buttons={[
          { label: '계속 신청', tone: 'subtle_2', color: 'black' },
          { label: '나가기', color: 'red', onClick: handleLeave },
        ]}
      />
      <ResultModal
        open={isApplyDoneModalOpen}
        handleOpenChange={handleApplyDoneModalOpenChange}
        type='success'
        title='근로 신청이 완료되었어요'
        description={
          settings
            ? `${formatMonthDayTime(settings.applyEndDate)} 마감 전까지 다시 바꿀 수 있어요.`
            : undefined
        }
        buttons={[{ label: '확인', color: 'blue' }]}
      />
      {toast}
    </div>
  );
}
