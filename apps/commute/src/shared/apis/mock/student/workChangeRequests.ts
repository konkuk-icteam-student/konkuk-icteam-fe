import { addMonths, formatNumber, toISO } from '@konkuk-icteam-fe/design-system/date';
import {
  WORK_CHANGE_REQUEST_STATUS,
  type WorkChangeRequestStatus,
  type WorkChangeRequestStatusCode,
} from '@/shared/constants/workChangeRequestStatus';
import { toApiTime, type ApiJson, type WorkTimeRange } from '../../common';
import type { GetMyWorkChangeRequestsJson } from '../../student/workChangeRequests';
import { getWorkChangeRequestsMock } from '../admin/workChangeRequests';
import { MY_USER_ID } from './me';

// 관리자 근무 변경 요청 목업을 함께 쓴다. 근로학생이 보낸 요청이 관리자 수정요청 화면에 그대로 뜬다
export { addWorkChangeRequestMock, getWorkChangeRequestsMock } from '../admin/workChangeRequests';

const STATUS_BY_CODE: Record<WorkChangeRequestStatusCode, WorkChangeRequestStatus> = {
  [WORK_CHANGE_REQUEST_STATUS.PENDING]: 'PENDING',
  [WORK_CHANGE_REQUEST_STATUS.APPROVED]: 'APPROVED',
  [WORK_CHANGE_REQUEST_STATUS.REJECTED]: 'REJECTED',
};

const toItemJson = ({ date, start, end }: ApiJson<WorkTimeRange>) => ({
  date,
  startTime: toApiTime(start),
  endTime: toApiTime(end),
});

/**
 * GET /api/v1/work-change-requests/me?year=&month= 목업. 달은 요청한 날짜로 셉니다.
 * @param year 연도
 * @param month 월 (1~12)
 * @returns 그 달에 내가 보낸 요청(최근 요청이 앞)과 상태별 건수 JSON
 * @example getMyWorkChangeRequestsMock(2026, 11).endDate; // '2026-11-30'
 */
export const getMyWorkChangeRequestsMock = (
  year: number,
  month: number,
): GetMyWorkChangeRequestsJson => {
  const monthPrefix = `${year}-${formatNumber(month)}`;
  const firstDate = new Date(year, month - 1, 1);

  // 관리자 목업은 요청한 주의 목요일로 달을 세서, 월초·월말 요청이 앞뒤 달에 들어 있을 수 있다
  const requests = [1, 0, -1]
    .map((delta) => addMonths(firstDate, delta))
    .flatMap((date) => getWorkChangeRequestsMock(date.getFullYear(), date.getMonth() + 1))
    .filter(
      ({ userId, requestedAt }) => userId === MY_USER_ID && requestedAt.startsWith(monthPrefix),
    )
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
    .map((request) => {
      const status = STATUS_BY_CODE[request.statusCode];
      const requestedAt = `${request.requestedAt}+09:00`;

      return {
        requestId: request.requestId,
        status,
        requestedAt,
        // 목업은 처리한 시각을 남기지 않아서 요청 시각으로 대신한다. 보여 주는 화면은 없다
        processedAt: status === 'PENDING' ? null : requestedAt,
        deleteItems: request.deleteSchedules.map(toItemJson),
        addItems: request.addSchedules.map(toItemJson),
        reason: request.reason,
        rejectReason: request.rejectReason,
      };
    });
  const countByStatus = (target: WorkChangeRequestStatus) =>
    requests.filter(({ status }) => status === target).length;

  return {
    year,
    month,
    startDate: `${monthPrefix}-01`,
    endDate: toISO(new Date(year, month, 0)),
    counts: {
      total: requests.length,
      pending: countByStatus('PENDING'),
      approved: countByStatus('APPROVED'),
      rejected: countByStatus('REJECTED'),
    },
    requests,
  };
};
