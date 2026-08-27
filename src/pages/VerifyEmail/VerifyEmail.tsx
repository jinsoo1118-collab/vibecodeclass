import { Button } from '../../components/Button/Button';
import { Header } from '../../components/Header/Header';
import { OSBarBottomNavigation } from '../../components/OSBarBottomNavigation/OSBarBottomNavigation';
import { OSBarTopNavigation } from '../../components/OSBarTopNavigation/OSBarTopNavigation';
import { TextSetTitle } from '../../components/TextSetTitle/TextSetTitle';

export interface VerifyEmailProps {
  /** 가입에 사용한 이메일 주소. 안내 문구에 그대로 표시한다(가공하지 않는다). */
  email: string;
  /**
   * "로그인 화면으로" 버튼을 눌렀을 때. 대상 화면(로그인)으로의 이동은 이 화면의
   * 책임이 아니다(라우팅은 범위 밖) — `Login.tsx`·`SignIn.tsx`·`Consent.tsx` 의
   * 콜백 규율과 같다. 넘기지 않으면 클릭이 아무 일도 하지 않는다.
   */
  onBackToLogin?: () => void;
}

/**
 * `page/VerifyEmail` — **Figma 소스 없음.** 실제 Supabase 이메일 인증(컨펌) 요구사항
 * 때문에 신규로 만든 유틸리티 화면이다. 값 대조표와 판단 근거는
 * `VerifyEmail.design.md` 에 있다.
 *
 * ## 새로 만든 컴포넌트가 없다
 * `src/components` 의 기존 컴포넌트만 조립한다. 이 파일이 직접 그리는 것은
 * **레이아웃 프레임 2개**뿐이고(`Contents`·`Bottom`), 그 프레임들은 시각 값으로
 * 패딩만 갖는다 — `Login.tsx`·`SignIn.tsx`·`Consent.tsx` 와 같은 구조다.
 *
 * ## 레이아웃은 기존 3개 페이지의 관례를 그대로 재사용한다
 * · 세로 배치는 전부 flex column — 절대 좌표 없음
 * · 폭 402 는 `OSBarTopNavigation`·`Header`·`OSBarBottomNavigation` 이 이미 고정
 * · 높이는 `min-h-dvh` (기기 화면 높이는 컴포넌트가 정할 값이 아니다)
 * · `Contents` 의 `flex-1` — 본문이 남는 세로 공간을 먹고 CTA 가 하단에 붙는다
 * · CTA 영역(`px-20 pt-8 pb-20`, 버튼 `flex-1`)은 `SignIn.tsx`·`Consent.tsx` 의
 *   "버튼 1개" CTA 레이아웃과 동일하다
 * · `<form>` 을 두지 않았다 — 제출 대상(폼 필드)이 이 화면에 없다
 *
 * ## 헤더에 뒤로가기를 넣지 않았다
 * 이 화면은 이메일 인증을 기다리는 동안 보여주는 막다른 안내 화면이다. 요청 범위에
 * `onBackToLogin` (CTA 버튼) 만 있고 헤더 뒤로가기 콜백은 명시되지 않았다. `Header`
 * 의 `hasSlotStart` 기본값(`true`)을 그대로 두면 아무 것도 하지 않는 뒤로가기
 * 아이콘이 남는데, 이 화면의 유일한 탈출구는 이미 CTA 버튼이라 장식뿐인 비활성
 * 아이콘을 추가로 보여줄 이유가 없다 — 그래서 `hasSlotStart={false}` 로 껐다.
 * `hasTitle={false}` 는 `Login.tsx`·`SignIn.tsx`·`Consent.tsx` 세 화면이 이미 따르는
 * 관례(타이틀은 헤더가 아니라 본문 `TextSetTitle` 이 담당)를 그대로 따른 것이다.
 *
 * ## 본문 — `TextSetTitle` 의 `title`+`description` 슬롯만으로 해결했다
 * 이메일 강조용 별도 컴포넌트를 새로 만들지 않았다 — `TextSetTitle` 이 이미
 * `description` 을 `ReactNode` 로 받는다(`TextSetTitle.tsx` 참조). 이메일 주소는
 * 요청대로 가공 없이 문자열 그대로 문장 안에 끼워 넣는다.
 */
export function VerifyEmail({ email, onBackToLogin }: VerifyEmailProps) {
  return (
    <div className="bg-bg-secondary flex min-h-dvh w-mobile-frame-width flex-col">
      <OSBarTopNavigation />

      {/* 뒤로가기 없음 — 위 "헤더에 뒤로가기를 넣지 않았다" 참조. */}
      <Header title="" hasTitle={false} hasSlotStart={false} />

      {/* Contents — Login·SignIn·Consent 와 같은 패딩(px-20 pt-40)·flex-1 관례. */}
      <div className="flex flex-1 flex-col items-start px-20 pt-40">
        <TextSetTitle
          title={
            <>
              가입 신청이
              <br />
              접수되었습니다
            </>
          }
          description={
            <>
              {email}로 인증 메일을 보냈습니다.
              <br />
              메일함에서 링크를 눌러 인증을 완료해 주세요.
            </>
          }
        />
      </div>

      {/* Bottom — SignIn·Consent 의 "버튼 1개" CTA 레이아웃과 동일. */}
      <div className="flex w-full flex-col">
        <div className="flex w-full items-start px-20 pt-8 pb-20">
          <Button variant="filled-primary" className="flex-1" onClick={onBackToLogin}>
            로그인 화면으로
          </Button>
        </div>
      </div>

      <OSBarBottomNavigation />
    </div>
  );
}
