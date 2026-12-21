import { parseISO, toISO } from '@konkuk-icteam-fe/design-system/date';
import { toApiTime, type ApiJson } from '../../common';
import { removeDuplicatesBy } from '@/shared/utils/array';
import {
  convertDateToTime,
  convertMinutesToTime,
  convertTimeToMinutes,
  mergeContinuousSlots,
} from '@/shared/utils/time';
import { getDailyTodosMock } from '../student/todos';
import { WORK_CHANGE_REQUEST_STATUS } from '@/shared/constants/workChangeRequestStatus';
import { getMonthWeekInfo } from '@/shared/utils/week';
import type {
  AttendanceMember,
  AttendanceStatus,
  AttendanceWorkStatus,
  DailyAttendanceSchedule,
  GetAttendanceSummaryResponse,
  GetDailyAttendancesResponse,
} from '../../admin/attendances';
import { getWorkChangeRequestsMock } from './workChangeRequests';
import { getDaySlotsMock } from './workSchedules';

// 출근 기록 목업. 날짜·사람·근무 시작 시각만으로 정해져서 화면마다 어긋나지 않는다

// 10번 중 결근 1번, 지각 2번 꼴로 둔다
const ABSENT_SEED_COUNT = 1;
const LATE_SEED_COUNT = 2;

const createSeed = (...values: number[]) =>
  values.reduce((seed, value) => (seed * 31 + value) % 9973, 11);

/**
 * 그날 사람마다 이어진 근무 구간을 만듭니다. 칸의 끝과 다음 칸의 시작이 같으면 한 구간으로 묶습니다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @returns 근무 구간 목록 (시작 시각 순)
 * @example getDayShifts('2026-10-27')[0]; // { workScheduleId: 202610270900004, userId: 4, userName: '박지우', start: '09:00', end: '11:00' }
 */
const getDayShifts = (dateKey: string) => {
  const slots = getDaySlotsMock(dateKey);
  const users = removeDuplicatesBy(
    slots.flatMap((slot) => slot.users),
    ({ userId }) => userId,
  );

  return users
    .flatMap(({ userId, userName }) =>
      mergeContinuousSlots(
        slots.filter((slot) => slot.users.some((user) => user.userId === userId)),
      ).map(({ start, end }) => ({
        // 근무 일정 id는 근무를 시작하는 칸의 배치 id로 둔다
        workScheduleId:
          slots.find((slot) => slot.start === start)?.users.find((user) => user.userId === userId)
            ?.scheduleId ?? 0,
        userId,
        userName,
        start,
        end,
      })),
    )
    .sort((first, second) => first.start.localeCompare(second.start));
};

/**
 * 근무 구간 하나의 출근 시각을 정합니다. 결근이면 null, 지각이면 시작 5~24분 뒤, 나머지는 시작 1~8분 전입니다.
 * 아직 오지 않은 시각이면 출근 전이라 null입니다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @param shift 근무 구간
 * @param shift.userId 근로학생 id
 * @param shift.start 시작 시각 (HH:mm)
 * @param now 기준 시각
 * @returns 출근 시각 (YYYY-MM-DDTHH:mm:ss) 또는 null
 * @example createCheckedInAt('2026-10-20', { userId: 1, start: '09:00' }, new Date()); // '2026-10-20T08:57:00'
 */
const createCheckedInAt = (
  dateKey: string,
  { userId, start }: { userId: number; start: string },
  now: Date,
) => {
  const date = parseISO(dateKey);
  const startMinutes = convertTimeToMinutes(start);
  const seed = createSeed(
    userId,
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    startMinutes,
  );
  // 0~9 중 결근·지각·제때 출근을 가르는 값
  const attendanceRoll = seed % 10;
  if (attendanceRoll < ABSENT_SEED_COUNT) return null;

  const checkedInMinutes =
    attendanceRoll < ABSENT_SEED_COUNT + LATE_SEED_COUNT
      ? startMinutes + 5 + (seed % 20)
      : startMinutes - 1 - (seed % 8);
  const checkedInAt = `${dateKey}T${convertMinutesToTime(checkedInMinutes)}:00`;
  const nowAt = `${toISO(now)}T${convertDateToTime(now)}:00`;

  return checkedInAt <= nowAt ? checkedInAt : null;
};

// 관리자가 바꾼 출근 상태 (근무 일정 id → 상태). 새로 고침하면 처음으로 돌아간다
const UPDATED_ATTENDANCE_STATUSES = new Map<number, AttendanceStatus>();

const NOON = '12:00';

const toDateTime = (dateKey: string, time: string) => `${dateKey}T${time}:00`;

/**
 * 근무 한 건의 칩 색(근무 상태)과 점(출근 상태)을 정합니다. 출근하지 않고 근무가 끝나면 결근,
 * 근무가 시작됐는데 출근하지 않았으면 지각입니다. 관리자가 바꾼 출근 상태가 있으면 그 값을 씁니다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @param shift 근무 구간
 * @param checkedInAt 출근 시각 (YYYY-MM-DDTHH:mm:ss) 또는 null
 * @param nowAt 기준 시각 (YYYY-MM-DDTHH:mm:ss)
 * @returns 근무 상태와 출근 상태
 * @example getShiftStatuses('2026-10-27', shift, null, '2026-10-27T10:00:00'); // { workStatus: 'WORKING', attendanceStatus: 'LATE' }
 */
const getShiftStatuses = (
  dateKey: string,
  shift: { workScheduleId: number; start: string; end: string },
  checkedInAt: string | null,
  nowAt: string,
): { workStatus: AttendanceWorkStatus; attendanceStatus: AttendanceStatus | null } => {
  const startAt = toDateTime(dateKey, shift.start);
  const endAt = toDateTime(dateKey, shift.end);
  const workStatus = nowAt < startAt ? 'SCHEDULED' : nowAt < endAt ? 'WORKING' : 'DONE';
  const updated = UPDATED_ATTENDANCE_STATUSES.get(shift.workScheduleId);
  if (updated) return { workStatus, attendanceStatus: updated };

  if (checkedInAt)
    return { workStatus, attendanceStatus: checkedInAt > startAt ? 'LATE' : 'NORMAL' };
  if (endAt <= nowAt) return { workStatus, attendanceStatus: 'ABSENT' };

  return { workStatus, attendanceStatus: startAt <= nowAt ? 'LATE' : null };
};

/**
 * 그날 근무마다 출근 기록과 상태를 붙인 목업을 만듭니다.
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @returns 근무 구간 (시작 시각 순)
 * @example getDayAttendanceShiftsMock('2026-10-27')[0]?.workStatus; // 'DONE'
 */
export const getDayAttendanceShiftsMock = (dateKey: string) => {
  const now = new Date();
  const nowAt = toDateTime(toISO(now), convertDateToTime(now));

  return getDayShifts(dateKey).map((shift) => {
    const checkedInAt = createCheckedInAt(dateKey, shift, now);

    return { ...shift, checkedInAt, ...getShiftStatuses(dateKey, shift, checkedInAt, nowAt) };
  });
};

const toMembers = (shifts: { userId: number; userName: string }[]): AttendanceMember[] =>
  removeDuplicatesBy(shifts, ({ userId }) => userId).map(({ userId, userName }) => ({
    memberId: userId,
    name: userName,
  }));

/**
 * GET /api/v1/admin/attendances/summary?date= 목업
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @returns 근로현황 요약 JSON
 * @example getAttendanceSummaryMock('2026-10-27').currentWorkingCount; // 2
 */
export const getAttendanceSummaryMock = (
  dateKey: string,
): ApiJson<GetAttendanceSummaryResponse> => {
  const shifts = getDayAttendanceShiftsMock(dateKey);
  const currentWorkingUsers = toMembers(
    shifts.filter(
      ({ workStatus, checkedInAt }) => workStatus === 'WORKING' && checkedInAt !== null,
    ),
  );
  const expectedWorkingUsers = toMembers(
    shifts.filter(({ workStatus }) => workStatus === 'SCHEDULED'),
  );
  const lateOrAbsentUsers = toMembers(
    shifts.filter(
      ({ attendanceStatus }) => attendanceStatus === 'LATE' || attendanceStatus === 'ABSENT',
    ),
  );
  const todos = getDailyTodosMock(dateKey);
  const { year, month } = getMonthWeekInfo(parseISO(dateKey));

  return {
    date: dateKey,
    currentWorkingCount: currentWorkingUsers.length,
    currentWorkingUsers,
    expectedWorkingCount: expectedWorkingUsers.length,
    expectedWorkingUsers,
    lateOrAbsentCount: lateOrAbsentUsers.length,
    lateOrAbsentUsers,
    taskProgress: {
      completedCount: todos.filter(({ isCompleted }) => isCompleted).length,
      totalCount: todos.length,
    },
    pendingChangeRequestCount: getWorkChangeRequestsMock(year, month).filter(
      ({ statusCode }) => statusCode === WORK_CHANGE_REQUEST_STATUS.PENDING,
    ).length,
  };
};

const toScheduleJson = (
  shift: ReturnType<typeof getDayAttendanceShiftsMock>[number],
): ApiJson<DailyAttendanceSchedule> => ({
  workScheduleId: shift.workScheduleId,
  memberId: shift.userId,
  startTime: toApiTime(shift.start),
  endTime: toApiTime(shift.end),
  workStatus: shift.workStatus,
  attendanceStatus: shift.attendanceStatus,
  checkInAt: shift.checkedInAt ? `${shift.checkedInAt}+09:00` : null,
});

/**
 * GET /api/v1/admin/attendances?date= 목업
 * @param dateKey 날짜 (YYYY-MM-DD)
 * @returns 대시보드 근무 시간표 JSON
 * @example getDailyAttendancesMock('2026-10-27').morning[0]; // { time: '09:00:00', count: 2, workScheduleIds: [...] }
 */
export const getDailyAttendancesMock = (dateKey: string): ApiJson<GetDailyAttendancesResponse> => {
  const shifts = getDayAttendanceShiftsMock(dateKey);
  const members = toMembers(
    shifts.toSorted(
      (first, second) =>
        first.start.localeCompare(second.start) ||
        first.userName.localeCompare(second.userName, 'ko'),
    ),
  );
  const memberOrder = members.map(({ memberId }) => memberId);
  const slots = getDaySlotsMock(dateKey)
    .filter(({ users }) => users.length > 0)
    .map(({ start, users }) => {
      const slotShifts = shifts
        .filter(
          (shift) =>
            users.some(({ userId }) => userId === shift.userId) &&
            shift.start <= start &&
            start < shift.end,
        )
        .toSorted(
          (first, second) => memberOrder.indexOf(first.userId) - memberOrder.indexOf(second.userId),
        );

      return {
        time: toApiTime(start),
        count: slotShifts.length,
        workScheduleIds: slotShifts.map(({ workScheduleId }) => workScheduleId),
      };
    });

  return {
    date: dateKey,
    members,
    schedules: shifts.map(toScheduleJson),
    morning: slots.filter(({ time }) => time < NOON),
    afternoon: slots.filter(({ time }) => time >= NOON),
  };
};

/**
 * PATCH /api/v1/admin/attendances/{workScheduleId} 목업. 근무 일정 id 앞 8자리가 날짜입니다.
 * @param workScheduleId 근무 일정 id
 * @param status 바꿀 출근 상태
 * @returns 바뀐 근무 JSON
 * @example updateAttendanceStatusMock(202610271300007, 'NORMAL').attendanceStatus; // 'NORMAL'
 */
export const updateAttendanceStatusMock = (workScheduleId: number, status: AttendanceStatus) => {
  const id = String(workScheduleId);
  const dateKey = `${id.slice(0, 4)}-${id.slice(4, 6)}-${id.slice(6, 8)}`;
  UPDATED_ATTENDANCE_STATUSES.set(workScheduleId, status);

  const shift = getDayAttendanceShiftsMock(dateKey).find(
    (dayShift) => dayShift.workScheduleId === workScheduleId,
  );
  if (!shift) throw new Error('근무 일정을 찾을 수 없습니다.');

  return { ...toScheduleJson(shift), name: shift.userName };
};
