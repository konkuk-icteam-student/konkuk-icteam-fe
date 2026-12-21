import type { ChipTone } from '@/shared/ui';

// 상태 칩 하나의 문구와 색
export type StatusTheme = { label: string; tone: ChipTone };

// 근무 칸 하나의 근태. 예정 · 근무중 · 근무 완료 · 지각 · 결근 (관리자 화면이 기록으로 계산한다)
export type SlotAttendanceStatus = 'SCHEDULED' | 'WORKING' | 'DONE' | 'LATE' | 'ABSENT';

// 근태별 문구와 칩 색. 아래 학생 근무 상태(WK0x)도 이 표를 쓴다
export const SLOT_ATTENDANCE_STATUS_THEME: Record<SlotAttendanceStatus, StatusTheme> = {
  WORKING: { label: '근무중', tone: 'blue' },
  DONE: { label: '근무 완료', tone: 'green' },
  SCHEDULED: { label: '근무 예정', tone: 'gray' },
  LATE: { label: '지각', tone: 'gold' },
  ABSENT: { label: '결근', tone: 'red' },
};

// 근무 상태 코드. 서버가 주는 값 그대로다
export const WORK_STATUS = {
  SCHEDULED: 'WK01',
  WORKING: 'WK02',
  DONE: 'WK03',
  ABSENT: 'WK04',
} as const;

export type WorkStatusCode = (typeof WORK_STATUS)[keyof typeof WORK_STATUS];

// 근무 상태별 문구와 상태 칩 색. 관리자 근태 칩과 같은 표를 쓴다
export const WORK_STATUS_THEME: Record<WorkStatusCode, StatusTheme> = {
  [WORK_STATUS.SCHEDULED]: SLOT_ATTENDANCE_STATUS_THEME.SCHEDULED,
  [WORK_STATUS.WORKING]: SLOT_ATTENDANCE_STATUS_THEME.WORKING,
  [WORK_STATUS.DONE]: SLOT_ATTENDANCE_STATUS_THEME.DONE,
  [WORK_STATUS.ABSENT]: SLOT_ATTENDANCE_STATUS_THEME.ABSENT,
};
