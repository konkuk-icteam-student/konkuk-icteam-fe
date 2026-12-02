import { Button, StateChip } from '@konkuk-icteam-fe/design-system/ui';
import type { WorkShift } from '@/app/(student)/_apis/workShifts';
import { LATE_LIMIT_MINUTES } from '@/shared/constants/workHours';
import { WORK_STATUS_THEME } from '@/shared/constants/workStatus';
import type { WorkShiftView } from '../_types/workShift';

type TodayShiftCardProps = {
  shift: WorkShiftView;
  onClockIn: (shift: WorkShift) => void;
};

export default function TodayShiftCard({ shift, onClockIn }: TodayShiftCardProps) {
  const statusTheme = WORK_STATUS_THEME[shift.workStatusCode];

  return (
    <section aria-label='오늘 근무' className='flex flex-col gap-[1.2rem] pt-[2rem]'>
      <div className='flex flex-col gap-[0.4rem]'>
        <div className='flex items-center justify-between'>
          <h2 className='font-14-bd text-black'>{shift.label}</h2>
          {!shift.canClockIn && <StateChip label={statusTheme.label} tone={statusTheme.tone} />}
        </div>
        <p className='title-30-eb text-black'>
          {shift.start}
          <span className='font-18-md text-gray-400'>{` – ${shift.end}`}</span>
        </p>
      </div>

      {(shift.canClockIn || shift.checkedIn) && (
        <Button disabled={!shift.canClockIn} onClick={() => onClockIn(shift)}>
          {shift.canClockIn ? '출근하기' : '출근 완료'}
        </Button>
      )}
      <p className='caption-12-md text-gray-500'>
        {`누적 지각이 ${LATE_LIMIT_MINUTES}분을 넘으면 장학금에 불이익이 있을 수 있어요`}
      </p>
    </section>
  );
}
