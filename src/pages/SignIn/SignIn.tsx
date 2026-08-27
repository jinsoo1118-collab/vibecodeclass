import { useState } from 'react';
import { Button } from '../../components/Button/Button';
import { Header } from '../../components/Header/Header';
import { OSBarBottomNavigation } from '../../components/OSBarBottomNavigation/OSBarBottomNavigation';
import { OSBarTopNavigation } from '../../components/OSBarTopNavigation/OSBarTopNavigation';
import { TextFieldPassword } from '../../components/TextFieldPassword/TextFieldPassword';
import { TextFieldText } from '../../components/TextFieldText/TextFieldText';
import { TextSetTitle } from '../../components/TextSetTitle/TextSetTitle';

export interface SignInProps {
  /**
   * 헤더 뒤로가기 버튼을 눌렀을 때 — 로그인 화면으로 복귀(요청자 지시).
   * **넘기면 아이콘이 `<button>` 이 되고, 넘기지 않으면 그냥 아이콘이다** —
   * `Header` 의 `onSlotStartClick` 규율을 그대로 물려받는다. 이 화면 자체는
   * "로그인 화면"이 어디인지 모른다. 라우팅은 요청 범위 밖이라 이 prop 을 통해
   * 호출부가 정한다.
   */
  onBack?: () => void;
  /**
   * "회원가입" 버튼을 눌렀을 때 아이디·비밀번호를 그대로 전달한다.
   *
   * 반환값(또는 resolve 값)이 문자열이면 **회원가입 실패**로 보고 그 문자열을
   * 비밀번호 필드 하단 도움말 영역에 오류로 표시한다. `undefined` 를 반환하면
   * 성공으로 보고 이 컴포넌트는 아무 것도 하지 않는다 — 성공 후 약관 동의 화면
   * 이동은 이 화면의 책임이 아니다(라우팅은 범위 밖).
   *
   * `Login.tsx` 의 `onLogin` 과 **문자 그대로 같은 계약**이다 — 요청자가
   * "로그인 화면 때와 같은 패턴으로" 열어두라고 지시했다. 아이디 중복 검사와
   * 비밀번호 보안 규칙 검증은 이번 범위에 없는 실제 API 호출이 하는 일이라
   * 이 컴포넌트에는 없다(원칙 1). PRD 는 "해당 필드 하단에" 오류를 표시하라고
   * 적었지만, 어떤 검증이 실패했는지(아이디 중복 vs 비밀번호 규칙)를 구분해
   * 돌려주는 API 계약이 아직 없어 필드별로 나눌 수 없다 — Login 과 같은 방식으로
   * 두 필드를 함께 오류 상태로 바꾸고 비밀번호 필드 하단에 문구를 표시한다.
   * 이 절충은 `SignIn.design.md` 에 적었다.
   *
   * ⚠ 이 `id` 파라미터는 이제 이메일 주소를 담는다 — Supabase 표준 이메일/비밀번호
   * 인증 연동을 위해 사용자가 명시적으로 확정한 값이며, Figma 근거가 아니다. prop
   * 이름·시그니처는 변경 범위 최소화를 위해 그대로 유지했다.
   */
  onSignUp?: (id: string, password: string) => string | void | Promise<string | void>;
}

/**
 * Figma `page/Login/SignIn` (node 27821:7158, 파일 19RZVHeL1L4UlsVvyfWDbe).
 * 값 대조표와 판단 근거는 `SignIn.design.md` 에 있다.
 *
 * ## 새로 만든 컴포넌트가 없다
 * Figma 트리의 인스턴스 6종이 `src/components` 의 컴포넌트와 1:1 로 맞는다 —
 * `Login.tsx` 가 쓴 7종에서 "아이디·비밀번호 찾기" `TextButton` 과 두 번째
 * `Button`(로그인) 이 빠진 구성이다. 이 파일이 직접 그리는 것은 Figma 의
 * **레이아웃 프레임 4개**뿐이고 (`Contents` 27821:7161 · `Fields` 27821:7163 ·
 * `Bottom` 27821:7166 · `CTA` 27821:7170), 그 프레임들은 시각 값으로 패딩만 갖는다.
 *
 * ## `Login.tsx` 와 같은 판단을 재사용한 것들
 * · 세로 배치는 전부 flex column — 절대 좌표 없음
 * · 폭 402 는 `OSBarTopNavigation`·`Header`·`OSBarBottomNavigation` 이 이미 고정
 * · 높이는 `min-h-dvh` (기기 화면 높이는 컴포넌트가 정할 값이 아니다)
 * · `Contents` 의 `flex-1` — Figma 높이 639 는 874 − (62+56+83+34) 의 나머지
 * · `<form>` 을 두지 않음 — 제출은 클릭 핸들러가 보낸다
 * · 실패 표시에 `isDisabled`+`isError` 조합이 함께 붙는 이유도 동일
 *   (`TextFieldText`·`TextFieldPassword` 가 Figma 세트에 저작된 조합만 받는다)
 *
 * ## Login 과 다른 세 가지
 * 1. **CTA 가 버튼 1개다.** `get_design_context`(27821:7170) 의 `CTA` 는 자식이
 *    `Button` 하나뿐이고, 그 Button 인스턴스 자체에 flex-grow 1 · flex-shrink 0 ·
 *    flex-basis 0 이 방출된다(Login 의 두 버튼과 같은 값). `flex-1` 로 그대로 옮겼다.
 * 2. **하단 텍스트 버튼 단이 없다.** `Bottom` 27821:7166 은 `CTA` 하나만 감싼다 —
 *    Login 의 "아이디 · 비밀번호 찾기" 행이 이 화면에는 없다.
 * 3. **타이틀이 1줄, `description` 없음.** `TextSetTitle` size=xl(기본값)에
 *    "회원가입" 한 줄만 있다 — Login 의 2줄 타이틀과 다른 텍스트 노드 내용일 뿐,
 *    prop 구성은 같다.
 *
 * ## CTA 색 — Figma 변수가 `button/secondary-fill`(검정)이다
 * PRD 문구 "Primary, 검정"은 시각 묘사이지 Figma 의 `hierarchy` 값이 아니다.
 * `get_design_context`(27821:7170) 가 이 버튼의 배경에 Figma 변수
 * `button/secondary-fill` 을 방출하고(값은 검정), `get_variable_defs` 도
 * `button/secondary-fill` · `button/secondary-text`(값은 흰색) 조합임을 확인해 준다.
 * `colors.tokens.css` 의 `--color-button-primary-fill` 은 브랜드 핑크 계열이라
 * 이 화면의 검정과 다른 색이다. 그래서 `variant="filled-secondary"` 를 썼다 —
 * Login 의 회원가입 버튼과 같은 판단이다.
 *
 * ## 회원가입 버튼 활성화 규칙
 * PRD "모든 필수 항목 입력 완료 시 회원가입 버튼 활성화"를 `Login.tsx` 의
 * `isLoginDisabled` 와 같은 방식으로 옮겼다: 아이디·비밀번호가 모두 비어있지
 * 않아야 한다. 아이디 라벨에는 `*` 가 없지만(Figma 인스턴스 27821:7164 가 그
 * 노드를 껐다), Login 의 아이디 필드도 같은 상태에서 여전히 로그인 활성화
 * 조건에 들어갔던 것과 같은 판단이다 — 라벨의 `*` 표시는 시각 요소이지
 * "필수 여부"의 유일한 근거가 아니다.
 *
 * ## 아이디 필드의 `*` 가 꺼진 근거
 * `get_design_context`(27821:7164) 의 라벨 content 안 텍스트 노드가
 * `I27821:7164;13:2201;35:14372` 1개뿐이다(비밀번호 27821:7165 는
 * `…35:14372` + `…35:14373` 2개). `Login.tsx` 의 아이디 필드와 같은 관측이다.
 *
 * ## `autoComplete` 값을 Login 과 다르게 준 이유
 * 비밀번호 필드에 `autoComplete="new-password"` 를 썼다(Login 은
 * `"current-password"`). 이 화면은 계정을 새로 만드는 자리라 브라우저 표준
 * autocomplete 토큰 중 신규 비밀번호 생성 문맥에 맞는 값이 다르다 — 시각 값이
 * 아니고 Figma 근거도 필요 없는 HTML 표준 동작이다.
 */
export function SignIn({ onBack, onSignUp }: SignInProps) {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  // 요청이 날아가 있는 동안 true. CTA 버튼을 잠근다.
  const [isSubmitting, setIsSubmitting] = useState(false);
  // onSignUp 이 반환한 실패 문구. null 이 아니면 두 필드가 error 상태다.
  const [error, setError] = useState<string | null>(null);

  // Login.tsx 의 "실패 표시에 isDisabled 가 함께 붙는 이유" 참조.
  const ERROR_PROPS = { isDisabled: true, isError: true } as const;
  const fieldErrorProps = error !== null ? ERROR_PROPS : {};

  const isSignUpDisabled = id === '' || password === '' || isSubmitting;

  async function handleSignUpClick() {
    if (!onSignUp) return;
    setError(null);
    setIsSubmitting(true);
    try {
      const result = await onSignUp(id, password);
      if (typeof result === 'string') {
        setError(result);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="bg-bg-secondary flex min-h-dvh w-mobile-frame-width flex-col">
      {/* 27821:7159 */}
      <OSBarTopNavigation />

      {/* 27821:7160 — 이 화면은 타이틀이 없다. Figma 인스턴스가 hasTitle=false 다.
          `title` 은 Header 의 필수 prop 이라 값을 비워 넘긴다(Login.tsx 와 같은 판단). */}
      <Header title="" hasTitle={false} onSlotStartClick={onBack} />

      {/* Contents 27821:7161 */}
      <div className="flex flex-1 flex-col items-start px-20 pt-40">
        {/* 27821:7162 — size=xl(세트 기본값). description 은 이 인스턴스에 없다. */}
        <TextSetTitle title="회원가입" />

        {/* Fields 27821:7163 */}
        <div className="flex w-full flex-col gap-40 pt-64">
          {/* 27821:7164 — 이 인스턴스는 필수 표시 `*` 가 꺼져 있다.
              라벨·placeholder·type·autoComplete 는 Figma 문구("아이디")가 아니라
              사용자가 명시적으로 확정한 이메일 필드 전환 지시를 따른다 — 근거는
              `SignIn.design.md` "아이디 → 이메일 필드 전환" 절 참조. */}
          <TextFieldText
            label="이메일"
            required={false}
            {...fieldErrorProps}
            input={{
              id: 'signin-id',
              name: 'username',
              type: 'email',
              value: id,
              placeholder: '이메일을 입력해 주세요',
              autoComplete: 'email',
              onChange: (event) => setId(event.target.value),
            }}
            onClear={() => setId('')}
          />

          {/* 27821:7165 — 필수 표시 `*` 가 켜져 있다(`required` 기본값 그대로).
              placeholder 를 넘기지 않는 이유: Figma 의 `● ● ● ● ● ●` 는 값이 채워진
              필드를 그린 샘플이지 안내 문구가 아니다. 눈 아이콘 표시/숨기기 토글은
              `TextFieldPassword` 가 자체적으로 갖고 있다. */}
          <TextFieldPassword
            label="비밀번호"
            {...fieldErrorProps}
            supporting={error ?? undefined}
            input={{
              id: 'signin-password',
              name: 'new-password',
              value: password,
              autoComplete: 'new-password',
              onChange: (event) => setPassword(event.target.value),
            }}
            onClear={() => setPassword('')}
          />
        </div>
      </div>

      {/* Bottom 27821:7166 → Bottom 27821:7169 → CTA 27821:7170 */}
      <div className="flex w-full flex-col">
        <div className="flex w-full items-start px-20 pt-8 pb-20">
          {/* 27821:7171 — hierarchy=secondary(검정). 위 "CTA 색" 주석 참조. */}
          <Button
            variant="filled-secondary"
            className="flex-1"
            isDisabled={isSignUpDisabled}
            onClick={handleSignUpClick}
          >
            회원가입
          </Button>
        </div>
      </div>

      {/* 27821:7173 */}
      <OSBarBottomNavigation />
    </div>
  );
}
