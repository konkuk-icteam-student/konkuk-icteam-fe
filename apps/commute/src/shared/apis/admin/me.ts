import ADMIN_ME_MOCK from '../mock/admin/me';

// 로그인한 관리자 본인
export type AdminMe = {
  userId: number;
  name: string;
  // 관리자도 회원가입 때 근무 부서를 고른다 (예: 정보운영팀). 이름은 로그인 응답과 맞춘다
  organizationId: number;
  organizationName: string;
};

/**
 * GET /admin/me
 * 로그인한 관리자 본인 정보
 */
export const getAdminMe = (): AdminMe => ADMIN_ME_MOCK;
