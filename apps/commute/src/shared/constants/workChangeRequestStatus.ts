import type { ChipTone } from '@/shared/ui';

// 근무 변경 요청 처리 상태 코드. 관리자 API는 코드(CS01)로, 근로학생 신청기록 API는 이름(PENDING)으로 주고받는다
export const WORK_CHANGE_REQUEST_STATUS = {
  PENDING: 'CS01',
  APPROVED: 'CS02',
  REJECTED: 'CS03',
} as const;

export type WorkChangeRequestStatus = keyof typeof WORK_CHANGE_REQUEST_STATUS;

export type WorkChangeRequestStatusCode =
  (typeof WORK_CHANGE_REQUEST_STATUS)[keyof typeof WORK_CHANGE_REQUEST_STATUS];

// 처리 상태별 문구와 상태 칩 색
export const WORK_CHANGE_REQUEST_STATUS_THEME: Record<
  WorkChangeRequestStatusCode,
  { label: string; tone: ChipTone }
> = {
  [WORK_CHANGE_REQUEST_STATUS.PENDING]: { label: '승인 대기', tone: 'gray' },
  [WORK_CHANGE_REQUEST_STATUS.APPROVED]: { label: '승인', tone: 'blue' },
  [WORK_CHANGE_REQUEST_STATUS.REJECTED]: { label: '반려', tone: 'red' },
};
