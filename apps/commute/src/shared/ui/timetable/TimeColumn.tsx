import { SLOT_TIMES } from '@/shared/constants/slot';

/**
 * 시간 열에 쓸 글자를 얻습니다. 정시 칸에만 시각('09:00')을 붙이고, 30분 칸은 비워 둡니다.
 * @param startTime 칸 시작 시각 (HH:mm)
 * @returns 표시할 글자. 30분 칸이면 빈 글자
 * @example getTimeLabel('09:00'); // '09:00'
 */
const getTimeLabel = (startTime: string) => (startTime.endsWith(':00') ? startTime : '');

export default function TimeColumn() {
  return (
    <div aria-hidden className='flex w-[3.2rem] shrink-0 flex-col items-end'>
      <span className='caption-14-bd invisible'>-</span>
      <span className='caption-11-md invisible'>-</span>
      <div className='flex w-full flex-col gap-[0.4rem] pt-[0.8rem]'>
        {SLOT_TIMES.map(({ start: startTime }) => (
          <div key={startTime} className='relative h-[2.8rem] w-full'>
            <span className='caption-10-md absolute top-0 right-0 text-gray-500'>
              {getTimeLabel(startTime)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
