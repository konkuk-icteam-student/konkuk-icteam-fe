import { searchMembersMock } from '../mock/admin/workers';

// 검색으로 찾은 근로학생
export type Member = {
  memberId: number;
  name: string;
  department: string | null;
  studentId: string | null;
};

export type SearchMembersRequest = {
  // 이름 일부. 1자 이상
  keyword: string;
};

export type SearchMembersResponse = {
  members: Member[];
};

/**
 * GET /api/v1/admin/members/search?keyword=
 * 관리자 기관 소속 근로학생을 이름 부분 일치로 찾는다
 */
export const searchMembers = ({ keyword }: SearchMembersRequest): SearchMembersResponse =>
  searchMembersMock(keyword);

// 검색창(WorkerSearch)에 넘길 검색 함수. 검색어로 찾은 근로학생 목록만 돌려준다
export const searchWorkers = (keyword: string) => searchMembers({ keyword }).members;
