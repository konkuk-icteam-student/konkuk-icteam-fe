import ORGANIZATIONS_MOCK from './mock/organizations';

// 근로장학생이 일하는 학교 부서 (예: 정보운영팀). 학과와 다르다
export type Organization = {
  organizationId: number;
  name: string;
};

export type GetOrganizationsResponse = Organization[];

/**
 * GET /auth/organizations
 * 회원가입 때 고를 근무 부서. 로그인하기 전에 부른다
 */
export const getOrganizations = (): GetOrganizationsResponse => ORGANIZATIONS_MOCK;
