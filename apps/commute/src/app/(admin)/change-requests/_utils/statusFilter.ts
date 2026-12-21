import { ROUTES } from '@/shared/constants/routes';

// 처리 상태 탭. 주소의 ?status= 값이고, 승인 대기가 기본이다
export const STATUS_FILTER = {
  PENDING: 'PENDING',
  DONE: 'DONE',
} as const;

export type StatusFilter = (typeof STATUS_FILTER)[keyof typeof STATUS_FILTER];

/**
 * 주소의 status 값을 처리 상태 탭으로 바꿉니다. 처리 완료가 아니면 모두 승인 대기입니다.
 * @param value 주소의 status 값
 * @returns 처리 상태 탭
 * @example parseStatusFilter('DONE'); // 'DONE'
 */
export const parseStatusFilter = (value: unknown): StatusFilter =>
  value === STATUS_FILTER.DONE ? STATUS_FILTER.DONE : STATUS_FILTER.PENDING;

/**
 * 처리 상태 탭을 연 수정요청 화면 주소를 만듭니다.
 * @param filter 열 처리 상태 탭
 * @returns 수정요청 화면 주소
 * @example createStatusFilterHref(STATUS_FILTER.DONE); // '/change-requests?status=DONE'
 */
export const createStatusFilterHref = (filter: StatusFilter) =>
  `${ROUTES.ADMIN_CHANGE_REQUESTS}?status=${filter}`;
