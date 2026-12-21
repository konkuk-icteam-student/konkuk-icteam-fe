import { useState } from 'react';
import {
  confirmEmailVerification,
  sendEmailVerification,
  type ConfirmEmailVerificationErrorCode,
} from '../../_apis/emailVerifications';
import { verificationCodeSchema } from '../_lib/signupSchema';
import useVerificationTimer from './useVerificationTimer';

const SEND_FAILED_MESSAGE = '인증번호 메일을 보내지 못했어요. 잠시 후 다시 받아 주세요.';

const VERIFICATION_CODE_ERROR_MESSAGE: Record<ConfirmEmailVerificationErrorCode, string> = {
  INVALID_CODE: '인증번호가 맞지 않아요.',
  CODE_NOT_FOUND: '인증번호를 다시 받아 주세요.',
  EXPIRED_CODE: '인증번호가 만료됐어요. 다시 받아 주세요.',
  TOO_MANY_ATTEMPTS: '인증번호를 여러 번 틀렸어요. 다시 받아 주세요.',
};

const getCodeFormatError = (code: string) =>
  verificationCodeSchema.safeParse(code).error?.issues[0]?.message;

const useEmailVerification = () => {
  const timer = useVerificationTimer();
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  // 보내기 실패는 메일 칸에 띄운다. 이미 가입된 메일은 로그인 링크와 함께 따로 안내한다
  const [isAlreadyRegistered, setIsAlreadyRegistered] = useState(false);
  const [sendError, setSendError] = useState<string>();
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string>();

  const reset = () => {
    timer.stop();
    setSentEmail(null);
    setIsVerified(false);
    setIsAlreadyRegistered(false);
    setSendError(undefined);
    setCode('');
    setCodeError(undefined);
  };

  // 칠 때마다 형식 오류를 띄우지 않고, 고치기 시작하면 이전 오류만 지운다. 형식은 확인할 때 본다
  const updateCode = (nextCode: string) => {
    setCode(nextCode);
    setCodeError(undefined);
  };

  // email은 검사를 마친 학교 메일 (소문자). 보냈으면 true
  const send = (email: string) => {
    const result = sendEmailVerification({ email });
    reset();
    if (!result.isSuccess) {
      if (result.errorCode === 'ALREADY_REGISTERED') setIsAlreadyRegistered(true);
      else setSendError(SEND_FAILED_MESSAGE);
      return false;
    }

    setSentEmail(email);
    timer.start(result.expiresAt);
    return true;
  };

  const confirm = () => {
    if (!sentEmail || timer.isExpired) return;

    const formatError = getCodeFormatError(code);
    if (formatError) {
      setCodeError(formatError);
      return;
    }

    const result = confirmEmailVerification({ email: sentEmail, code });
    if (result.isSuccess) {
      timer.stop();
      setIsVerified(true);
      return;
    }

    setCodeError(VERIFICATION_CODE_ERROR_MESSAGE[result.errorCode]);
  };

  return {
    code,
    codeError: timer.isExpired ? VERIFICATION_CODE_ERROR_MESSAGE.EXPIRED_CODE : codeError,
    isSent: sentEmail !== null,
    isVerified,
    isAlreadyRegistered,
    sendError,
    isExpired: timer.isExpired,
    remainingTimeLabel: timer.remainingTimeLabel,
    updateCode,
    send,
    confirm,
    reset,
  };
};

export default useEmailVerification;
