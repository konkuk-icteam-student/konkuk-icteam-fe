'use client';

import { useState } from 'react';
import { ConfirmModal, ResultModal } from '@konkuk-icteam-fe/design-system/ui';
import { useToast } from '@/shared/hooks/useToast';
import { SlotStatusLegend, STUDENT_CHANGE_REQUEST_LEGEND_ITEMS, TimeTable } from '@/shared/ui';
import { getThisMonthTimeTable } from '@/app/(student)/_apis/timeTable';
import ChangeRequestModal from './_components/ChangeRequestModal';
import {
  BackHeader,
  WeekTabs,
  WorkHoursSummary,
  WorkRuleNotice,
  TimeTableSubmitButtons,
} from '../_components';
import { useChangeRequest } from './_hooks/useChangeRequest';

export default function PageClient() {
  const { showToast, toast } = useToast();
  const [data] = useState(() => getThisMonthTimeTable());
  const { limits } = data;
  const {
    tableWeek,
    days,
    cells,
    hourCount,
    hasChangedSlots,
    resetEdits,
    deleteSlots,
    addSlots,
    shortShiftDates,
    openedModal,
    closeModal,
    handleBack,
    openReason,
    leave,
    finish,
    reason,
    setReason,
    submit,
  } = useChangeRequest({
    data,
    onBlockedClick: (message) => showToast(message, 'help'),
    onSubmitError: (message) => showToast(message),
  });

  return (
    <div className='flex w-full flex-col gap-[2rem] pb-[2rem]'>
      <header className='bg-black-1 sticky top-0 z-10 flex flex-col pt-[2rem]'>
        <BackHeader
          title='근로시간 수정 요청'
          year={tableWeek.year}
          month={tableWeek.month}
          onBack={handleBack}
        />
        <WeekTabs tableWeek={tableWeek} />
      </header>
      <TimeTable days={days} cells={cells} />

      <WorkRuleNotice limits={limits}>
        <SlotStatusLegend items={STUDENT_CHANGE_REQUEST_LEGEND_ITEMS} />
      </WorkRuleNotice>

      <WorkHoursSummary tableWeek={tableWeek} hourCount={hourCount} limits={limits} />

      <TimeTableSubmitButtons
        hasChangedSlots={hasChangedSlots}
        shortShiftDates={shortShiftDates}
        submitLabel='수정 요청'
        onReset={resetEdits}
        onSubmit={openReason}
      />

      <ConfirmModal
        open={openedModal === 'leave'}
        handleOpenChange={(open) => !open && closeModal('leave')}
        title='수정을 그만두고 나갈까요?'
        description='표시한 추가·삭제 내용은 저장되지 않아요.'
        buttons={[
          { label: '계속 수정', tone: 'subtle_2', color: 'black' },
          { label: '나가기', color: 'red', onClick: leave },
        ]}
      />
      <ChangeRequestModal
        open={openedModal === 'reason'}
        deleteSlots={deleteSlots}
        addSlots={addSlots}
        reason={reason}
        onReasonChange={setReason}
        onClose={() => closeModal('reason')}
        onSubmit={submit}
      />
      <ResultModal
        open={openedModal === 'done'}
        handleOpenChange={(open) => !open && finish()}
        type='success'
        title='수정 요청이 완료되었어요'
        description='관리자가 승인하면 시간표에 반영돼요!'
        descriptionClassName='whitespace-pre-line text-center'
        buttons={[{ label: '확인', color: 'blue' }]}
      />
      {toast}
    </div>
  );
}
