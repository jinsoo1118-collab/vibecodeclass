import { useState } from 'react';
import { Button } from '../../components/Button/Button';
import { Header } from '../../components/Header/Header';
import { OSBarBottomNavigation } from '../../components/OSBarBottomNavigation/OSBarBottomNavigation';
import { OSBarTopNavigation } from '../../components/OSBarTopNavigation/OSBarTopNavigation';
import { TextButton } from '../../components/TextButton/TextButton';
import { TextFieldPassword } from '../../components/TextFieldPassword/TextFieldPassword';
import { TextFieldText } from '../../components/TextFieldText/TextFieldText';
import { TextSetTitle } from '../../components/TextSetTitle/TextSetTitle';

export interface LoginProps {
  /**
   * 헤더 뒤로가기 버튼을 눌렀을 때. **넘기면 아이콘이 `<button>` 이 되고, 넘기지 않으면
   * 그냥 아이콘이다** — `Header` 의 `onSlotStartClick` 규율을 그대로 물려받는다.
   * 이 화면 자체는 "이전 화면"이 무엇인지 모른다. 라우팅은 요청 범위 밖이라
   * 이 prop 을 통해 호출부가 정한다.
   */
  onBack?: () => void;
  /**
   * "아이디 · 비밀번호 찾기" 텍스트 버튼을 눌렀을 때. 대상 화면(계정 복구)이 아직
   * 없어 넘기지 않으면 클릭이 아무 일도 하지 않는다 (요청자 지시).
   */
  onFindAccountClick?: () => void;
  /**
   * "회원가입" 버튼을 눌렀을 때. 대상 화면(`page/Login/SignIn`)이 아직 없어 넘기지
   * 않으면 클릭이 아무 일도 하지 않는다 (요청자 지시).
   */
  onSignUpClick?: () => void;
  /**
   * "로그인" 버튼을 눌렀을 때 아이디·비밀번호를 그대로 전달한다.
   *
   * 반환값(또는 resolve 값)이 문자열이면 **로그인 실패**로 보고 그 문자열을 비밀번호
   * 필드 하단 도움말 영역에 오류로 표시한다(PRD "로그인 실패 시 도움말 메세지 영역에
   * 오류 안내 표시"). `undefined` 를 반환하면 성공으로 보고 이 컴포넌트는 아무 것도
   * 하지 않는다 — 성공 후 이동은 이 화면의 책임이 아니다(라우팅은 범위 밖).
   *
   * 실제 인증 요청을 어디로 보낼지는 이번 요청 범위에 없어 넣지 않았다(원칙 1).
   * 넘기지 않으면 로그인 버튼은 활성화 규칙만 따르고 클릭은 아무 일도 하지 않는다.
   *
   * ⚠ 이 `id` 파라미터는 이제 이메일 주소를 담는다 — Supabase 표준 이메일/비밀번호
   * 인증 연동을 위해 사용자가 명시적으로 확정한 값이며, Figma 근거가 아니다. prop
   * 이름·시그니처는 변경 범위 최소화를 위해 그대로 유지했다.
   */
  onLogin?: (id: string, password: string) => string | void | Promise<string | void>;
}

/**
 * Figma `page/Login` (node 27818:7071, 파일 19RZVHeL1L4UlsVvyfWDbe).
 * 값 대조표와 판단 근거는 `Login.design.md` 에 있다.
 *
 * ## 새로 만든 컴포넌트가 없다
 * Figma 트리의 인스턴스 7종이 `src/components` 의 컴포넌트와 1:1 로 맞는다.
 * 이 파일이 직접 그리는 것은 Figma 의 **레이아웃 프레임 4개**뿐이고
 * (`Contents` 27818:7074 · `Fields` 27818:7076 · `Bottom` 27818:7079 ·
 * `CTA` 27818:7150), 그 프레임들은 시각 값으로 패딩과 간격만 갖는다.
 *
 * ## 세로 배치는 전부 flex column 이다. 절대 좌표가 없다
 * Figma 의 y 좌표는 auto-layout 의 결과라서 옮기지 않았다. 대신 프레임마다
 * 선언된 패딩·간격을 그대로 토큰 유틸리티로 옮기면 같은 좌표가 나온다:
 *
 * | Figma 노드 | 선언된 값 | 이 파일 |
 * |---|---|---|
 * | `Contents` 27818:7074 | padding-top 40 · left/right 20 | `pt-40 px-20` |
 * | `Fields` 27818:7076 | padding-top 64 · gap 40 | `pt-64 gap-40` |
 * | `Text Button` 27818:7080 | padding-y 20 · 가운데 정렬 | `py-20 justify-center` |
 * | `CTA` 27818:7150 | padding 8·20·20 · gap 8 | `pt-8 px-20 pb-20 gap-8` |
 *
 * `Contents` 의 Figma 높이 580 은 제약이 아니라 874 − (62 + 56 + 142 + 34) 의
 * 나머지다. 그래서 높이 토큰이 아니라 `flex-1` 로 옮겼다 — 남는 공간을 이 단이
 * 먹는다는 뜻이 같고, 화면 높이가 874 가 아닐 때도 하단 두 버튼이 아래에 붙는다.
 *
 * ## 하단 두 버튼의 1:1 분할은 Figma 가 지정한 값이다
 * `get_design_context(27818:7150)` 가 두 Button 인스턴스에 flex-grow 1 ·
 * flex-shrink 0 · flex-basis 0 을 방출한다. 추정이 아니다. `Button` 은 Figma 의
 * hug 를 옮겨 `inline-flex` 라서, 늘리는 것은 이 호출부가 `flex-1` 로 지정한다.
 *
 * ## 폭·높이
 * 폭 402 는 `OSBarTopNavigation` · `Header` · `OSBarBottomNavigation` 세 컴포넌트가
 * 각각 `w-mobile-frame-width` 로 이미 고정한다. 이 루트도 같은 토큰을 써서 가운데
 * `Contents` · `Bottom` 이 같은 폭을 갖게 한다.
 * 높이 874 에 대응하는 토큰은 없고, 874 는 기기 화면 높이라 컴포넌트가 정할 값이
 * 아니다. `App.tsx` 가 이미 쓰는 `min-h-dvh` 로 옮겼다 — 뷰포트 상대 단위라
 * 치수 리터럴이 아니다.
 *
 * ## 이 화면이 하지 않는 것
 * 회원가입·아이디 비밀번호 찾기·요금제 선택 화면은 아직 없다. 그 화면들로의 이동과
 * 실제 로그인 요청은 이번 요청 범위 밖이라 `onBack` · `onFindAccountClick` ·
 * `onSignUpClick` · `onLogin` 4개의 선택적 콜백으로만 남겨 두었다 — 넘기지 않으면
 * 아무 일도 하지 않는다(요청자 지시).
 *
 * ## 실패 표시에 `isDisabled` 가 함께 붙는 이유
 * `TextFieldText`·`TextFieldPassword` 의 타입이 `isError` 를 `isDisabled: true` 와만
 * 짝지어 받는다. Figma 세트(13:2188)에 그 조합(13:2204)만 저작돼 있기 때문이다.
 * 두 컴포넌트에서 `isDisabled` 는 **색만** 바꾸고 `<input disabled>` 를 걸지 않으며,
 * `isError` 가 켜지면 그 색 변경마저 건너뛴다. 그래서 이 조합이 실제로 만드는 것은
 * `border/negative` 테두리 + 에러 보조 문구뿐이고, 입력은 계속 된다.
 * 컴포넌트의 타입을 이 화면 때문에 넓히지 않았다 (원칙 3).
 *
 * ## `<form>` 은 두지 않았다
 * 두 버튼은 `Button` 기본값인 `type="button"` 이고, 요청은 클릭 핸들러가 보낸다.
 * `<form>` 으로 감싸면 Enter 제출이 생기는데, 그것은 요청 범위 밖의 동작 추가다.
 */
export function Login({ onBack, onFindAccountClick, onSignUpClick, onLogin }: LoginProps) {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  // 요청이 날아가 있는 동안 true. 하단 두 버튼을 함께 잠근다.
  const [isSubmitting, setIsSubmitting] = useState(false);
  // onLogin 이 반환한 실패 문구. null 이 아니면 두 필드가 error 상태다.
  const [error, setError] = useState<string | null>(null);

  // 위 "실패 표시에 `isDisabled` 가 함께 붙는 이유" 참조.
  const ERROR_PROPS = { isDisabled: true, isError: true } as const;
  const fieldErrorProps = error !== null ? ERROR_PROPS : {};

  const isLoginDisabled = id === '' || password === '' || isSubmitting;

  async function handleLoginClick() {
    if (!onLogin) return;
    setError(null);
    setIsSubmitting(true);
    try {
      const result = await onLogin(id, password);
      if (typeof result === 'string') {
        setError(result);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="bg-bg-secondary flex min-h-dvh w-mobile-frame-width flex-col">
      {/* 27818:7072 */}
      <OSBarTopNavigation />

      {/* 27818:7073 — 이 화면은 타이틀이 없다. Figma 인스턴스가 hasTitle=false 다.
          `title` 은 Header 의 필수 prop 이라 값을 비워 넘긴다 — hasTitle=false 면
          렌더되지 않는 자리다. Header 의 타입을 이 화면 때문에 고치지 않았다 (원칙 3). */}
      <Header title="" hasTitle={false} onSlotStartClick={onBack} />

      {/* Contents 27818:7074 */}
      <div className="flex flex-1 flex-col items-start px-20 pt-40">
        {/* 27818:7075 — size=xl (세트 기본값). description 은 이 인스턴스에 없다.
            두 줄로 끊긴 것은 Figma 텍스트 노드의 내용이고 컴포넌트 속성이 아니라서
            줄바꿈을 여기서 넣는다. */}
        <TextSetTitle
          title={
            <>
              아이디와 비밀번호를
              <br />
              입력해 주세요
            </>
          }
        />

        {/* Fields 27818:7076 */}
        <div className="flex w-full flex-col gap-40 pt-64">
          {/* 27818:7077 — 이 인스턴스는 필수 표시 `*` 가 꺼져 있다. 라벨 content
              안에 텍스트 노드가 하나뿐이다(비밀번호와 다르다).
              라벨·placeholder·type·autoComplete 는 Figma 문구("아이디")가 아니라
              사용자가 명시적으로 확정한 이메일 필드 전환 지시를 따른다 — 근거는
              `Login.design.md` "아이디 → 이메일 필드 전환" 절 참조. */}
          <TextFieldText
            label="이메일"
            required={false}
            {...fieldErrorProps}
            input={{
              id: 'login-id',
              name: 'username',
              type: 'email',
              value: id,
              placeholder: '이메일을 입력해 주세요',
              autoComplete: 'email',
              onChange: (event) => setId(event.target.value),
            }}
            onClear={() => setId('')}
          />

          {/* 27818:7078 — 필수 표시 `*` 가 켜져 있다 (`required` 기본값 그대로).
              placeholder 를 넘기지 않는 이유: Figma 의 `● ● ● ● ● ●` 는 값이 채워진
              필드를 그린 샘플이지 안내 문구가 아니다. 실제 마스킹은 브라우저가 한다.
              눈 아이콘 표시/숨기기 토글은 `TextFieldPassword` 가 자체적으로 갖고 있다. */}
          <TextFieldPassword
            label="비밀번호"
            {...fieldErrorProps}
            supporting={error ?? undefined}
            input={{
              id: 'login-password',
              name: 'password',
              value: password,
              autoComplete: 'current-password',
              onChange: (event) => setPassword(event.target.value),
            }}
            onClear={() => setPassword('')}
          />
        </div>
      </div>

      {/* Bottom 27818:7079 */}
      <div className="flex w-full flex-col">
        {/* Text Button 27818:7080 */}
        <div className="flex w-full items-center justify-center py-20">
          {/* 27818:7081 — color 는 기본값 secondary 다 (Figma 변수 text/secondary). */}
          <TextButton onClick={onFindAccountClick}>아이디 · 비밀번호 찾기</TextButton>
        </div>

        {/* Bottom 27818:7149 → CTA 27818:7150 */}
        <div className="flex w-full gap-8 px-20 pt-8 pb-20">
          {/* 27818:7151 — hierarchy=secondary. */}
          <Button
            variant="filled-secondary"
            className="flex-1"
            isDisabled={isSubmitting}
            onClick={onSignUpClick}
          >
            회원가입
          </Button>
          {/* 27818:7152 — hierarchy=primary (Button 의 기본값이지만, 두 버튼이 나란히
              있어 서로의 대비가 읽는 사람에게 의미를 갖는 자리라 명시한다). */}
          <Button
            variant="filled-primary"
            className="flex-1"
            isDisabled={isLoginDisabled}
            onClick={handleLoginClick}
          >
            로그인
          </Button>
        </div>
      </div>

      {/* 27818:7084 */}
      <OSBarBottomNavigation />
    </div>
  );
}
