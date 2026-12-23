import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/shared/constants/routes';
import { resetPassword, type ResetPasswordErrorCode } from '../../_apis/passwordReset';
import { useAuthToast } from '../../_components/AuthToastProvider';
import passwordSchema from '../../_lib/passwordSchema';

const PASSWORD_MISMATCH_MESSAGE = '비밀번호가 서로 달라요.';
const PASSWORD_CHANGED_MESSAGE = '비밀번호를 바꿨어요. 새 비밀번호로 로그인해 주세요.';

const RESET_ERROR_MESSAGE: Record<ResetPasswordErrorCode, string> = {
  INVALID_LINK: '사용할 수 없는 링크입니다. 관리자에게 비밀번호 초기화를 다시 요청해 주세요.',
  EXPIRED_LINK: '링크가 만료되었습니다. 관리자에게 비밀번호 초기화를 다시 요청해 주세요.',
};

const usePasswordResetForm = (token: string) => {
  const router = useRouter();
  const showToast = useAuthToast();
  const [isNavigating, startNavigation] = useTransition();
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  // 확인 칸을 벗어나기 전에는 '서로 달라요'를 보이지 않는다 (회원가입과 같다)
  const [isConfirmChecked, setIsConfirmChecked] = useState(false);

  const passwordRuleError = passwordSchema.safeParse(password).error?.issues[0]?.message;
  const isPasswordConfirmed = passwordConfirm === password;

  const formErrors = {
    // 아직 아무것도 쓰지 않은 칸에는 오류를 보이지 않는다
    password: password ? passwordRuleError : undefined,
    passwordConfirm:
      isConfirmChecked && passwordConfirm && !isPasswordConfirmed
        ? PASSWORD_MISMATCH_MESSAGE
        : undefined,
  };

  const canSubmit = passwordRuleError === undefined && isPasswordConfirmed;

  const handleFormSubmit = () => {
    if (!canSubmit) return;

    const result = resetPassword({ token, newPassword: password });
    if (!result.isSuccess) {
      showToast(RESET_ERROR_MESSAGE[result.errorCode], 'error');
      return;
    }

    // 알림을 이동과 같은 전환에 묶어, 로그인 화면이 나타날 때 함께 뜨게 한다.
    // 이미 쓴 링크로 뒤로 가기 하지 않도록 replace로 옮긴다
    startNavigation(() => {
      showToast(PASSWORD_CHANGED_MESSAGE);
      router.replace(ROUTES.LOGIN);
    });
  };

  return {
    formValues: { password, passwordConfirm },
    formErrors,
    formHandlers: {
      updatePassword: setPassword,
      updatePasswordConfirm: setPasswordConfirm,
      checkPasswordConfirm: () => setIsConfirmChecked(true),
    },
    canSubmit,
    isSubmitting: isNavigating,
    handleFormSubmit,
  };
};

export default usePasswordResetForm;
