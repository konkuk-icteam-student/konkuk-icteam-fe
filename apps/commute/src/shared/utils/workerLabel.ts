// 검색으로 고를 수 있는 근로학생. 이름과 학과·학번으로 동명이인을 가른다
export type SearchableWorker = {
  memberId: number;
  name: string;
  department: string | null;
  studentId: string | null;
};

// 이름과 학과·학번이 있는 근로학생 (근로장학생 목록·학생 검색 결과 모두)
type WorkerIdentity = Pick<SearchableWorker, 'name' | 'department' | 'studentId'>;

/**
 * 검색 결과 아래에 보여 줄 학과·학번을 만듭니다. 둘 다 없으면 빈 글자입니다.
 * @param worker 근로학생
 * @returns "학과 · 학번"
 * @example formatWorkerDetail(worker); // '컴퓨터공학부 · 202312345'
 */
export const formatWorkerDetail = ({ department, studentId }: WorkerIdentity) =>
  [department, studentId].filter(Boolean).join(' · ');

/**
 * 검색 목록에 보여 줄 근로학생 글자를 만듭니다. 동명이인을 가를 수 있게 학과·학번을 괄호로 붙입니다.
 * @param worker 근로학생
 * @returns "이름 (학과 · 학번)". 학과·학번이 없으면 이름만
 * @example createWorkerOptionLabel(worker); // '홍길동 (컴퓨터공학부 · 202312345)'
 */
export const createWorkerOptionLabel = (worker: WorkerIdentity) => {
  const detail = formatWorkerDetail(worker);

  return detail ? `${worker.name} (${detail})` : worker.name;
};

/**
 * 검색 목록 글자로 근로학생을 찾습니다. 목록에서 고른 글자와 정확히 같을 때만 찾습니다.
 * @param workers 검색 목록에 보여 준 근로학생
 * @param label 검색 목록에서 고른 글자
 * @returns 그 글자의 근로학생. 없으면 undefined
 * @example findWorkerByOptionLabel(workers, '홍길동 (컴퓨터공학부 · 202312345)')?.memberId; // 1
 */
export const findWorkerByOptionLabel = <T extends WorkerIdentity>(workers: T[], label: string) =>
  workers.find((worker) => createWorkerOptionLabel(worker) === label);
