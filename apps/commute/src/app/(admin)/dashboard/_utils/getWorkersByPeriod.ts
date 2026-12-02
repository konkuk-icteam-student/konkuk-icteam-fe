import type { AttendanceSlot, GetDailyAttendancesResponse } from '../../_apis/attendances';
import type { TodoPeriod } from '../../_apis/todos';
import { SLOT_MINUTES } from '@/shared/constants/slot';
import { convertMinutesToTime, convertTimeToMinutes, type TimeRange } from '@/shared/utils/time';

// 그 시간대에 근무하는 근로학생. 업무는 이 사람들에게만, 근무하는 칸 안의 시간으로만 맡길 수 있다
export type OnDutyWorker = {
  userId: number;
  userName: string;
  // 그 시간대에 근무하는 칸. 시작 시각 순이다
  workSlots: TimeRange[];
};

type DailyAttendances = Pick<
  GetDailyAttendancesResponse,
  'members' | 'schedules' | 'morning' | 'afternoon'
>;

/**
 * 칸 목록에서 사람마다 근무하는 칸을 모읍니다. 그 칸들에 근무하지 않는 사람은 뺍니다.
 * @param attendances 그날 근무 시간표
 * @param slots 오전 또는 오후 칸 (시각 순)
 * @returns 근무자 목록 (members 순서)
 * @example collectWorkers(attendances, attendances.morning)[0]; // { userId: 3, userName: '홍길동', workSlots: [...] }
 */
const collectWorkers = (
  { members, schedules }: DailyAttendances,
  slots: AttendanceSlot[],
): OnDutyWorker[] =>
  members
    .map(({ memberId, name }) => {
      const scheduleIds = schedules
        .filter((schedule) => schedule.memberId === memberId)
        .map(({ workScheduleId }) => workScheduleId);

      return {
        userId: memberId,
        userName: name,
        workSlots: slots
          .filter(({ workScheduleIds }) => workScheduleIds.some((id) => scheduleIds.includes(id)))
          .map(({ time }) => ({
            start: time,
            end: convertMinutesToTime(convertTimeToMinutes(time) + SLOT_MINUTES),
          })),
      };
    })
    .filter(({ workSlots }) => workSlots.length > 0);

/**
 * 그날 근무 시간표에서 오전·오후에 근무하는 근로학생을 모읍니다. 사람 순서는 서버가 준 members 순서
 * (첫 근무 시작 시각 순, 같으면 이름 순)입니다.
 * @param attendances 그날 근무 시간표 (getDailyAttendances 응답)
 * @returns 오전·오후 근무자 목록과 사람마다 근무하는 칸
 * @example getWorkersByPeriod(attendances).MORNING[0]; // { userId: 2, userName: '김민지', workSlots: [{ start: '09:00', end: '09:30' }, ...] }
 */
export const getWorkersByPeriod = (
  attendances: DailyAttendances,
): Record<TodoPeriod, OnDutyWorker[]> => ({
  MORNING: collectWorkers(attendances, attendances.morning),
  AFTERNOON: collectWorkers(attendances, attendances.afternoon),
});
