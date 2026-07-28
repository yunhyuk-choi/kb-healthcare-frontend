import { z } from 'zod';

// Password charset per the OAS pattern `^[A-Za-z0-9]+$`.
// NOTE: requirement text says "영문, 숫자로 구성" but the OAS pattern also allows
// digits-only; per "OAS를 우선한다" we follow the OAS pattern here.
export const PASSWORD_PATTERN = /^[A-Za-z0-9]+$/;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 24;

export const signInSchema = z.object({
  email: z
    .string()
    .min(1, '이메일을 입력해 주세요.')
    .email('이메일 형식이 올바르지 않습니다.'),
  password: z
    .string()
    .min(PASSWORD_MIN, `비밀번호는 ${PASSWORD_MIN}자 이상이어야 합니다.`)
    .max(PASSWORD_MAX, `비밀번호는 ${PASSWORD_MAX}자 이하여야 합니다.`)
    .regex(PASSWORD_PATTERN, '영문·숫자만 사용할 수 있습니다.'),
});

export type SignInInput = z.infer<typeof signInSchema>;
