'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ConfirmModal, ResultModal } from '@konkuk-icteam-fe/design-system/ui';
import { ROUTES } from '@/shared/constants/routes';
import { useToast } from '@/shared/hooks/useToast';
import { CHANGE_REQUEST_LEGEND_ITEMS, SlotStatusLegend, TimeTable } from '@/shared/ui';
import {
  BackHeader,
  MonthWeekNavigator,
  WorkHoursSummary,
  WorkRuleNotice,
  TimeTableSubmitButtons,
} from '../_components';
import { useLeaveGuard, useWorkChangeRequest } from '../_hooks';
import { getThisMonthTimeTable } from '@/app/(student)/_apis/timeTable';
import ChangeRequestModal from './_components/ChangeRequestModal';

// 근로시간 수정 요청
export default function PageClient() {
  const router = useRouter();
  const { showToast, toast } = useToast();
  const [data] = useState(() => getThisMonthTimeTable());
  const { settings } = data;
  const {
    tableWeek,
    days,
    cells,
    hourCount,
    hasChangedSlots,
    resetEdits,
    deleteSchedules,
    addSchedules,
    shortShiftDates,
    submitChangeRequest,
  } = useWorkChangeRequest({
    data,
    onBlockedClick: (message) => showToast(message, 'help'),
  });
  const [isReasonModalOpen, setIsReasonModalOpen] = useState(false);
  const [isRequestDoneModalOpen, setIsRequestDoneModalOpen] = useState(false);
  const { isLeaveModalOpen, setIsLeaveModalOpen, handleBack, handleLeave } =
    useLeaveGuard(hasChangedSlots);

  const handleSubmit = (reason: string) => {
    submitChangeRequest(reason);
    setIsReasonModalOpen(false);
    setIsRequestDoneModalOpen(true);
  };

  const handleRequestDoneModalOpenChange = (open: boolean) => {
    setIsRequestDoneModalOpen(open);

    if (!open) router.replace(ROUTES.TIMETABLE);
  };

  return (
    <div className='flex w-full flex-col gap-[2rem] px-[2rem] py-[2.4rem]'>
      <BackHeader
        title='근로시간 수정 요청'
        year={tableWeek.year}
        month={tableWeek.month}
        onBack={handleBack}
      />
      <MonthWeekNavigator tableWeek={tableWeek} />

      <TimeTable days={days} cells={cells} />

      <WorkRuleNotice settings={settings}>
        <SlotStatusLegend items={CHANGE_REQUEST_LEGEND_ITEMS} />
      </WorkRuleNotice>
      {/* 추가·삭제 예정을 반영한 근무시간 */}
      <WorkHoursSummary
        items={[
          {
            title: `${tableWeek.week}주차 근무시간`,
            hours: hourCount.week,
            maxHours: settings?.weeklyMaxHours || 0,
          },
          {
            title: `${tableWeek.month}월 근무시간`,
            hours: hourCount.month,
            maxHours: settings?.monthlyMaxHours || 0,
          },
        ]}
      />

      <TimeTableSubmitButtons
        hasChangedSlots={hasChangedSlots}
        shortShiftDates={shortShiftDates}
        submitLabel='수정 요청'
        onReset={resetEdits}
        onSubmit={() => setIsReasonModalOpen(true)}
      />

      {/* modals: edit, change request, request done */}
      <ConfirmModal
        open={isLeaveModalOpen}
        handleOpenChange={setIsLeaveModalOpen}
        title='수정을 그만두고 나갈까요?'
        description='표시한 추가·삭제 내용은 저장되지 않아요.'
        buttons={[
          { label: '계속 수정', tone: 'subtle_2', color: 'black' },
          { label: '나가기', color: 'red', onClick: handleLeave },
        ]}
      />
      <ChangeRequestModal
        open={isReasonModalOpen}
        deleteSchedules={deleteSchedules}
        addSchedules={addSchedules}
        onClose={() => setIsReasonModalOpen(false)}
        onSubmit={handleSubmit}
      />
      <ResultModal
        open={isRequestDoneModalOpen}
        handleOpenChange={handleRequestDoneModalOpenChange}
        type='success'
        title='수정 요청이 완료되었어요'
        description={
          '관리자가 승인하면 시간표에 반영돼요.\n요청 사실을 카카오톡 1:1 채팅으로 꼭 알려 주세요.'
        }
        descriptionClassName='whitespace-pre-line text-center'
        buttons={[{ label: '확인', color: 'blue' }]}
      />
      {toast}
    </div>
  );
}
