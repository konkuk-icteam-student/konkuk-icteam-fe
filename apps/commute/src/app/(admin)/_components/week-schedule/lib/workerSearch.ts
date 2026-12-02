import type { Member } from '../../../_apis/members';
import { createWorkerOptionLabel } from '../utils/workerLabel';

/**
 * 검색 목록 글자로 근로학생을 찾습니다. 목록에서 고른 글자와 정확히 같을 때만 찾습니다.
 * @param members 검색 목록에 보여 준 근로학생
 * @param label 검색 목록에서 고른 글자
 * @returns 그 글자의 근로학생. 없으면 undefined
 * @example findMemberByOptionLabel(members, '홍길동 (컴퓨터공학부 · 202312345)')?.memberId; // 1
 */
export const findMemberByOptionLabel = (members: Member[], label: string) =>
  members.find((member) => createWorkerOptionLabel(member) === label);
