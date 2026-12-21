import { useEffect, useRef } from 'react';
import { cn } from '@konkuk-icteam-fe/design-system/cn';
import { parseISO } from '@konkuk-icteam-fe/design-system/date';
import { formatWeekday } from '@/shared/utils/formatDate';

type WeekDateStripProps = {
  dates: string[];
  selectedDate: string;
  workDates: string[];
  // 근무가 없어 고를 수 없는 날
  closedDates: string[];
  onSelect: (date: string) => void;
};

export default function WeekDateStrip({
  dates,
  selectedDate,
  workDates,
  closedDates,
  onSelect,
}: WeekDateStripProps) {
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [selectedDate]);

  return (
    <ul
      className='-mx-[2rem] flex snap-x [scrollbar-width:none] gap-[0.4rem] overflow-x-auto scroll-smooth px-[2rem]'
      aria-label='날짜'
    >
      {dates.map((date) => {
        const isSelected = date === selectedDate;
        const isWorkDate = workDates.includes(date);
        const isClosed = closedDates.includes(date);

        const isMonday = parseISO(date).getDay() === 1;

        return (
          <li
            key={date}
            className={cn(
              'relative w-[5rem] shrink-0 snap-center',
              isMonday &&
                'ml-[0.8rem] before:absolute before:top-1/2 before:-left-[0.6rem] before:h-[2.4rem] before:w-px before:-translate-y-1/2 before:bg-gray-400/30 first:ml-0 first:before:hidden',
            )}
          >
            <button
              ref={isSelected ? selectedRef : undefined}
              type='button'
              aria-pressed={isSelected}
              disabled={isClosed}
              onClick={() => onSelect(date)}
              className={cn(
                'caption-12-md flex w-full cursor-pointer flex-col items-center gap-[0.4rem] rounded-[1.2rem] py-[0.8rem] text-gray-500',
                isSelected && 'text-black-1 bg-black',
                isClosed && 'cursor-not-allowed opacity-30',
              )}
            >
              {formatWeekday(date)}
              <span className={cn('font-16-md', isSelected ? 'text-black-1' : 'text-black')}>
                {parseISO(date).getDate()}
              </span>
              <span
                aria-label={isWorkDate ? '근무 있음' : undefined}
                className={cn(
                  'h-[0.4rem] w-[0.4rem] rounded-full',
                  isWorkDate && (isSelected ? 'bg-black-1' : 'bg-blue'),
                )}
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
