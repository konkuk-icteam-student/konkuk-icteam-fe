import { parseISO } from '@konkuk-icteam-fe/design-system/date';
import {
  getDailyAttendances,
  type AttendanceSlot,
  type DailyAttendanceSchedule,
} from '../../_apis/attendances';
import { PERIODS } from '../../_constants/period';
import {
  SLOT_ATTENDANCE_STATUS_THEME,
  type SlotAttendanceStatus,
} from '@/shared/constants/workStatus';
import { convertDateToTime } from '@/shared/utils/time';
import { getTotalShiftMinutes } from '../_utils/scheduleTimeline';

/**
 * 근무 한 건의 근태를 정합니다. 지각·결근이면 그 상태를, 아니면 근무 상태(예정·근무중·완료)를 씁니다.
 * @param schedule 근무 한 건
 * @returns 근태
 * @example getChipStatus({ workStatus: 'WORKING', attendanceStatus: 'LATE', ... }); // 'LATE'
 */
const getChipStatus = ({
  workStatus,
  attendanceStatus,
}: DailyAttendanceSchedule): SlotAttendanceStatus =>
  attendanceStatus === 'LATE' || attendanceStatus === 'ABSENT' ? attendanceStatus : workStatus;

// 고른 날의 근무 시간표를 화면에 그릴 두 가지 모양으로 맵핑한다
// timelineRows: 사람별 보기. 사람마다 그날 근무 구간과 근태 (근무 시간이 긴 사람부터)
// slotGroups: 시간별 보기. 오전·오후 묶음 → 30분 칸 → 그 칸 근무자 근태 칩 (근무하지 않으면 attendance null)
export default function useWorkSchedule(dateKey: string) {
  const attendances = getDailyAttendances({ date: parseISO(dateKey) });
  const { members, schedules } = attendances;

  const timelineRows = members
    .map(({ memberId, name }) => ({
      memberId,
      name,
      shifts: schedules
        .filter((schedule) => schedule.memberId === memberId)
        .map((schedule) => ({
          workScheduleId: schedule.workScheduleId,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          status: getChipStatus(schedule),
          checkInTime: schedule.checkInAt ? convertDateToTime(schedule.checkInAt) : null,
        })),
    }))
    .toSorted(
      (first, second) => getTotalShiftMinutes(second.shifts) - getTotalShiftMinutes(first.shifts),
    );

  const slotsByPeriod = { MORNING: attendances.morning, AFTERNOON: attendances.afternoon };

  const toSlotRow = ({ time, count, workScheduleIds }: AttendanceSlot) => {
    const slotSchedules = schedules.filter(({ workScheduleId }) =>
      workScheduleIds.includes(workScheduleId),
    );

    return {
      start: time,
      userCount: count,
      // 열 순서는 서버가 준 members 순서 (첫 근무 시작 시각 순, 같으면 이름 순)
      cells: members.map(({ memberId, name }) => {
        const schedule = slotSchedules.find((slotSchedule) => slotSchedule.memberId === memberId);

        return {
          userId: memberId,
          userName: name,
          attendance: schedule ? SLOT_ATTENDANCE_STATUS_THEME[getChipStatus(schedule)] : null,
        };
      }),
    };
  };

  const slotGroups = PERIODS.map(({ period, label }) => ({
    label,
    rows: slotsByPeriod[period].map(toSlotRow),
  })).filter(({ rows }) => rows.length > 0);

  return { timelineRows, slotGroups };
}
