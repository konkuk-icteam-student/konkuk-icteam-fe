import { IconArrowRight, IconCalendar } from '@konkuk-icteam-fe/design-system/assets';
import { formatMonthDayWithWeekday } from '@/shared/utils/formatDate';

type RestDayNoticeProps = {
  date: Date;
  onDateMove: (date: Date) => void;
};

// 근무 일정이 없는 날(주말·휴일)에 시간표·업무 대신 보여 준다
export default function RestDayNotice({ date, onDateMove }: RestDayNoticeProps) {
  // 다음 평일. 휴일 API가 생기면 그날도 건너뛴다
  const nextWeekday = new Date(date);
  do {
    nextWeekday.setDate(nextWeekday.getDate() + 1);
  } while (nextWeekday.getDay() === 0 || nextWeekday.getDay() === 6);

  return (
    <section
      aria-label='쉬는 날'
      className='flex flex-col items-center gap-[0.8rem] rounded-[1.2rem] bg-gray-50 py-[6.4rem]'
    >
      <IconCalendar aria-hidden className='h-[2.4rem] w-[2.4rem] text-gray-400' />
      <h2 className='font-18-bd text-black'>쉬는 날이에요</h2>
      <p className='caption-14-md text-gray-500'>이날은 근무 일정과 업무가 없어요.</p>
      <button
        type='button'
        className='caption-14-md text-blue mt-[0.8rem] flex cursor-pointer items-center gap-[0.2rem]'
        onClick={() => onDateMove(nextWeekday)}
      >
        {`다음 평일 ${formatMonthDayWithWeekday(nextWeekday)}로 가기`}
        <IconArrowRight aria-hidden />
      </button>
    </section>
  );
}
