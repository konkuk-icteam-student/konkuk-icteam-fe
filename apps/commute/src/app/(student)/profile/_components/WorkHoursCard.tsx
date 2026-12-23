import type { WorkHoursSummaryItem } from '@/shared/apis/student/workSchedules';

type WorkHoursCardProps = {
  title: string;
  summary: WorkHoursSummaryItem;
};

/**
 * 최대 시간 중 근무한 시간이 차지하는 비율을 구합니다.
 * @param workedHours 근무한 시간
 * @param maxHours 최대 시간. 관리자가 기준을 정하지 않은 달은 0
 * @returns 0~100 (%). 최대 시간을 넘으면 100, 기준이 없으면 0
 * @example getProgressPercent(3, 15); // 20
 */
const getProgressPercent = (workedHours: number, maxHours: number) =>
  maxHours > 0 ? Math.min((workedHours / maxHours) * 100, 100) : 0;

export default function WorkHoursCard({
  title,
  summary: { workedHours, minHours, maxHours },
}: WorkHoursCardProps) {
  return (
    <div className='flex flex-col gap-[0.8rem] rounded-[0.6rem] border border-gray-50 px-[1.2rem] py-[2rem]'>
      <h2 className='caption-11-md text-gray-400'>{title}</h2>
      <p className='title-20-bd text-black'>
        {workedHours}
        <span className='caption-12-md ml-[0.4rem] text-gray-400'>{`/ ${maxHours}h`}</span>
      </p>
      {/* 위 글자와 같은 내용을 그림으로 보여 줄 뿐이라 스크린리더는 건너뛴다 */}
      <div aria-hidden className='h-[0.6rem] overflow-hidden rounded-full bg-gray-50'>
        <div
          className='bg-blue h-full rounded-full'
          style={{ width: `${getProgressPercent(workedHours, maxHours)}%` }}
        />
      </div>
      <p className='caption-11-md text-gray-400'>{`최소 ${minHours}h`}</p>
    </div>
  );
}
