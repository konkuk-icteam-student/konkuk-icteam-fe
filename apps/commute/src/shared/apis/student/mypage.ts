import { getMyPageMock } from '../mock/student/mypage';

// 마이페이지에 보여 주는 내 정보
export type MyPage = {
  userName: string;
  // 서버가 정한 역할 이름 (예: '학생')
  roleName: string;
  // 학교 이름까지 붙어서 온다 (예: '건국대학교 정보운영팀')
  organizationName: string;
  // 아직 채우지 않은 학과·학번은 null로 온다
  department: string | null;
  studentId: string | null;
};

/**
 * GET /api/v1/mypage
 * 로그인한 근로학생의 마이페이지 정보
 */
export const getMyPage = (): MyPage => getMyPageMock();

/**
 * DELETE /api/v1/mypage
 * 회원 탈퇴한다. 계정은 되돌릴 수 없고, 응답의 details는 null이다
 * 서버가 없고 로그인 상태도 저장하지 않아서 지금은 할 일이 없다
 */
export const withdraw = (): void => undefined;
