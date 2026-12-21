import type { DailyAttendanceSchedule } from '@/shared/apis/admin/attendances';
import type { SlotAttendanceStatus } from '@/shared/constants/workStatus';

/**
 * 근무 한 건의 근태를 정합니다. 지각·결근이면 그 상태를, 아니면 근무 상태(예정·근무중·완료)를 씁니다.
 * @param schedule 근무 한 건
 * @returns 근태
 * @example getSlotAttendanceStatus({ workStatus: 'WORKING', attendanceStatus: 'LATE', ... }); // 'LATE'
 */
export default function getSlotAttendanceStatus({
  workStatus,
  attendanceStatus,
}: DailyAttendanceSchedule): SlotAttendanceStatus {
  return attendanceStatus === 'LATE' || attendanceStatus === 'ABSENT'
    ? attendanceStatus
    : workStatus;
}
