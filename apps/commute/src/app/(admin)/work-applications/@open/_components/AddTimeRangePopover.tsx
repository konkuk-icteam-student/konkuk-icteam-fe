'use client';

import { useId, useState } from 'react';
import { Button, Message } from '@konkuk-icteam-fe/design-system/ui';
import { SLOT_MINUTES, SLOT_TIMES } from '@/shared/constants/slot';
import { convertTimeToMinutes, type TimeRange } from '@/shared/utils/time';
import checkTimeFormat from '../_utils/checkTimeFormat';
import TimeInput from './TimeInput';

// 근무 시간(첫 칸 시작 ~ 마지막 칸 끝)
const DAY_START = SLOT_TIMES[0]!.start;
const DAY_END = SLOT_TIMES[SLOT_TIMES.length - 1]!.end;

// 넣을 수 없는 까닭. 근무 시간 안의 30분 단위여야 하고 이미 넣은 시간대와 겹치면 안 된다
const getTimeRangeError = ({ start, end }: TimeRange, existingRanges: TimeRange[]) => {
  if (!start || !end) return '시작·끝 시각을 모두 입력해 주세요.';
  if (!checkTimeFormat(start) || !checkTimeFormat(end)) {
    return '시각을 09:00처럼 24시간 형식으로 입력해 주세요.';
  }

  const startMinutes = convertTimeToMinutes(start);
  const endMinutes = convertTimeToMinutes(end);

  if (startMinutes >= endMinutes) return '끝 시각이 시작보다 늦어야 해요.';
  if (
    startMinutes < convertTimeToMinutes(DAY_START) ||
    endMinutes > convertTimeToMinutes(DAY_END)
  ) {
    return `근무 시간(${DAY_START} - ${DAY_END}) 안에서 입력해 주세요.`;
  }
  if (startMinutes % SLOT_MINUTES !== 0 || endMinutes % SLOT_MINUTES !== 0) {
    return `${SLOT_MINUTES}분 단위로 입력해 주세요.`;
  }

  const isOverlapping = existingRanges.some(
    (existing) =>
      startMinutes < convertTimeToMinutes(existing.end) &&
      convertTimeToMinutes(existing.start) < endMinutes,
  );

  return isOverlapping ? '이미 넣은 시간대와 겹쳐요.' : undefined;
};

type AddTimeRangePopoverProps = {
  // 이미 넣은 시간대. 겹치는지 확인한다
  existingRanges: TimeRange[];
  onAdd: (range: TimeRange) => void;
  onClose: () => void;
};

// 근무 불가 시간대 추가 팝오버.
export default function AddTimeRangePopover({
  existingRanges,
  onAdd,
  onClose,
}: AddTimeRangePopoverProps) {
  const headingId = useId();
  const errorId = useId();
  const [range, setRange] = useState<TimeRange>({ start: '', end: '' });
  const [error, setError] = useState<string>();

  const handleRangeChange = (key: keyof TimeRange, value: string) => {
    setRange((prev) => ({ ...prev, [key]: value }));
    setError(undefined);
  };

  const handleAdd = () => {
    const nextError = getTimeRangeError(range, existingRanges);
    if (nextError) {
      setError(nextError);
      return;
    }
    onAdd(range);
  };

  return (
    <div
      role='dialog'
      aria-labelledby={headingId}
      className='bg-black-1 absolute top-[calc(100%+0.8rem)] left-0 z-30 flex w-[30rem] flex-col gap-[1.2rem] rounded-[1.2rem] p-[1.6rem] shadow-[0_0_12px_0_rgba(69,66,90,0.14)]'
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
        if (event.key === 'Enter') {
          event.preventDefault();
          handleAdd();
        }
      }}
    >
      <h4 id={headingId} className='font-14-bd text-black'>
        시간대 추가
      </h4>
      <div className='flex items-center gap-[0.8rem]'>
        <TimeInput
          placeholder='17:00'
          aria-label='시작 시각'
          autoFocus
          hasError={error !== undefined}
          aria-invalid={error !== undefined}
          aria-describedby={error ? errorId : undefined}
          value={range.start}
          onChange={(time) => handleRangeChange('start', time)}
        />
        <span aria-hidden className='caption-14-md text-gray-500'>
          -
        </span>
        <TimeInput
          placeholder='18:00'
          aria-label='끝 시각'
          hasError={error !== undefined}
          aria-invalid={error !== undefined}
          aria-describedby={error ? errorId : undefined}
          value={range.end}
          onChange={(time) => handleRangeChange('end', time)}
        />
      </div>
      <Message id={errorId} message={error} variant='error' />
      <div className='flex gap-[0.8rem]'>
        <Button size='medium' tone='subtle_2' color='gray' onClick={onClose}>
          취소
        </Button>
        <Button size='medium' color='blue' onClick={handleAdd}>
          추가
        </Button>
      </div>
    </div>
  );
}
