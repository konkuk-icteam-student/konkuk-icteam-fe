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
import { getWorkersByPeriod } from '../_utils/getWorkersByPeriod';

/**
 * 근무 한 건의 칩 근태를 정합니다. 지각·결근이면 그 상태를, 아니면 근무 상태(예정·근무중·완료)를 씁니다.
 * @param schedule 근무 한 건
 * @returns 칩 근태
 * @example getChipStatus({ workStatus: 'WORKING', attendanceStatus: 'LATE', ... }); // 'LATE'
 */
const getChipStatus = ({
  workStatus,
  attendanceStatus,
}: DailyAttendanceSchedule): SlotAttendanceStatus =>
  attendanceStatus === 'LATE' || attendanceStatus === 'ABSENT' ? attendanceStatus : workStatus;

// 고른 날의 근무 시간표를 화면에 그릴 모양으로 맵핑한다
// scheduleGroups: 오전·오후 묶음 → 시각 순 칸 → 그날 근무자 열마다 근태 칩 (그 칸에 근무하지 않으면 attendance null)
// workersByPeriod: 업무 지정에 쓰는 시간대별 근무자
export default function useWorkSchedule(dateKey: string) {
  const attendances = getDailyAttendances({ date: parseISO(dateKey) });
  const { members, schedules } = attendances;
  const slotsByPeriod = { MORNING: attendances.morning, AFTERNOON: attendances.afternoon };

  const toRow = ({ time, count, workScheduleIds }: AttendanceSlot) => {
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

  const scheduleGroups = PERIODS.map(({ period, label }) => ({
    label,
    rows: slotsByPeriod[period].map(toRow),
  })).filter(({ rows }) => rows.length > 0);

  return { scheduleGroups, workersByPeriod: getWorkersByPeriod(attendances) };
}
