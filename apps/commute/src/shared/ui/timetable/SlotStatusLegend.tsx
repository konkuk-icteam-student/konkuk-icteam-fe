import { cn } from '@konkuk-icteam-fe/design-system/cn';

import { SLOT_STATUS_CLASS_NAME } from './constants';
import type { SlotStatusLegendItem } from './types';

type SlotStatusLegendProps = {
  items: SlotStatusLegendItem[];
};

// 시간표 범례. 칸 상태(신청 완료·추가 예정 등)별 색이 무슨 뜻인지 작은 칸과 이름으로 보여 준다
export default function SlotStatusLegend({ items }: SlotStatusLegendProps) {
  return (
    <ul
      className='grid border-t border-gray-400/20 pt-[1rem]'
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map(({ status, label, isRequested }) => (
        <li
          key={label}
          className='caption-11-md flex items-center justify-center gap-[0.5rem] text-gray-500'
        >
          <span
            aria-hidden
            className={cn(
              'h-[1rem] w-[1.6rem] shrink-0 rounded-[0.3rem]',
              SLOT_STATUS_CLASS_NAME[status],
              'border-[1.5px]',
              isRequested && 'border-dashed border-gray-500',
            )}
          />
          {label}
        </li>
      ))}
    </ul>
  );
}
