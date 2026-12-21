import { useState } from 'react';
import {
  getWorkApplicationSummary,
  type WorkApplicationSubmission,
} from '@/shared/apis/admin/workApplications';
import { useWorkApplication } from '../../_components/WorkApplicationProvider';

type SubmissionSortKey = 'STATUS' | 'NAME' | 'RECENT';

const SORT_LABELS: Record<SubmissionSortKey, string> = {
  STATUS: '상태순',
  NAME: '이름순',
  RECENT: '최근 신청순',
};

const SORT_KEYS = Object.keys(SORT_LABELS) as SubmissionSortKey[];

const getStatusOrder = ({ status }: WorkApplicationSubmission) => (status === 'MET' ? 1 : 0);
// 미제출은 0으로 두어 최근 신청순에서 맨 뒤로 간다
const getRecentTime = ({ lastAppliedAt }: WorkApplicationSubmission) =>
  lastAppliedAt?.getTime() ?? 0;

// 상태순은 충족하지 않은 학생(미제출 포함)이 먼저, 최근 신청순은 최근에 낸 학생이 먼저다.
// 이름순은 기준이 따로 없어서, 순서가 같을 때 쓰는 이름 비교로만 정한다
const COMPARE_BY_SORT_KEY: Record<
  SubmissionSortKey,
  (a: WorkApplicationSubmission, b: WorkApplicationSubmission) => number
> = {
  STATUS: (a, b) => getStatusOrder(a) - getStatusOrder(b),
  NAME: () => 0,
  RECENT: (a, b) => getRecentTime(b) - getRecentTime(a),
};

const sortSubmissions = (submissions: WorkApplicationSubmission[], sortKey: SubmissionSortKey) =>
  submissions.toSorted(
    (a, b) => COMPARE_BY_SORT_KEY[sortKey](a, b) || a.name.localeCompare(b.name, 'ko'),
  );

// 근로신청 요약
export default function useApplicationSummary() {
  const [sortKey, setSortKey] = useState<SubmissionSortKey>('STATUS');

  const {
    yearMonth,
    application: { settings },
  } = useWorkApplication();
  const { submittedUserCount, unmetUserCount, members } = getWorkApplicationSummary(yearMonth);

  const counts = settings
    ? {
        submittedCount: submittedUserCount,
        metCount: submittedUserCount - unmetUserCount,
        unmetCount: unmetUserCount,
      }
    : null;
  const sortedSubmissions = settings ? sortSubmissions(members, sortKey) : [];

  const handleSortChange = (label: string) => {
    const nextKey = SORT_KEYS.find((key) => SORT_LABELS[key] === label);
    if (nextKey) setSortKey(nextKey);
  };

  return {
    month: yearMonth.month,
    counts,
    sortedSubmissions,
    sortOptions: SORT_KEYS.map((key) => SORT_LABELS[key]),
    sortLabel: SORT_LABELS[sortKey],
    handleSortChange,
  };
}
