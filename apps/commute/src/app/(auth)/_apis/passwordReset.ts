import { EXPIRED_TOKEN_MOCK, USED_TOKENS_MOCK } from './mock/passwordReset';

export type ResetPasswordRequest = {
  // 메일 링크 주소(/password-reset?token=)에 들어 있는 재설정 토큰
  token: string;
  newPassword: string;
};

// - INVALID_LINK (400): 없는 토큰이거나 이미 쓴 토큰
// - EXPIRED_LINK (410): 링크가 만료됨
// 둘 다 관리자가 비밀번호를 다시 초기화해야 한다.
// 비밀번호 규칙 위반도 400(details에 newPassword)이지만, 화면에서 먼저 막으므로 따로 다루지 않는다
export type ResetPasswordErrorCode = 'INVALID_LINK' | 'EXPIRED_LINK';

// 바뀌면 200 (본문 details 없음)
export type ResetPasswordResult =
  { isSuccess: true } | { isSuccess: false; errorCode: ResetPasswordErrorCode };

/**
 * POST /api/v1/auth/password-reset
 * 메일로 받은 재설정 링크의 토큰으로 새 비밀번호를 정한다. 로그인하지 않고 부른다
 */
export const resetPassword = ({ token }: ResetPasswordRequest): ResetPasswordResult => {
  if (token === EXPIRED_TOKEN_MOCK) return { isSuccess: false, errorCode: 'EXPIRED_LINK' };
  if (!token || USED_TOKENS_MOCK.has(token)) return { isSuccess: false, errorCode: 'INVALID_LINK' };

  USED_TOKENS_MOCK.add(token);

  return { isSuccess: true };
};
