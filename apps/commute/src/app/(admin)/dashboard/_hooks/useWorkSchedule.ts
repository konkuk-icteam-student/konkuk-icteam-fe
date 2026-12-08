import { parseISO } from '@konkuk-icteam-fe/design-system/date';
import { getDailyAttendances, type DailyAttendanceSchedule } from '../../_apis/attendances';
import type { SlotAttendanceStatus } from '@/shared/constants/workStatus';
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

  return { timelineRows };
}
