import { useState } from 'react';
import { getWorkApplicationSummary } from '../../../../_apis/workApplications';
import { useWorkApplication } from '../../_components/WorkApplicationProvider';
import {
  createSortedSubmissions,
  SUBMISSION_SORT_LABELS,
  type SubmissionSortKey,
} from '../_utils/submission';

const SORT_KEYS = Object.keys(SUBMISSION_SORT_LABELS) as SubmissionSortKey[];

// 근로신청 요약
export default function useApplicationSummary() {
  const [sortKey, setSortKey] = useState<SubmissionSortKey>('STATUS');
  // 기준을 저장하면 context의 근로신청이 바뀌어서 제출 현황도 다시 읽는다
  const {
    yearMonth,
    application: { settings },
  } = useWorkApplication();
  const { submittedUserCount, unmetUserCount, members } = getWorkApplicationSummary(yearMonth);

  // 충족은 제출한 학생 중 미충족이 아닌 학생이다
  const counts = settings
    ? {
        submittedCount: submittedUserCount,
        metCount: submittedUserCount - unmetUserCount,
        unmetCount: unmetUserCount,
      }
    : null;
  const sortedSubmissions = settings ? createSortedSubmissions(members, sortKey) : [];

  const handleSortChange = (label: string) => {
    const nextKey = SORT_KEYS.find((key) => SUBMISSION_SORT_LABELS[key] === label);
    if (nextKey) setSortKey(nextKey);
  };

  return {
    month: yearMonth.month,
    counts,
    sortedSubmissions,
    sortOptions: SORT_KEYS.map((key) => SUBMISSION_SORT_LABELS[key]),
    sortLabel: SUBMISSION_SORT_LABELS[sortKey],
    handleSortChange,
  };
}
