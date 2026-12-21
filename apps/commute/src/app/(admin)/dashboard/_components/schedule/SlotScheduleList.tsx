import type {
  AttendanceSlot,
  AttendanceStatus,
  GetDailyAttendancesResponse,
} from '@/shared/apis/admin/attendances';
import { PERIODS, toPeriodRecord } from '@/shared/constants/period';
import AttendanceStatusPopover from './AttendanceStatusPopover';

// 오전·오후 묶음 → 30분 칸 → 그 칸 근무자의 근무 (근무하지 않으면 schedule null)
const toSlotGroups = ({ members, schedules, morning, afternoon }: GetDailyAttendancesResponse) => {
  const toSlotRow = ({ time, count, workScheduleIds }: AttendanceSlot) => ({
    start: time,
    userCount: count,
    cells: members.map(({ memberId, name }) => {
      const schedule = schedules.find(
        (item) => item.memberId === memberId && workScheduleIds.includes(item.workScheduleId),
      );

      return { userId: memberId, userName: name, schedule: schedule ?? null };
    }),
  });
  const slotsByPeriod = toPeriodRecord(morning, afternoon);

  return PERIODS.map(({ period, label }) => ({
    label,
    rows: slotsByPeriod[period].map(toSlotRow),
  })).filter(({ rows }) => rows.length > 0);
};

type SlotGroup = ReturnType<typeof toSlotGroups>[number];

type StatusChangeHandler = (workScheduleId: number, status: AttendanceStatus) => void;

type SlotRowProps = {
  row: SlotGroup['rows'][number];
  onStatusChange: StatusChangeHandler;
};

const SlotRow = ({ row, onStatusChange }: SlotRowProps) => (
  <div className='grid grid-cols-[4rem_minmax(0,1fr)_3.2rem] items-center gap-[1.2rem] border-b border-gray-50 px-[0.8rem] py-[0.8rem] last:border-b-0'>
    <time className='font-16-md text-black'>{row.start}</time>
    <div
      className='grid justify-items-start gap-[0.6rem]'
      style={{ gridTemplateColumns: `repeat(${row.cells.length}, max-content)` }}
    >
      {row.cells.map(({ userId, userName, schedule }) =>
        schedule ? (
          <AttendanceStatusPopover
            key={userId}
            name={userName}
            schedule={schedule}
            onStatusChange={onStatusChange}
          />
        ) : (
          // 칸마다 같은 사람이 같은 열에 오도록 자리만 잡아 둔다
          <span
            key={userId}
            aria-hidden
            className='caption-12-md invisible inline-block min-w-[5.2rem] py-[0.2rem] pr-[1.5rem] pl-[0.5rem]'
          >
            {userName}
          </span>
        ),
      )}
    </div>
    <span className='caption-12-md text-right text-gray-400'>{`${row.userCount}명`}</span>
  </div>
);

type SlotScheduleListProps = {
  attendances: GetDailyAttendancesResponse;
  onStatusChange: StatusChangeHandler;
};

// 시간별 근무 시간표
export default function SlotScheduleList({ attendances, onStatusChange }: SlotScheduleListProps) {
  const groups = toSlotGroups(attendances);

  if (groups.length === 0) {
    return (
      <p className='caption-14-md pt-[8rem] pb-[10.8rem] text-center text-gray-500'>
        이날은 근무 일정이 없습니다.
      </p>
    );
  }

  return (
    <div className='flex flex-col gap-[2.4rem] pb-[2.8rem]'>
      {groups.map((group) => (
        <div key={group.label}>
          <p className='font-14-bd mb-[0.8rem] px-[0.6rem] text-black'>{group.label}</p>
          {group.rows.map((row) => (
            <SlotRow key={row.start} row={row} onStatusChange={onStatusChange} />
          ))}
        </div>
      ))}
    </div>
  );
}
