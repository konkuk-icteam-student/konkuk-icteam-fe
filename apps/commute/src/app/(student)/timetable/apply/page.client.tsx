'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import {
  BottomCTAButton,
  Button,
  ConfirmModal,
  ResultModal,
} from '@konkuk-icteam-fe/design-system/ui';

import { ROUTES } from '@/shared/constants/routes';
import { useToast } from '@/shared/hooks/useToast';
import { APPLY_LEGEND_ITEMS, SlotStatusLegend, TimeTable } from '@/shared/ui';
import { formatMonthDayTime } from '@/shared/utils/formatDate';

import {
  BackHeader,
  MonthWeekNavigator,
  RefreshableInfo,
  ShortShiftModal,
  WorkRuleNotice,
} from '../_components';
import { useApplyPeriod } from '@/shared/hooks/useApplyPeriod';

import { useLeaveGuard, useWorkApply } from '../_hooks';
import { getApplyTimeTable } from '@/app/(student)/_apis/timeTable';

// 근로시간 신청 화면. 다음 달 근무 칸을 골라 한 번에 신청하고, 마감일까지는 다시 들어와 바꿀 수 있다.
export default function PageClient() {
  const router = useRouter();
  const { showToast, toast } = useToast();
  const applyPeriod = useApplyPeriod();
  const { settings } = applyPeriod;
  // 다음 달 내가 신청해 둔 근무와 팀 신청 인원. 새로고침하면 다시 불러온다 (고른 칸은 그대로 남는다)
  const [data, setData] = useState(() => getApplyTimeTable(applyPeriod));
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
  // 짧은 근무 안내 모달에 보여 줄 날짜. 비어 있으면 닫혀 있다
  const [shortShiftModalDates, setShortShiftModalDates] = useState<string[]>([]);
  const [isApplyDoneModalOpen, setIsApplyDoneModalOpen] = useState(false);

  // 신청 기간이 아니면(열리기 전·마감 후) 시간표로 돌려보낸다
  useEffect(() => {
    if (!applyPeriod.isApplyOpen) router.replace(ROUTES.TIMETABLE);
  }, [applyPeriod.isApplyOpen, router]);

  // 1회 최소 근무 시간을 못 채운 날이 있으면 알려 주고, 없으면 완료 모달을 띄운다
  const handleSubmit = () => {
    if (shortShiftDates.length > 0) {
      setShortShiftModalDates(shortShiftDates);
      return;
    }

    submitApplication();

    setIsApplyDoneModalOpen(true);
  };

  // 확인 버튼·바깥 클릭·ESC 어느 쪽으로 닫아도 근로 시간표로 돌아간다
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

      <MonthWeekNavigator
        week={tableWeek.week}
        isPrevWeekDisabled={tableWeek.isPrevWeekDisabled}
        isNextWeekDisabled={tableWeek.isNextWeekDisabled}
        onPrevWeek={tableWeek.handlePrevWeek}
        onNextWeek={tableWeek.handleNextWeek}
      />
      <RefreshableInfo onRefresh={() => setData(getApplyTimeTable(applyPeriod))}>
        {settings
          ? `이번 주 ${hourCount.week}시간 · 주 ${settings.weeklyMinHours}~${settings.weeklyMaxHours}시간`
          : `이번 주 ${hourCount.week}시간`}
      </RefreshableInfo>

      <TimeTable days={days} cells={cells} />

      <WorkRuleNotice
        settings={settings}
        notices={[
          `${applyPeriod.month}월은 한 타임에 최대 ${settings?.maxConcurrentWorkers ?? 0}명까지 배정돼요. 다른 팀 회의 시간과 겹치지 않게 확인해 주세요.`,
        ]}
      >
        <SlotStatusLegend items={APPLY_LEGEND_ITEMS} />
      </WorkRuleNotice>
      <BottomCTAButton>
        <BottomCTAButton.Double
          leftButton={
            <Button tone='subtle_2' color='black' disabled={!hasChangedSlots} onClick={resetEdits}>
              초기화
            </Button>
          }
          rightButton={
            <Button color='blue' disabled={!hasChangedSlots} onClick={handleSubmit}>
              신청하기
            </Button>
          }
        />
      </BottomCTAButton>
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
      <ShortShiftModal dates={shortShiftModalDates} onClose={() => setShortShiftModalDates([])} />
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
