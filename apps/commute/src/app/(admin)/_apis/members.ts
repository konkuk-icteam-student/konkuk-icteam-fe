import { searchMembersMock } from './mock/workers';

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
