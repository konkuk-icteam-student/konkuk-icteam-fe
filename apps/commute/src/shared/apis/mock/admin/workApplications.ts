import { formatNumber } from '@konkuk-icteam-fe/design-system/date';
import { parseApiDateTime, toApiDateTime, type ApiJson } from '../../common';
// 목업 저장소는 근로학생 목업들과 함께 읽으려고 근로학생 API의 기준 모양(시간 단위)으로 둔다
import type { WorkApplicationSettings } from '../../student/workApplications';
import type {
  ApplicationStatus,
  GetWorkApplicationSummaryResponse,
  SaveWorkApplicationResponse,
  SubmissionStatus,
  WorkApplicationSettings as AdminSettings,
  YearMonth,
} from '../../admin/workApplications';
import { DEFAULT_UNAVAILABLE_TIME_RANGES, SLOT_MINUTES } from '@/shared/constants/slot';
import { MINUTES_PER_HOUR, type TimeRange } from '@/shared/utils/time';
import { WORKERS_MOCK } from './workers';

type SavedApplication = {
  settings: ApiJson<WorkApplicationSettings>;
};

// 근로장학생 한 명의 제출. 제출한 근무 칸은 그 달 근무 시간표(workSchedules 목업)에 들어 있다
type SavedSubmission = { lastSubmittedAt: string };

// GET /api/v1/admin/work-schedule-settings/{year}/{month} 응답 JSON. 설정 전이면 값은 null, 목록은 빈 배열이다
export type WorkScheduleSettingsJson = YearMonth & {
  isConfigured: boolean;
  applicationStatus: ApplicationStatus;
  canEditSettings: boolean;
  canDirectAssign: boolean;
  applyStartAt: string | null;
  applyEndAt: string | null;
  maxConcurrentWorkers: number | null;
  weeklyMinMinutes: number | null;
  weeklyMaxMinutes: number | null;
  monthlyMinMinutes: number | null;
  monthlyMaxMinutes: number | null;
  unavailableDates: string[];
  unavailableTimeRanges: TimeRange[];
  operatingStartTime: string;
  operatingEndTime: string;
  slotMinutes: number;
};

const OPERATING_START_TIME = '09:00';
const OPERATING_END_TIME = '18:00';

const createMonthKey = (year: number, month: number) => `${year}-${formatNumber(month)}`;

const getCurrentMonth = () => {
  const today = new Date();
  return { year: today.getFullYear(), month: today.getMonth() + 1 };
};

// 달마다 쉬는 사람을 고르는 순서. 처음 목록으로 고정해서, 계정을 삭제해 WORKERS_MOCK이 줄어도 다른 사람의 지난 달 명단이 바뀌지 않는다
const RESTING_ORDER = WORKERS_MOCK.map(({ userId }) => userId);

/**
 * 그 달 근무를 신청할 수 있는 근로장학생 목업을 얻습니다. 근로를 시작하기 전 달에는 넣지 않습니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 근로장학생 JSON 목록
 * @example getEligibleWorkersMock(2026, 9).length; // 9월에 근로 중인 학생 수
 */
const getEligibleWorkersMock = (year: number, month: number) => {
  const monthKey = createMonthKey(year, month);

  return WORKERS_MOCK.filter(({ workStartDate }) => workStartDate.slice(0, 7) <= monthKey);
};

/**
 * 근로신청을 열지 않고 지난 달 명단 목업을 만듭니다. 근로를 시작하기 전 달에는 넣지 않고, 달마다 한 명씩 돌아가며 쉽니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 그 달 근로학생 id 목록
 * @example createPastRosterMock(2026, 9); // [1, 2, 3, ...]
 */
const createPastRosterMock = (year: number, month: number) => {
  const monthKey = createMonthKey(year, month);
  const current = getCurrentMonth();
  const restingUserId =
    monthKey === createMonthKey(current.year, current.month)
      ? RESTING_ORDER.at(-1)
      : RESTING_ORDER[month % RESTING_ORDER.length];

  return WORKERS_MOCK.filter(
    ({ userId, workStartDate }) =>
      workStartDate.slice(0, 7) <= monthKey && userId !== restingUserId,
  ).map(({ userId }) => userId);
};

/**
 * 화면 확인용 데모 제출을 만듭니다. 지난 달 명단 규칙대로 쉬는 학생은 미제출이고, 나머지는 신청 기간 시작 뒤 몇 시간 간격으로 제출한 것으로 둡니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @param settings 그 달 근로신청 기준 JSON
 * @returns 근로장학생 id → 제출. 미제출 학생은 들어 있지 않다
 * @example createDemoSubmissionsMock(2026, 12, settings)[1]?.lastSubmittedAt; // '2026-11-20T09:41:00'
 */
const createDemoSubmissionsMock = (
  year: number,
  month: number,
  settings: ApiJson<WorkApplicationSettings>,
): Record<number, SavedSubmission> => {
  const applyStart = parseApiDateTime(settings.applyStartDate);

  return Object.fromEntries(
    createPastRosterMock(year, month).map((userId, index) => {
      const submittedAt = new Date(applyStart);
      submittedAt.setHours(submittedAt.getHours() + index * 5, 41);

      return [userId, { lastSubmittedAt: toApiDateTime(submittedAt) }];
    }),
  );
};

// 이번 달 근로신청 기준 (지난 달에 이미 신청을 받았다)
const createCurrentMonthSettings = (): ApiJson<WorkApplicationSettings> => {
  const { year, month } = getCurrentMonth();
  const previous = new Date(year, month - 2, 1);
  const previousMonthKey = createMonthKey(previous.getFullYear(), previous.getMonth() + 1);

  return {
    applyStartDate: `${previousMonthKey}-20T09:00:00`,
    applyEndDate: `${previousMonthKey}-25T18:00:00`,
    maxConcurrentWorkers: 4,
    weeklyMinHours: 6,
    weeklyMaxHours: 15,
    monthlyMinHours: 30,
    monthlyMaxHours: 60,
    unavailableDates: [],
    unavailableTimeRanges: DEFAULT_UNAVAILABLE_TIME_RANGES.map((range) => ({ ...range })),
  };
};

// 다음 달 근로신청 기준. 화면 확인용으로 이번 달 내내 신청을 받고 있는 것으로 둔다
const createNextMonthSettings = (): ApiJson<WorkApplicationSettings> => {
  const { year, month } = getCurrentMonth();
  const currentMonthKey = createMonthKey(year, month);

  return {
    ...createCurrentMonthSettings(),
    applyStartDate: `${currentMonthKey}-01T09:00:00`,
    applyEndDate: `${currentMonthKey}-28T18:00:00`,
  };
};

const getNextMonth = () => {
  const { year, month } = getCurrentMonth();
  const next = new Date(year, month, 1);

  return { year: next.getFullYear(), month: next.getMonth() + 1 };
};

// 저장한 근로신청 (YYYY-MM → 신청). 이번 달은 이미 신청을 받아 명단이 정해져 있고, 다음 달은 신청을 받는 중이다
const SAVED_APPLICATIONS: Record<string, SavedApplication> = (() => {
  const current = getCurrentMonth();
  const next = getNextMonth();

  return {
    [createMonthKey(current.year, current.month)]: { settings: createCurrentMonthSettings() },
    [createMonthKey(next.year, next.month)]: { settings: createNextMonthSettings() },
  };
})();

// 들어온 제출 (YYYY-MM → 근로장학생 id → 제출)
const SAVED_SUBMISSIONS: Record<string, Record<number, SavedSubmission>> = (() => {
  const current = getCurrentMonth();
  const next = getNextMonth();

  return {
    [createMonthKey(current.year, current.month)]: createDemoSubmissionsMock(
      current.year,
      current.month,
      createCurrentMonthSettings(),
    ),
    [createMonthKey(next.year, next.month)]: createDemoSubmissionsMock(
      next.year,
      next.month,
      createNextMonthSettings(),
    ),
  };
})();

export const getWorkApplicationMock = (year: number, month: number) =>
  SAVED_APPLICATIONS[createMonthKey(year, month)];

/**
 * 그 달 근무 불가 시간대 목업을 얻습니다. 근로신청을 저장하지 않은 달은 화면과 같이 막힌 칸이 없습니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 근무 불가 시간대 목록
 * @example getUnavailableTimeRangesMock(2026, 10); // 저장 안 한 달이면 []
 */
export const getUnavailableTimeRangesMock = (year: number, month: number) =>
  getWorkApplicationMock(year, month)?.settings.unavailableTimeRanges ?? [];

/**
 * 근로신청 기준을 저장합니다. 처음 열면 화면 확인용 데모 제출을 채우고, 이미 연 달을 다시 저장하면 기준만 바꾸고 들어온 제출은 그대로 둡니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @param application 저장할 기준 JSON
 * @example saveWorkApplicationMock(2026, 12, { settings });
 */
export const saveWorkApplicationMock = (
  year: number,
  month: number,
  application: SavedApplication,
) => {
  const monthKey = createMonthKey(year, month);
  const isOpened = Boolean(SAVED_APPLICATIONS[monthKey]);

  SAVED_APPLICATIONS[monthKey] = application;
  // 이미 연 달은 기준만 바꾸고, 들어온 제출은 그대로 둔다
  if (!isOpened) {
    SAVED_SUBMISSIONS[monthKey] = createDemoSubmissionsMock(year, month, application.settings);
  }
};

/**
 * 저장한 기준으로 그 달 신청 상태를 정합니다.
 * @param settings 저장한 기준 JSON. 없으면 설정 전
 * @param now 기준 시각
 * @returns 신청 상태
 * @example getApplicationStatus(settings, new Date()); // 'OPEN'
 */
const getApplicationStatus = (
  settings: ApiJson<WorkApplicationSettings> | undefined,
  now: Date,
): ApplicationStatus => {
  if (!settings) return 'NOT_CONFIGURED';
  if (now < parseApiDateTime(settings.applyStartDate)) return 'BEFORE';

  return now <= parseApiDateTime(settings.applyEndDate) ? 'OPEN' : 'CLOSED';
};

const toMinutes = (hours: number) => hours * MINUTES_PER_HOUR;

/**
 * GET /api/v1/admin/work-schedule-settings/{year}/{month} 목업
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 근로신청 설정 JSON
 * @example getWorkScheduleSettingsMock(2026, 12).applicationStatus; // 'OPEN'
 */
export const getWorkScheduleSettingsMock = (
  year: number,
  month: number,
): WorkScheduleSettingsJson => {
  const settings = getWorkApplicationMock(year, month)?.settings;
  const applicationStatus = getApplicationStatus(settings, new Date());

  return {
    year,
    month,
    isConfigured: settings !== undefined,
    applicationStatus,
    canEditSettings: applicationStatus !== 'CLOSED',
    canDirectAssign: applicationStatus === 'CLOSED',
    applyStartAt: settings?.applyStartDate ?? null,
    applyEndAt: settings?.applyEndDate ?? null,
    maxConcurrentWorkers: settings?.maxConcurrentWorkers ?? null,
    weeklyMinMinutes: settings ? toMinutes(settings.weeklyMinHours) : null,
    weeklyMaxMinutes: settings ? toMinutes(settings.weeklyMaxHours) : null,
    monthlyMinMinutes: settings ? toMinutes(settings.monthlyMinHours) : null,
    monthlyMaxMinutes: settings ? toMinutes(settings.monthlyMaxHours) : null,
    unavailableDates: settings?.unavailableDates ?? [],
    unavailableTimeRanges: settings?.unavailableTimeRanges ?? [],
    operatingStartTime: OPERATING_START_TIME,
    operatingEndTime: OPERATING_END_TIME,
    slotMinutes: SLOT_MINUTES,
  };
};

/**
 * PUT /api/v1/admin/work-schedule-settings/{year}/{month} 목업. 마감된 달은 고칠 수 없습니다.
 * 신청 받는 중에 고치면 서버는 들어온 신청을 초기화하지만, 목업은 화면 확인용 신청을 그대로 둡니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @param body 요청 JSON (근로시간은 분 단위)
 * @returns 저장 결과 JSON
 * @example saveWorkScheduleSettingsMock(2026, 12, body).applicationStatus; // 'OPEN'
 */
export const saveWorkScheduleSettingsMock = (
  year: number,
  month: number,
  body: ApiJson<AdminSettings>,
): SaveWorkApplicationResponse => {
  if (
    getApplicationStatus(getWorkApplicationMock(year, month)?.settings, new Date()) === 'CLOSED'
  ) {
    throw new Error('신청이 마감된 달은 설정을 고칠 수 없습니다.');
  }

  saveWorkApplicationMock(year, month, {
    settings: {
      applyStartDate: body.applyStartAt,
      applyEndDate: body.applyEndAt,
      maxConcurrentWorkers: body.maxConcurrentWorkers,
      weeklyMinHours: body.weeklyMinMinutes / MINUTES_PER_HOUR,
      weeklyMaxHours: body.weeklyMaxMinutes / MINUTES_PER_HOUR,
      monthlyMinHours: body.monthlyMinMinutes / MINUTES_PER_HOUR,
      monthlyMaxHours: body.monthlyMaxMinutes / MINUTES_PER_HOUR,
      unavailableDates: body.unavailableDates,
      unavailableTimeRanges: body.unavailableTimeRanges,
    },
  });

  return {
    year,
    month,
    applicationStatus: getApplicationStatus(
      getWorkApplicationMock(year, month)?.settings,
      new Date(),
    ),
    resetScheduleCount: 0,
    resetUserCount: 0,
  };
};

/**
 * GET /api/v1/admin/work-schedule-settings/{year}/{month}/summary 목업. 신청은 그대로 그 달 근무 시간표가 되므로,
 * 신청 시간은 시간표에 든 그 사람의 칸으로 셉니다. 근무 시간표 목업이 이 파일을 쓰므로 서로 부르지 않도록 칸 시간은 받아서 씁니다.
 * 목업은 월 최소·최대 시간만 보고 충족 여부를 정합니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @param scheduledMinutesByUser 그 달 시간표에 든 근로장학생별 근무 시간 (분)
 * @returns 신청 현황 JSON. 설정 전인 달은 학생 목록이 비어 있다
 * @example getWorkApplicationSummaryMock(2026, 12, { 1: 2400 }).members[0]?.submittedMinutes; // 2400
 */
export const getWorkApplicationSummaryMock = (
  year: number,
  month: number,
  scheduledMinutesByUser: Record<number, number>,
): ApiJson<GetWorkApplicationSummaryResponse> => {
  const settings = getWorkApplicationMock(year, month)?.settings;
  if (!settings) {
    return { submittedUserCount: 0, totalUserCount: 0, unmetUserCount: 0, members: [] };
  }

  const submissions = SAVED_SUBMISSIONS[createMonthKey(year, month)] ?? {};
  const members = getEligibleWorkersMock(year, month).map(
    ({ userId, name, studentId, department, grade }) => {
      const submittedMinutes = scheduledMinutesByUser[userId] ?? 0;
      const lastAppliedAt = submissions[userId]?.lastSubmittedAt ?? null;
      const isMet =
        submittedMinutes >= toMinutes(settings.monthlyMinHours) &&
        submittedMinutes <= toMinutes(settings.monthlyMaxHours);
      const status: SubmissionStatus =
        lastAppliedAt === null ? 'NOT_SUBMITTED' : isMet ? 'MET' : 'UNMET';

      return {
        memberId: userId,
        name,
        department,
        studentId,
        grade,
        submittedMinutes,
        status,
        lastAppliedAt,
      };
    },
  );

  return {
    submittedUserCount: members.filter(({ status }) => status !== 'NOT_SUBMITTED').length,
    totalUserCount: members.length,
    unmetUserCount: members.filter(({ status }) => status === 'UNMET').length,
    members,
  };
};

/**
 * 그 달 근로학생 id 목업을 얻습니다. 신청을 연 달은 실제로 제출한 학생, 지난 달은 정해진 명단, 아직 열지 않은 달은 비어 있습니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 그 달 근로학생 id 목록
 * @example getMonthlyUserIdsMock(2026, 10); // [1, 2, 3, 4, 5, 6, 7]
 */
export const getMonthlyUserIdsMock = (year: number, month: number) => {
  const submissions = SAVED_SUBMISSIONS[createMonthKey(year, month)];
  if (getWorkApplicationMock(year, month) && submissions) {
    return Object.keys(submissions).map(Number);
  }

  const current = getCurrentMonth();
  const isPastMonth = year * 12 + month < current.year * 12 + current.month;

  return isPastMonth ? createPastRosterMock(year, month) : [];
};

/**
 * 근로학생 한 명의 제출을 기록합니다. 신청 기간 안에 다시 내면 최근 신청 시각만 바뀝니다.
 * 신청을 연 달에만 기록하고, 근무 칸은 근무표 목업(replaceUserMonthSchedulesMock)에 담깁니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @param userId 근로학생 id
 * @param submittedAt 제출 시각
 * @example recordSubmissionMock(2026, 12, 1, new Date());
 */
export const recordSubmissionMock = (
  year: number,
  month: number,
  userId: number,
  submittedAt: Date,
) => {
  const monthKey = createMonthKey(year, month);
  if (!SAVED_APPLICATIONS[monthKey]) return;

  SAVED_SUBMISSIONS[monthKey] = {
    ...SAVED_SUBMISSIONS[monthKey],
    [userId]: { lastSubmittedAt: toApiDateTime(submittedAt) },
  };
};
