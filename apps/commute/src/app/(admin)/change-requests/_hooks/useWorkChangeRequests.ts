import { useReducer } from 'react';
import { WORK_CHANGE_REQUEST_STATUS } from '@/shared/constants/workChangeRequestStatus';
import {
  getWorkChangeRequests,
  updateWorkChangeRequest,
} from '@/shared/apis/admin/workChangeRequests';
import toYearMonth from '../../_utils/yearMonth';

export default function useWorkChangeRequests(viewMonth: Date) {
  //TODOS: 낙관적 업데이트
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const { requests } = getWorkChangeRequests(toYearMonth(viewMonth));

  const pendingRequests = requests.filter(
    ({ statusCode }) => statusCode === WORK_CHANGE_REQUEST_STATUS.PENDING,
  );
  const doneRequests = requests.filter(
    ({ statusCode }) => statusCode !== WORK_CHANGE_REQUEST_STATUS.PENDING,
  );

  const approve = (requestId: number) => {
    updateWorkChangeRequest({ requestId, statusCode: WORK_CHANGE_REQUEST_STATUS.APPROVED });
    refresh();
  };

  const approveAllPending = () => {
    pendingRequests.forEach(({ requestId }) =>
      updateWorkChangeRequest({ requestId, statusCode: WORK_CHANGE_REQUEST_STATUS.APPROVED }),
    );
    refresh();
  };

  const reject = (requestId: number, rejectReason: string) => {
    updateWorkChangeRequest({
      requestId,
      statusCode: WORK_CHANGE_REQUEST_STATUS.REJECTED,
      rejectReason,
    });
    refresh();
  };

  return {
    pendingRequests,
    doneRequests,
    approve,
    approveAllPending,
    reject,
  };
}
