import { cn } from '@konkuk-icteam-fe/design-system/cn';

import { SLOT_STATUS } from '@/shared/constants/slotStatus';

import { SLOT_STATUS_CLASS_NAME, TIME_TABLE_MODE } from './constants';
import type { TimeTableCell } from './types';

type SlotCellProps = {
  cell: TimeTableCell;
};

export default function SlotCell({ cell }: SlotCellProps) {
  // 클릭은 edit·apply에서만 된다. 그 안에서 막을 칸은 화면이 disabled로 정해 준다.
  const isClickable = cell.mode === TIME_TABLE_MODE.EDIT;

  return (
    <button
      className={cn(
        'flex h-[2.8rem] w-full items-center justify-center rounded-[0.4rem]',
        SLOT_STATUS_CLASS_NAME[cell.status],
        cell.isRequested && 'border-dashed',
      )}
      disabled={!isClickable}
      aria-disabled={isClickable ? cell.disabled : undefined}
      onClick={isClickable ? cell.onClick : undefined}
      type='button'
    >
      {/* 신청 불가 칸은 인원을 보여 주지 않는다 */}
      {cell.occupancy && cell.status !== SLOT_STATUS.UNAVAILABLE && (
        <span
          className={cn(
            'caption-12-rg',
            cell.status === SLOT_STATUS.MY_SCHEDULE && 'text-black-1',
            cell.status === SLOT_STATUS.OVER_CAPACITY && 'text-red',
            cell.status !== SLOT_STATUS.MY_SCHEDULE &&
              cell.status !== SLOT_STATUS.OVER_CAPACITY &&
              'text-gray-400',
          )}
        >
          {cell.occupancy.count}/{cell.occupancy.maxCount}
        </span>
      )}
    </button>
  );
}
