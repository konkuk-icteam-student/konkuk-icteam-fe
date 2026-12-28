import { z } from 'zod';

const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

// 비밀번호를 새로 정하는 화면(회원가입·비밀번호 재설정)이 함께 쓰는 규칙. 서버도 같은 규칙(영문과 숫자를 섞어 8~64자)으로 검사한다
const passwordSchema = z
  .string()
  .regex(PASSWORD_PATTERN, '비밀번호는 영문과 숫자를 섞어 8자 이상으로 입력해 주세요.')
  .max(64, '비밀번호는 64자 이하로 입력해 주세요.');

export default passwordSchema;
