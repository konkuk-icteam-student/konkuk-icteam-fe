export type SendEmailVerificationRequest = {
  email: string;
};

// 인증번호를 보내면 서버가 보내는 본문 (200). 인증번호는 보낸 때부터 5분 동안 유효하다
export type SendEmailVerificationResponse = {
  expiresAt: Date;
};

// - ALREADY_REGISTERED (409): 이미 가입된 메일
// - SEND_FAILED (500): 인증번호 메일을 보내지 못함. 잠시 뒤 다시 받는다
export type SendEmailVerificationErrorCode = 'ALREADY_REGISTERED' | 'SEND_FAILED';

export type SendEmailVerificationResult =
  | ({ isSuccess: true } & SendEmailVerificationResponse)
  | { isSuccess: false; errorCode: SendEmailVerificationErrorCode };

/**
 * POST /auth/email-verifications
 * 학교 메일로 인증번호를 보낸다. 이미 가입된 메일이면 보내지 않는다
 */
export const sendEmailVerification: (
  request: SendEmailVerificationRequest,
) => SendEmailVerificationResult = () => ({
  isSuccess: true,
  // 서버가 없어 늘 보낸 것으로 본다
  expiresAt: new Date(Date.now() + 5 * 60 * 1000),
});

export type ConfirmEmailVerificationRequest = {
  email: string;
  // 메일로 받은 인증번호 (숫자 6자리)
  code: string;
};

// - INVALID_CODE (400): 인증번호가 틀림
// - CODE_NOT_FOUND (404): 받은 인증번호가 없음 (보내지 않았거나 이미 쓴 번호)
// - EXPIRED_CODE (410): 받은 지 5분이 지남
// - TOO_MANY_ATTEMPTS (429): 5번 틀림
// INVALID_CODE 말고는 모두 인증번호를 다시 받아야 한다
export type ConfirmEmailVerificationErrorCode =
  'INVALID_CODE' | 'CODE_NOT_FOUND' | 'EXPIRED_CODE' | 'TOO_MANY_ATTEMPTS';

// 맞으면 200 (본문 details 없음). 서버가 인증을 기억하므로 가입할 때 따로 보낼 값이 없다
export type ConfirmEmailVerificationResult =
  { isSuccess: true } | { isSuccess: false; errorCode: ConfirmEmailVerificationErrorCode };

/**
 * POST /auth/email-verifications/confirm
 */
export const confirmEmailVerification: (
  request: ConfirmEmailVerificationRequest,
) => ConfirmEmailVerificationResult = () => ({
  // 서버가 없어 형식만 맞으면 어떤 번호든 맞은 것으로 본다
  isSuccess: true,
});
