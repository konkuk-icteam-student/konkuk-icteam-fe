import { Button, StateChip } from '@konkuk-icteam-fe/design-system/ui';
import type { WorkShift } from '@/app/(student)/_apis/workShifts';
import { LATE_LIMIT_MINUTES } from '@/shared/constants/workHours';
import { WORK_STATUS_THEME } from '@/shared/constants/workStatus';
import { WORK_SHIFT_LABEL } from '../_constants';
import type { WorkShiftView } from '../_types';

type WorkScheduleCardProps = {
  shifts: WorkShiftView[];
  date: string;
  onClockIn: (shift: WorkShift) => void;
};

// 고른 날의 근무 일정
export default function WorkScheduleCard({ shifts, date, onClockIn }: WorkScheduleCardProps) {
  return (
    <div className='rounded-[0.6rem] border border-gray-50 px-[2rem] py-[1.6rem]'>
      <h2 className='caption-12-md text-gray-400'>근무 일정</h2>

      {shifts.length === 0 ? (
        <p className='caption-12-rg flex min-h-[4.8rem] items-center justify-center text-gray-400'>
          예정된 근무가 없습니다
        </p>
      ) : (
        <ul className='mt-[1.6rem] divide-y divide-gray-50'>
          {shifts.map((shift) => (
            <WorkShiftItem key={shift.period} shift={shift} onClockIn={() => onClockIn(shift)} />
          ))}
        </ul>
      )}
      <p className='caption-11-md mt-[1.6rem] border-t border-gray-50 pt-[1.2rem] text-gray-400'>
        {`누적 지각이 ${LATE_LIMIT_MINUTES}분을 넘으면 장학금에 불이익이 있을 수 있어요. 출근하면 꼭 체크해 주세요.`}
      </p>
    </div>
  );
}

type WorkShiftItemProps = {
  shift: WorkShiftView;
  onClockIn: () => void;
};

// 근무 한 줄. 지금 출근할 수 있으면 상태 대신 출근 버튼을 보여 준다
const WorkShiftItem = ({ shift, onClockIn }: WorkShiftItemProps) => (
  <li className='flex items-center justify-between gap-[1.2rem] py-[1rem] first:pt-0 last:pb-0'>
    <span className='flex flex-col gap-[0.4rem]'>
      <span className='caption-14-md text-black'>{WORK_SHIFT_LABEL[shift.period]}</span>
      <span className='caption-12-rg text-gray-400'>{`${shift.start} - ${shift.end}`}</span>
    </span>
    <span className='flex shrink-0 items-center gap-[1.2rem]'>
      {shift.canClockIn ? (
        <Button display='inline' size='small' onClick={onClockIn}>
          출근하기
        </Button>
      ) : (
        <StateChip
          label={WORK_STATUS_THEME[shift.workStatusCode].label}
          tone={WORK_STATUS_THEME[shift.workStatusCode].tone}
        />
      )}
    </span>
  </li>
);
