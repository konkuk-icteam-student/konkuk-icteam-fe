import { StateChip } from '@konkuk-icteam-fe/design-system/ui';
import { SLOT_ATTENDANCE_STATUS_THEME } from '@/shared/constants/workStatus';
import type { AttendanceSlot, GetDailyAttendancesResponse } from '../../../_apis/attendances';
import { PERIODS, toPeriodRecord } from '../../_constants/period';
import getSlotAttendanceStatus from '../../_utils/getSlotAttendanceStatus';

// 오전·오후 묶음 → 30분 칸 → 그 칸 근무자 근태 칩 (근무하지 않으면 attendance null)
const toSlotGroups = ({ members, schedules, morning, afternoon }: GetDailyAttendancesResponse) => {
  const toSlotRow = ({ time, count, workScheduleIds }: AttendanceSlot) => ({
    start: time,
    userCount: count,
    cells: members.map(({ memberId, name }) => {
      const schedule = schedules.find(
        (item) => item.memberId === memberId && workScheduleIds.includes(item.workScheduleId),
      );

      return {
        userId: memberId,
        userName: name,
        attendance: schedule
          ? SLOT_ATTENDANCE_STATUS_THEME[getSlotAttendanceStatus(schedule)]
          : null,
      };
    }),
  });
  const slotsByPeriod = toPeriodRecord(morning, afternoon);

  return PERIODS.map(({ period, label }) => ({
    label,
    rows: slotsByPeriod[period].map(toSlotRow),
  })).filter(({ rows }) => rows.length > 0);
};

type SlotGroup = ReturnType<typeof toSlotGroups>[number];

type SlotRowProps = {
  row: SlotGroup['rows'][number];
};

const SlotRow = ({ row }: SlotRowProps) => (
  <div className='grid grid-cols-[4rem_minmax(0,1fr)_3.2rem] items-center gap-[1.2rem] border-b border-gray-50 px-[0.8rem] py-[0.8rem] last:border-b-0'>
    <time className='font-16-md text-black'>{row.start}</time>
    <div
      className='grid justify-items-start gap-[0.6rem]'
      style={{ gridTemplateColumns: `repeat(${row.cells.length}, max-content)` }}
    >
      {row.cells.map(({ userId, userName, attendance }) =>
        attendance ? (
          <StateChip
            key={userId}
            label={userName}
            tone={attendance.tone}
            title={`${userName} · ${attendance.label}`}
          />
        ) : (
          <span key={userId} aria-hidden className='invisible'>
            <StateChip label={userName} />
          </span>
        ),
      )}
    </div>
    <span className='caption-12-md text-right text-gray-400'>{`${row.userCount}명`}</span>
  </div>
);

type SlotScheduleListProps = {
  attendances: GetDailyAttendancesResponse;
};

// 시간별 근무 시간표
export default function SlotScheduleList({ attendances }: SlotScheduleListProps) {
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
            <SlotRow key={row.start} row={row} />
          ))}
        </div>
      ))}
    </div>
  );
}
