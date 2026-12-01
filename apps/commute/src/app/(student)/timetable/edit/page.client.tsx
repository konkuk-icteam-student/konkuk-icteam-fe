'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import {
  BottomCTAButton,
  Button,
  ConfirmModal,
  ResultModal,
} from '@konkuk-icteam-fe/design-system/ui';

import { ROUTES } from '@/shared/constants/routes';
import { SCHEDULE_CHANGE_RULES } from '@/shared/constants/workHours';
import { useToast } from '@/shared/hooks/useToast';
import { CHANGE_REQUEST_LEGEND_ITEMS, SlotStatusLegend, TimeTable } from '@/shared/ui';

import {
  BackHeader,
  MonthWeekNavigator,
  RefreshableInfo,
  ShortShiftModal,
  WorkHoursSummary,
  WorkRuleNotice,
} from '../_components';
import { useLeaveGuard } from '../_hooks';
import ChangeRequestModal from './_components/ChangeRequestModal';
import { useWorkChangeRequest } from './_hooks/useWorkChangeRequest';

// 근로시간 수정 요청 화면. 칸을 눌러 추가·삭제 예정을 표시하고 한 번에 요청한다.
export default function PageClient() {
  const router = useRouter();
  const { showToast, toast } = useToast();
  const {
    tableWeek,
    settings,
    days,
    cells,
    hourCount,
    hasChangedSlots,
    resetEdits,
    usedChangeCount,
    isChangeLimitReached,
    deleteSchedules,
    addSchedules,
    refresh,
    getShortShiftDates,
    submitChangeRequest,
  } = useWorkChangeRequest({ onBlockedClick: (message) => showToast(message, 'help') });
  const [shortShiftDates, setShortShiftDates] = useState<string[]>([]);
  const [isReasonModalOpen, setIsReasonModalOpen] = useState(false);
  const [isRequestDoneModalOpen, setIsRequestDoneModalOpen] = useState(false);
  const { isLeaveModalOpen, setIsLeaveModalOpen, handleBack, handleLeave } =
    useLeaveGuard(hasChangedSlots);

  // 1회 최소 근무 시간을 못 채운 날이 있으면 알려 주고, 없으면 사유를 받는다
  const handleRequestClick = () => {
    const nextShortShiftDates = getShortShiftDates();

    if (nextShortShiftDates.length > 0) {
      setShortShiftDates(nextShortShiftDates);
      return;
    }

    setIsReasonModalOpen(true);
  };

  // 사유를 받아 보내고 완료 모달을 띄운다
  const handleSubmit = (reason: string) => {
    submitChangeRequest(reason);
    setIsReasonModalOpen(false);
    setIsRequestDoneModalOpen(true);
  };

  // 확인 버튼·바깥 클릭·ESC 어느 쪽으로 닫아도 근로 시간표로 돌아간다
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
      <MonthWeekNavigator
        week={tableWeek.week}
        isPrevWeekDisabled={tableWeek.isPrevWeekDisabled}
        isNextWeekDisabled={tableWeek.isNextWeekDisabled}
        onPrevWeek={tableWeek.handlePrevWeek}
        onNextWeek={tableWeek.handleNextWeek}
      />
      <RefreshableInfo isWarning={isChangeLimitReached} onRefresh={refresh}>
        {isChangeLimitReached
          ? `이번 달 변경 요청 ${SCHEDULE_CHANGE_RULES.maxPerMonth}회를 모두 사용했어요`
          : `이번 달 변경 요청 ${usedChangeCount}/${SCHEDULE_CHANGE_RULES.maxPerMonth}회 사용`}
      </RefreshableInfo>

      <TimeTable days={days} cells={cells} />

      <WorkRuleNotice settings={settings}>
        <SlotStatusLegend items={CHANGE_REQUEST_LEGEND_ITEMS} />
      </WorkRuleNotice>
      {/* 추가·삭제 예정을 반영한 근무시간 */}
      <WorkHoursSummary
        items={[
          { label: `${tableWeek.week}주차 근무시간`, hours: hourCount.week },
          {
            label: `${tableWeek.month}월 근무시간`,
            hours: hourCount.month,
          },
        ]}
      />
      <BottomCTAButton>
        <BottomCTAButton.Double
          leftButton={
            <Button tone='subtle_2' color='black' disabled={!hasChangedSlots} onClick={resetEdits}>
              초기화
            </Button>
          }
          rightButton={
            <Button
              color='blue'
              disabled={!hasChangedSlots || isChangeLimitReached}
              onClick={handleRequestClick}
            >
              수정 요청
            </Button>
          }
        />
      </BottomCTAButton>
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
      <ShortShiftModal dates={shortShiftDates} onClose={() => setShortShiftDates([])} />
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
