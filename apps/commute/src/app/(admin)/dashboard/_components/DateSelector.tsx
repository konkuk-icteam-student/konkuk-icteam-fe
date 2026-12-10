'use client';

import { useId } from 'react';
import { IconCalendar } from '@konkuk-icteam-fe/design-system/assets';
import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import { DatePicker } from '@konkuk-icteam-fe/design-system/ui';
import { formatMonthDayWithWeekday } from '@/shared/utils/formatDate';
import usePopover from '../_hooks/usePopover';

type DateSelectorProps = {
  selectedDate: Date;
  onSelect: (date: Date) => void;
};

// 누르면 달력이 열리는 날짜 제목
export default function DateSelector({ selectedDate, onSelect }: DateSelectorProps) {
  const calendarId = useId();
  const { isOpen, areaRef, triggerRef, panelRef, handleToggle, handleClose } =
    usePopover<HTMLDivElement>();

  // DatePicker와는 yyyy-MM-dd 글자로 주고받는다
  const handleDateSelect = (dateKey: string) => {
    onSelect(parseISO(dateKey));
    handleClose();
  };

  return (
    <div ref={areaRef} className='relative'>
      <button
        ref={triggerRef}
        type='button'
        aria-expanded={isOpen}
        aria-controls={calendarId}
        aria-haspopup='dialog'
        className='flex items-center justify-center gap-[0.4rem]'
        onClick={handleToggle}
      >
        <IconCalendar />
        <h2 className='title-20-bd'>{formatMonthDayWithWeekday(selectedDate)}</h2>
      </button>
      {isOpen && (
        <div
          ref={panelRef}
          id={calendarId}
          role='dialog'
          aria-label='날짜 고르기'
          className='bg-black-1 animate-nav-rise absolute top-[calc(100%+1.2rem)] left-1/2 z-30 w-[36rem] -translate-x-1/2 rounded-[1.2rem] p-[1.2rem] shadow-[0_0_12px_0_rgba(69,66,90,0.14)] motion-reduce:animate-none'
        >
          <DatePicker
            selectedDate={toISO(selectedDate)}
            defaultViewDateMonth={selectedDate}
            disablePastDates={false}
            color='black'
            handleDateChangeAction={handleDateSelect}
          />
        </div>
      )}
    </div>
  );
}
