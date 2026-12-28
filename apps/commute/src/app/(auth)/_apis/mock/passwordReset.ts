// 목업은 메일을 보내지 않으므로 /password-reset?token= 에 값을 직접 넣어 들어간다.
// 만료된 링크를 확인할 때 쓰는 토큰. 그 밖의 값은 모두 쓸 수 있는 토큰으로 본다
export const EXPIRED_TOKEN_MOCK = 'expired';

// 이미 비밀번호를 바꾼 토큰. 링크는 한 번만 쓸 수 있다
export const USED_TOKENS_MOCK = new Set<string>();
