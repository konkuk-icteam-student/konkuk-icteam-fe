import {
  parseApiDate,
  parseApiDateTime,
  parseApiTime,
  type ApiJson,
  type TimeString,
  type WorkTimeRange,
} from '../common';
import type { WorkChangeRequestStatus } from '@/shared/constants/workChangeRequestStatus';
import { getMyWorkChangeRequestsMock } from '../mock/student/workChangeRequests';

// 내가 보낸 근무 변경 요청 한 건. 뺄 근무와 더할 근무 중 한쪽만 있을 수도 있다
export type MyWorkChangeRequest = {
  requestId: number;
  status: WorkChangeRequestStatus;
  requestedAt: Date;
  // 관리자가 승인·반려한 시각. 승인 대기면 null
  processedAt: Date | null;
  deleteItems: WorkTimeRange[];
  addItems: WorkTimeRange[];
  reason: string;
  // 반려한 요청에만 있다
  rejectReason: string | null;
};

export type GetMyWorkChangeRequestsRequest = {
  year: number;
  // 1~12. 요청한 날짜 기준
  month: number;
};

export type WorkChangeRequestCounts = {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
};

export type GetMyWorkChangeRequestsResponse = {
  year: number;
  month: number;
  // 그 달 1일과 말일
  startDate: Date;
  endDate: Date;
  counts: WorkChangeRequestCounts;
  // 최근 요청이 앞
  requests: MyWorkChangeRequest[];
};

// 이 API는 구간의 시각을 startTime·endTime(HH:mm:ss)으로 보낸다. 화면은 공용 WorkTimeRange를 쓴다
type WorkChangeItemJson = {
  date: string;
  startTime: TimeString;
  endTime: TimeString;
};

type MyWorkChangeRequestJson = Omit<ApiJson<MyWorkChangeRequest>, 'deleteItems' | 'addItems'> & {
  deleteItems: WorkChangeItemJson[];
  addItems: WorkChangeItemJson[];
};

export type GetMyWorkChangeRequestsJson = Omit<
  ApiJson<GetMyWorkChangeRequestsResponse>,
  'requests'
> & {
  requests: MyWorkChangeRequestJson[];
};

const toWorkTimeRange = ({ date, startTime, endTime }: WorkChangeItemJson): WorkTimeRange => ({
  date: parseApiDate(date),
  start: parseApiTime(startTime),
  end: parseApiTime(endTime),
});

const toMyWorkChangeRequest = (json: MyWorkChangeRequestJson): MyWorkChangeRequest => ({
  ...json,
  requestedAt: parseApiDateTime(json.requestedAt),
  processedAt: json.processedAt ? parseApiDateTime(json.processedAt) : null,
  deleteItems: json.deleteItems.map(toWorkTimeRange),
  addItems: json.addItems.map(toWorkTimeRange),
});

/**
 * GET /api/v1/work-change-requests/me?year=&month=
 * 그 달에 내가 보낸 근무 변경 요청과 상태별 건수
 */
export const getMyWorkChangeRequests = ({
  year,
  month,
}: GetMyWorkChangeRequestsRequest): GetMyWorkChangeRequestsResponse => {
  const json = getMyWorkChangeRequestsMock(year, month);

  return {
    ...json,
    startDate: parseApiDate(json.startDate),
    endDate: parseApiDate(json.endDate),
    requests: json.requests.map(toMyWorkChangeRequest),
  };
};
