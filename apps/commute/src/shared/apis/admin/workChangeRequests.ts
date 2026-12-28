import { parseApiDate, parseApiDateTime, type ApiJson, type WorkTimeRange } from '../common';
import {
  WORK_CHANGE_REQUEST_STATUS,
  type WorkChangeRequestStatusCode,
} from '@/shared/constants/workChangeRequestStatus';
import {
  getWorkChangeRequestsMock,
  updateWorkChangeRequestMock,
} from '../mock/admin/workChangeRequests';

export type { WorkChangeRequestStatusCode } from '@/shared/constants/workChangeRequestStatus';
export type { WorkTimeRange } from '../common';

// 근로학생이 보낸 근무 변경 요청 한 건. 뺄 근무와 더할 근무 중 한쪽만 있을 수도 있다
export type WorkChangeRequest = {
  requestId: number;
  userId: number;
  userName: string;
  statusCode: WorkChangeRequestStatusCode;
  requestedAt: Date;
  reason: string;
  // 반려한 요청에만 있다
  rejectReason: string | null;
  deleteSchedules: WorkTimeRange[];
  addSchedules: WorkTimeRange[];
};

// 요청 하나(또는 여럿)를 승인하면 더해지고 빠질 근무
export type WorkScheduleChanges = Pick<WorkChangeRequest, 'addSchedules' | 'deleteSchedules'>;

export type GetWorkChangeRequestsRequest = {
  year: number;
  // 1~12. 요청을 보낸 달 기준
  month: number;
};

export type WorkChangeRequestSummary = {
  totalCount: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
};

export type GetWorkChangeRequestsResponse = {
  year: number;
  month: number;
  summary: WorkChangeRequestSummary;
  // 최근 요청이 앞
  requests: WorkChangeRequest[];
};

// 승인하면 서버가 삭제·추가 근무를 시간표에 반영한다. 반려할 때는 사유가 꼭 있어야 한다
export type UpdateWorkChangeRequestRequest =
  | { requestId: number; statusCode: typeof WORK_CHANGE_REQUEST_STATUS.APPROVED }
  | {
      requestId: number;
      statusCode: typeof WORK_CHANGE_REQUEST_STATUS.REJECTED;
      rejectReason: string;
    };

export type UpdateWorkChangeRequestResponse = WorkChangeRequest;

const toWorkTimeRange = (json: ApiJson<WorkTimeRange>): WorkTimeRange => ({
  ...json,
  date: parseApiDate(json.date),
});

// 응답 JSON을 날짜가 Date인 요청으로 바꾼다
const toWorkChangeRequest = (json: ApiJson<WorkChangeRequest>): WorkChangeRequest => ({
  ...json,
  requestedAt: parseApiDateTime(json.requestedAt),
  deleteSchedules: json.deleteSchedules.map(toWorkTimeRange),
  addSchedules: json.addSchedules.map(toWorkTimeRange),
});

/**
 * GET /admin/work-change-requests?year=&month=
 * 한 달 동안 들어온 근무 변경 요청과 상태별 건수. 대시보드는 summary.pendingCount만 쓴다
 */
export const getWorkChangeRequests = ({
  year,
  month,
}: GetWorkChangeRequestsRequest): GetWorkChangeRequestsResponse => {
  const requests = getWorkChangeRequestsMock(year, month).map(toWorkChangeRequest);
  const countByStatus = (statusCode: WorkChangeRequestStatusCode) =>
    requests.filter((request) => request.statusCode === statusCode).length;

  return {
    year,
    month,
    summary: {
      totalCount: requests.length,
      pendingCount: countByStatus(WORK_CHANGE_REQUEST_STATUS.PENDING),
      approvedCount: countByStatus(WORK_CHANGE_REQUEST_STATUS.APPROVED),
      rejectedCount: countByStatus(WORK_CHANGE_REQUEST_STATUS.REJECTED),
    },
    requests,
  };
};

/**
 * PATCH /admin/work-change-requests/{requestId}
 * body: { statusCode, rejectReason? }. 승인 대기인 요청만 처리할 수 있다
 */
export const updateWorkChangeRequest = (
  request: UpdateWorkChangeRequestRequest,
): UpdateWorkChangeRequestResponse =>
  toWorkChangeRequest(
    updateWorkChangeRequestMock(request.requestId, {
      statusCode: request.statusCode,
      rejectReason:
        request.statusCode === WORK_CHANGE_REQUEST_STATUS.REJECTED ? request.rejectReason : null,
    }),
  );
