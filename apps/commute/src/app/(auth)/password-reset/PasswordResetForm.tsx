'use client';

import { Button } from '@konkuk-icteam-fe/design-system/ui';
import FormField from '../_components/FormField';
import PasswordInput from '../_components/PasswordInput';
import usePasswordResetForm from './_hooks/usePasswordResetForm';

type PasswordResetFormProps = {
  // 메일 링크에 들어 있는 재설정 토큰
  token: string;
};

export default function PasswordResetForm({ token }: PasswordResetFormProps) {
  const { formValues, formErrors, formHandlers, canSubmit, isSubmitting, handleFormSubmit } =
    usePasswordResetForm(token);

  return (
    <form
      noValidate
      className='flex flex-col gap-[2.4rem]'
      onSubmit={(event) => {
        event.preventDefault();
        handleFormSubmit();
      }}
    >
      <div className='flex flex-col gap-[1.6rem]'>
        <FormField label='새 비밀번호' htmlFor='new-password' error={formErrors.password}>
          <PasswordInput
            id='new-password'
            name='newPassword'
            value={formValues.password}
            onChange={(event) => formHandlers.updatePassword(event.target.value)}
            autoComplete='new-password'
            placeholder='영문과 숫자를 섞어 8자 이상'
            hasError={formErrors.password !== undefined}
            aria-invalid={formErrors.password !== undefined}
            aria-describedby='password-rule new-password-error'
          />
        </FormField>

        <FormField
          label='새 비밀번호 확인'
          htmlFor='new-password-confirm'
          error={formErrors.passwordConfirm}
        >
          <PasswordInput
            id='new-password-confirm'
            name='newPasswordConfirm'
            value={formValues.passwordConfirm}
            onChange={(event) => formHandlers.updatePasswordConfirm(event.target.value)}
            onBlur={formHandlers.checkPasswordConfirm}
            autoComplete='new-password'
            placeholder='비밀번호를 한 번 더 입력해 주세요'
            hasError={formErrors.passwordConfirm !== undefined}
            aria-invalid={formErrors.passwordConfirm !== undefined}
            aria-describedby='new-password-confirm-error'
          />
        </FormField>
      </div>

      <Button type='submit' color='blue' disabled={!canSubmit} isLoading={isSubmitting}>
        변경하기
      </Button>
    </form>
  );
}
