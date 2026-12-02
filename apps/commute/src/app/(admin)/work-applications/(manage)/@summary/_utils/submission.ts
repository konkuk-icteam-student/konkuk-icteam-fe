import type { WorkApplicationSubmission } from '../../../../_apis/workApplications';

export type SubmissionSortKey = 'STATUS' | 'NAME' | 'RECENT';

// 근로신청 요약 정렬
export const SUBMISSION_SORT_LABELS: Record<SubmissionSortKey, string> = {
  STATUS: '상태순',
  NAME: '이름순',
  RECENT: '최근 신청순',
};

// 제출 현황 인원
export type SubmissionCounts = {
  submittedCount: number;
  metCount: number;
  unmetCount: number;
};

/**
 * 두 제출을 학생 이름 가나다순으로 비교합니다. 정렬 기준이 같을 때 순서를 정합니다.
 * @param a 앞 제출
 * @param b 뒤 제출
 * @returns a가 앞이면 음수, 뒤면 양수, 같으면 0
 * @example compareName(김민지의 제출, 윤도현의 제출); // 음수 (김민지가 앞)
 */
const compareName = (a: WorkApplicationSubmission, b: WorkApplicationSubmission) =>
  a.name.localeCompare(b.name, 'ko');

/**
 * 제출 목록을 정렬한 새 배열을 만듭니다.
 * 상태순은 충족하지 않은 학생(미제출 포함)이 먼저, 최근 신청순은 최근에 낸 학생이 먼저이고 미제출은 맨 뒤입니다. 순서가 같으면 이름순입니다.
 * @param submissions 근로장학생별 제출
 * @param sortKey 정렬 기준
 * @returns 정렬한 제출 목록 (원래 배열은 그대로)
 * @example createSortedSubmissions(members, 'STATUS')[0]; // 미충족인 학생
 */
export const createSortedSubmissions = (
  submissions: WorkApplicationSubmission[],
  sortKey: SubmissionSortKey,
) => {
  const getStatusOrder = ({ status }: WorkApplicationSubmission) => (status === 'MET' ? 1 : 0);
  // 미제출은 0으로 두어 최근 신청순에서 맨 뒤로 간다
  const getRecentTime = ({ lastAppliedAt }: WorkApplicationSubmission) =>
    lastAppliedAt?.getTime() ?? 0;

  // 이름순은 기준이 따로 없어서 아래 이름 비교로만 정한다
  const compareBySortKey: Record<
    SubmissionSortKey,
    (a: WorkApplicationSubmission, b: WorkApplicationSubmission) => number
  > = {
    STATUS: (a, b) => getStatusOrder(a) - getStatusOrder(b),
    NAME: () => 0,
    RECENT: (a, b) => getRecentTime(b) - getRecentTime(a),
  };

  return [...submissions].sort((a, b) => compareBySortKey[sortKey](a, b) || compareName(a, b));
};
