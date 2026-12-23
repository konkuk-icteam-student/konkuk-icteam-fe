import { WORK_CHANGE_REQUEST_STATUS } from '@/shared/constants/workChangeRequestStatus';
import { getWorkChangeRequests } from '@/shared/apis/admin/workChangeRequests';
import toYearMonth from '../../_utils/yearMonth';

// 미리 보여 줄 승인 대기 요청 수
const PREVIEW_COUNT = 3;

export default function usePendingRequestPreview() {
  const { requests, summary } = getWorkChangeRequests(toYearMonth(new Date()));
  const previewRequests = requests
    .filter(({ statusCode }) => statusCode === WORK_CHANGE_REQUEST_STATUS.PENDING)
    .sort((a, b) => a.requestedAt.getTime() - b.requestedAt.getTime())
    .slice(0, PREVIEW_COUNT);

  return { pendingCount: summary.pendingCount, previewRequests };
}
