import { createClient, type AuthError } from '@supabase/supabase-js'

/*
 * Supabase 클라이언트 — 앱 전체에서 이 인스턴스 하나만 쓴다.
 *
 * 인스턴스를 여러 개 만들면 인증 세션(localStorage)을 각자 붙잡고 갱신해서
 * onAuthStateChange 가 서로 다른 값을 흘린다. 그래서 모듈 최상단에서 한 번 만들고
 * 필요한 곳이 import 한다.
 *
 * 키는 .env.local 의 VITE_ 변수다 (git 에 올라가지 않는다 — .gitignore 의 `*.local`).
 * anon key 는 브라우저에 노출되는 공개 키이고, 실제 접근 제어는 테이블의 RLS 정책이 한다.
 *   VITE_SUPABASE_URL       프로젝트 URL (도메인까지만. /rest/v1 붙이지 않는다)
 *   VITE_SUPABASE_ANON_KEY  publishable(anon) 키
 *
 * 배포처(Vercel)에도 같은 두 변수를 넣어야 한다 — Vite 는 빌드 시점에 값을 박아넣으므로
 * 변수가 없으면 빌드된 번들에서 createClient 가 던진다.
 */
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
)

/**
 * Supabase Auth 에러(영문)를 화면 도움말 문구용 한글 메시지로 옮긴다.
 * `Login.tsx`/`SignIn.tsx` 의 `onLogin`/`onSignUp` 은 실패 시 문자열을 기대한다
 * (성공은 `undefined`) — 그 계약에 맞춰 여기서 값을 만든다.
 *
 * `error_code` 는 Supabase 가 안정적으로 유지하는 식별자라 문구(`message`) 대신
 * 이것으로 분기한다 — 문구는 버전에 따라 바뀔 수 있어 매칭 근거로 쓰지 않는다.
 */
export function toAuthErrorMessage(error: AuthError | null): string | undefined {
  if (!error) return undefined
  switch (error.code) {
    case 'invalid_credentials':
      return '이메일 또는 비밀번호가 올바르지 않습니다.'
    case 'email_not_confirmed':
      return '이메일 인증이 완료되지 않았습니다. 메일함을 확인해 주세요.'
    case 'user_already_exists':
      return '이미 가입된 이메일입니다.'
    case 'weak_password':
      return '비밀번호가 너무 약합니다. 다른 비밀번호를 입력해 주세요.'
    case 'email_address_invalid':
      return '올바른 이메일 주소를 입력해 주세요.'
    case 'over_email_send_rate_limit':
      return '요청이 많아 잠시 후 다시 시도해 주세요.'
    default:
      return error.message
  }
}
