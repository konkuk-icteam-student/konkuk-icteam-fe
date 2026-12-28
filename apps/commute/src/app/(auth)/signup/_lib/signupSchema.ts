import { z } from 'zod';
import passwordSchema from '../../_lib/passwordSchema';
import schoolEmailSchema from '../../_lib/schoolEmailSchema';

export const verificationCodeSchema = z
  .string()
  .regex(/^\d{6}$/, '인증번호 숫자 6자리를 입력해 주세요.');

export const signupFieldsSchema = z.object({
  name: z.string().trim().min(1, '이름을 입력해 주세요.'),
  email: schoolEmailSchema,
  password: passwordSchema,
  organizationId: z.number({ error: '근무 부서를 골라 주세요.' }),
});

export type SignupFormValues = z.infer<typeof signupFieldsSchema>;
