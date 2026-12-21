'use client';

import { IconButton } from '@konkuk-icteam-fe/design-system/ui';
import { SLOT_STATUS } from '@/shared/constants/slotStatus';
import {
  ArrowButton,
  CHANGE_REQUEST_LEGEND_ITEMS,
  SlotStatusLegend,
  TimeTable,
  type SlotStatusLegendItem,
  WorkerSearch,
} from '@/shared/ui';
import { formatMonthDayWithWeekday } from '@/shared/utils/formatDate';
import { createSlotKeys } from '@/shared/utils/slot';
import { formatWeekRange } from '../../_utils/weekKey';
import useRequestTimeTable from '../_hooks/useRequestTimeTable';
import { createOverCapacityRanges, createRequestTimeTableCells } from '../_utils/requestTimeTable';
import { searchWorkers, type Member } from '@/shared/apis/admin/members';
import type { WorkChangeRequest } from '@/shared/apis/admin/workChangeRequests';
import { getWorkers } from '@/shared/apis/admin/workers';
import { IconRefresh } from '@konkuk-icteam-fe/design-system/assets';

const LEGEND_ITEMS: SlotStatusLegendItem[] = [
  ...CHANGE_REQUEST_LEGEND_ITEMS,
  { status: SLOT_STATUS.OVER_CAPACITY, label: '정원 초과' },
];

type RequestTimeTablePanelProps = {
  focusedUserId: number | null;
  pendingRequests: WorkChangeRequest[];
  viewMonth: Date;
  onWorkerSelect: (member: Member) => void;
  onReset: () => void;
};

export default function RequestTimeTablePanel({
  focusedUserId,
  pendingRequests,
  viewMonth,
  onWorkerSelect,
  onReset,
}: RequestTimeTablePanelProps) {
  const focusedUser = getWorkers().workers.find(({ userId }) => userId === focusedUserId) ?? null;
  const focusedRequests = pendingRequests.filter(({ userId }) => userId === focusedUserId);
  const {
    weekStartKey,
    canMovePrevWeek,
    canMoveNextWeek,
    moveWeek,
    weekDays,
    maxConcurrentWorkers,
    timeTableDays,
  } = useRequestTimeTable(viewMonth, focusedUserId, focusedRequests);
  const focus = focusedUser
    ? {
        userId: focusedUser.userId,
        userName: focusedUser.name,
        addSlotKeys: createSlotKeys(focusedRequests.flatMap(({ addSchedules }) => addSchedules)),
        deleteSlotKeys: createSlotKeys(
          focusedRequests.flatMap(({ deleteSchedules }) => deleteSchedules),
        ),
      }
    : null;
  const cells = createRequestTimeTableCells(timeTableDays, maxConcurrentWorkers, focus);

  const overCapacityLabel = createOverCapacityRanges(timeTableDays, maxConcurrentWorkers, focus)
    .map(({ dateKey, start, end }) => `${formatMonthDayWithWeekday(dateKey)} ${start} - ${end}`)
    .join(', ');

  return (
    <section className='bg-black-1 flex flex-col gap-[1.6rem] rounded-[1.2rem] border border-gray-50 p-[2rem]'>
      <div className='flex items-center gap-[0.8rem]'>
        <WorkerSearch
          placeholder='이름을 검색하세요.'
          search={searchWorkers}
          onSelect={onWorkerSelect}
          className='flex-1'
        />
        <IconButton aria-label='초기화 버튼' onClick={onReset}>
          <IconRefresh />
        </IconButton>
      </div>

      {focusedUser ? (
        <>
          <div className='flex items-end justify-between gap-[1.2rem]'>
            <h2 className='font-18-bd text-black'>{focusedUser.name}</h2>
            <div className='flex items-center gap-[1.2rem]'>
              <ArrowButton
                direction='left'
                aria-label='이전 주'
                disabled={!canMovePrevWeek}
                onClick={() => moveWeek(-1)}
              />
              <span className='font-16-bd min-w-[11rem] text-center text-black'>
                {formatWeekRange(weekStartKey)}
              </span>
              <ArrowButton
                direction='right'
                aria-label='다음 주'
                disabled={!canMoveNextWeek}
                onClick={() => moveWeek(1)}
              />
            </div>
          </div>

          {overCapacityLabel && (
            <p
              role='alert'
              className='caption-12-md bg-red/10 text-red rounded-[0.8rem] px-[1.2rem] py-[1rem]'
            >
              {`승인하면 ${overCapacityLabel}에 정원(${maxConcurrentWorkers}명)을 넘어요.`}
            </p>
          )}

          <TimeTable
            days={weekDays.map(({ dateKey, weekday, dateLabel }) => ({
              date: dateKey,
              label: weekday,
              dateLabel,
            }))}
            cells={cells}
          />
          <SlotStatusLegend items={LEGEND_ITEMS} />
        </>
      ) : (
        <div className='flex min-h-[80rem] flex-col items-center justify-center gap-[0.4rem] rounded-[1.2rem] bg-gray-50 text-center'>
          <p className='font-16-bd text-gray-500'>
            학생을 검색하거나 오른쪽 수정요청 카드를 고르면
          </p>
          <p className='caption-14-md text-gray-400'>
            그 학생의 시간표에 추가·삭제할 칸이 표시돼요.
          </p>
        </div>
      )}
    </section>
  );
}
