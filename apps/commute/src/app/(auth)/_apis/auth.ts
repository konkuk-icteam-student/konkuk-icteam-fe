import { MY_USER_ID } from '@/shared/apis/mock/student/me';
import { USER_ROLE, type UserRole } from '@/shared/constants/userRole';

/*
 * 인증 API는 실패를 상태 코드로 구분한다. 실패 본문의 details는 null이라 화면은 상태 코드만 본다
 * (400 입력값 오류는 화면에서 먼저 막으므로 따로 다루지 않는다)
 */

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  // 액세스 토큰 만료 시각
  expiresAt: Date;
  memberId: number;
  name: string;
  email: string;
  role: UserRole;
  organizationId: number;
  organizationName: string;
};

// - INVALID_CREDENTIALS (401): 메일이 없거나 비밀번호가 틀림. 어느 쪽인지 알려 주지 않는다
// - PENDING_APPROVAL (403): 메일·비밀번호는 맞지만 관리자가 아직 가입을 승인하지 않음
export type LoginErrorCode = 'INVALID_CREDENTIALS' | 'PENDING_APPROVAL';

export type LoginResult =
  { isSuccess: true; member: LoginResponse } | { isSuccess: false; errorCode: LoginErrorCode };

/**
 * POST /auth/login
 */
export const login: (request: LoginRequest) => LoginResult = () => ({
  isSuccess: true,
  // 서버가 없어 늘 근로학생 화면 목업의 본인(홍길동)으로 로그인한다
  member: {
    accessToken: 'access-token-mock',
    refreshToken: 'refresh-token-mock',
    tokenType: 'Bearer',
    expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    memberId: MY_USER_ID,
    name: '홍길동',
    email: 'gildong@konkuk.ac.kr',
    role: USER_ROLE.STUDENT,
    organizationId: 1,
    organizationName: '정보운영팀',
  },
});

export type SignupRequest = {
  email: string;
  password: string;
  name: string;
  // 근무 부서 목록에서 고른 부서
  organizationId: number;
};

// 가입되면 201. 관리자가 승인할 때까지 로그인할 수 없다
export type SignupResponse = {
  memberId: number;
  email: string;
  name: string;
};

// - EMAIL_NOT_VERIFIED (403): 이 메일로 인증을 마친 기록이 없음
// - ORGANIZATION_NOT_FOUND (404): 없는 근무 부서
// - ALREADY_REGISTERED (409): 인증한 뒤 같은 메일로 이미 가입됨 (가입 요청이 겹친 경우)
export type SignupErrorCode =
  'EMAIL_NOT_VERIFIED' | 'ORGANIZATION_NOT_FOUND' | 'ALREADY_REGISTERED';

export type SignupResult =
  { isSuccess: true; member: SignupResponse } | { isSuccess: false; errorCode: SignupErrorCode };

/**
 * POST /auth/signup
 * 근로장학생 계정을 만든다. 메일 인증을 마친 메일만 가입할 수 있다
 */
export const signup: (request: SignupRequest) => SignupResult = ({ email, name }) => ({
  isSuccess: true,
  member: { memberId: 12, email, name },
});
