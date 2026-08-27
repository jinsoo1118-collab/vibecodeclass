# SignIn — Figma 소스와 토큰 매핑

목적 3의 산출물 ①. Figma 소스 확정과 토큰 매핑 근거만 담는다.

> **상태: 구현 완료.** `SignIn.tsx` · `SignIn.stories.tsx` 가 내려가 있고
> `npm run typecheck` · `npm run build` 를 통과했다.

## Figma 소스

| 항목 | 값 |
|---|---|
| 요청 URL | <https://www.figma.com/design/19RZVHeL1L4UlsVvyfWDbe/%EA%B3%B5%EC%9C%A0%EC%9A%A9--LG%EC%9C%A0%ED%94%8C%EB%9F%AC%EC%8A%A4--%EC%8B%A4%EC%8A%B5%EC%9E%90%EB%A3%8C-%EA%B3%BC%EC%A0%95-%EB%AA%A8%EB%B0%94%EC%9D%BC-%EB%B2%84%EC%A0%84--%EB%B3%B5%EC%82%AC-?node-id=27821-7240> |
| fileKey | `19RZVHeL1L4UlsVvyfWDbe` |
| 요청 nodeId | `27821:7240` — 4개 화면(Login·SignIn·Consent·List)을 담은 `page` 섹션 |
| 탐색 방법 | `get_metadata`(27821:7240) 로 하위 트리 전체를 펼쳐 이름이 `page/Login/SignIn` 인 프레임을 찾았다. 추측하지 않았다 |
| **구현 대상 프레임** | **`27821:7158` — `page/Login/SignIn` 402×874 (PRD Screen 2)** |
| 추출 | `get_metadata`(27821:7240) · `get_screenshot`(27821:7158) · `get_design_context`(27821:7158) · `get_variable_defs`(27821:7158) (2026-08-27) |

`Login.design.md` 가 이전 세션에서 기록한 대로, 이 파일은 노드 ID가 보존된 복사본이라
`27821:7158` 이 그대로 SignIn 이다. 이번 세션에서도 `get_metadata` 로 실측 확인했다.

## 노드 구조 → 컴포넌트 매핑

**새로 만든 컴포넌트는 없다.** 인스턴스 6종이 `src/components` 와 1:1 로 맞는다 —
`page/Login` 의 7종에서 "아이디·비밀번호 찾기" `TextButton` 과 두 번째 `Button`(로그인)이
빠진 구성이다.

```
FRAME 27821:7158  "page/Login/SignIn"  402×874
├─ 27821:7159  OSBar/TopNavigation      402×62   → OSBarTopNavigation
├─ 27821:7160  Header                   402×56   → Header
├─ 27821:7161  Contents                 402×639  → (레이아웃 프레임)
│  ├─ 27821:7162  TextSetTitle          360×36   → TextSetTitle
│  └─ 27821:7163  Fields                362×276  → (레이아웃 프레임)
│     ├─ 27821:7164  TextField/Text     362×86   → TextFieldText
│     └─ 27821:7165  TextField/Password 362×86   → TextFieldPassword
├─ 27821:7166  Bottom                   402×83   → (레이아웃 프레임)
│  └─ 27821:7169 → 27821:7170  CTA      402×83   → (레이아웃 프레임)
│     └─ 27821:7171  Button             362×55   → Button variant="filled-secondary"
└─ 27821:7173  OSBar/BottomNavigation   402×34   → OSBarBottomNavigation
```

이 파일이 직접 그리는 것은 **레이아웃 프레임 4개**뿐이고, 그 프레임들이 갖는 시각 값은
패딩뿐이다(`Fields` 만 패딩+gap).

## 넘긴 props — 값의 출처

| 컴포넌트 | props | 출처 |
|---|---|---|
| `OSBarTopNavigation` | 없음 (기본값) | Figma 변수 기본값과 일치 (Figma) |
| `Header` | `title="" hasTitle={false} onSlotStartClick={onBack}` | `hasTitle=false` 는 `get_design_context(27821:7158)` 방출값(Figma). `onSlotStartClick` 자체는 Figma 근거 없음 — 요청자가 "뒤로가기 → 로그인 화면 복귀"를 콜백으로 열라고 명시 |
| `TextSetTitle` | `title="회원가입"` | Figma 텍스트 노드 `I27821:7162;27683:4420` (Figma). size 는 세트 기본값 `xl` (component property 오버라이드 없음) |
| `TextFieldText` | `label="이메일" required={false} input onClear` | `*` 없음 = `get_design_context` 방출값(Figma). 라벨·placeholder·`input.type`·`autoComplete` 는 Figma 문구("아이디")가 아니라 사용자가 명시적으로 확정한 값 — 아래 "아이디 → 이메일 필드 전환" 절 참조 |
| `TextFieldPassword` | `label="비밀번호" input onClear` | 라벨·`*` 있음 = `get_design_context` 방출값(Figma). `required` 는 컴포넌트 기본값(true) |
| `Button` | `variant="filled-secondary"` `className="flex-1"` `isDisabled` `onClick` | `hierarchy` · 배경 변수 `button/secondary-fill` · flex-grow 1 · basis 0 은 Figma. `isDisabled` 로직은 PRD 동작 규칙 + 요청자 지시(라우팅 범위 밖) |

## CTA 색 — Figma 변수 대조

| Figma 변수 (`get_variable_defs`) | 값 | 매핑 |
|---|---|---|
| `button/secondary-fill` | 어두운 회색 계열(검정) | `--color-button-secondary-fill` (`colors.tokens.css` 254행대 — `var(--bw-light-black)`) |
| `button/secondary-text` | 흰색 | `--color-button-secondary-text` |

`colors.tokens.css` 의 `--color-button-primary-fill` 은 브랜드 핑크 계열 값이라 이 화면의
검정과 다르다. PRD 문구 "Primary, 검정"은 시각 묘사이고, Figma 인스턴스가 실제로 참조하는
변수는 `secondary` 쪽이다 — `page/Login` 의 회원가입 버튼이 이미 같은 판단을 내렸다
(`Login.design.md` 참조). 그래서 `variant="filled-secondary"` 를 그대로 재사용했다.

## 아이디 라벨의 `*` 가 꺼진 근거

| 노드 | 라벨 content 안의 텍스트 노드 | `*` |
|---|---|---|
| `27821:7164` 아이디 | `…13:2201;35:14372` 1개 | **없다** |
| `27821:7165` 비밀번호 | `…35:14372` + `…35:14373` 2개 | 있다 (`text/brand`) |

`page/Login` 의 같은 관측(`Login.design.md`)과 동일하다.

## 아이디 → 이메일 필드 전환 (Figma 아님, 사용자 명시 확정)

Figma `27821:7164` 인스턴스의 라벨·placeholder 문구는 "아이디"다. 그런데 실제 인증을
Supabase 이메일/비밀번호 표준 인증으로 연동하기로 하면서, PRD 상 임의 아이디 문자열
(영문/숫자 4~20자)로 설계돼 있던 이 필드를 **사용자가 명시적으로 이메일 입력 용도로
전환하기로 확정**했다 — `Login.tsx` 의 아이디 필드와 같은 전환이고 같은 근거다
(`Login.design.md` "아이디 → 이메일 필드 전환" 절 참조). Figma 재조사로 얻은 값이
아니고, 그렇게 표시하지 않는다.

| 값 | Figma 값 | 실제 적용 값 | 출처 |
|---|---|---|---|
| `label` | "아이디" | "이메일" | 사용자 명시 확정 (Figma 아님) |
| `input.placeholder` | "아이디를 입력해 주세요" | "이메일을 입력해 주세요" | 사용자 명시 확정 (Figma 아님) |
| `input.type` | (없음 — 컴포넌트 기본값 `text`) | `"email"` | 사용자 명시 확정. `TextFieldText` 의 `input` prop 은 이미 `InputHTMLAttributes<HTMLInputElement>` 전체를 받아 `type` 을 지원해 컴포넌트 타입 확장이 필요 없었다(`Login.design.md` 참조) |
| `input.autoComplete` | `"username"` | `"email"` | 사용자 명시 확정. 시각 값이 아니라 HTML 표준 autocomplete 토큰 |

`required={false}` 는 그대로 유지했다 — Figma 관측(`*` 없음, 위 "아이디 라벨의 `*` 가
꺼진 근거" 절 참조)이고 이번 전환과 무관하다.

`onSignUp` prop 의 이름·시그니처(`(id: string, password: string) => ...`)는 바꾸지
않았다(변경 범위 최소화, 원칙 3). 다만 `id` 파라미터가 이제 이메일 주소를 담는다는
점을 `SignIn.tsx` 의 JSDoc에 명시했다.

## 사용 토큰

| 토큰 | 유틸리티 | 쓰는 곳 | 확인 |
|---|---|---|---|
| `--color-bg-secondary` | `bg-bg-secondary` | 페이지 배경 | `get_variable_defs` → `bg/secondary` |
| `--spacing-mobile-frame-width` | `w-mobile-frame-width` | 페이지 폭 402 | 기존 토큰 — Header·OSBar 컴포넌트가 이미 사용 |
| `--spacing-40` | `pt-40` | `Contents` 상단 여백 | `get_variable_defs` 는 이 값을 직접 방출하지 않지만(Figma raw px), 기존 토큰 주석이 이 화면과 같은 구조(`page/Login`)를 직접 지목하고 `get_design_context` 의 `pt-[40px]` 와 일치 |
| `--spacing-20` | `px-20` · `pt-8`(CTA 내부는 아래) · `pb-20` | 페이지 좌우 마진 · CTA 좌우/하단 | `get_variable_defs` → `spacing/20` |
| `--spacing-64` | `pt-64` | 타이틀 ↔ 입력 영역 | 기존 토큰 주석이 이 구조를 직접 지목, `get_design_context` 의 `pt-[64px]` 와 일치 |
| `--spacing-40` | `gap-40` | `Fields` 필드 간 간격 | `get_design_context` 의 `gap-[40px]` 과 일치, 기존 토큰 |
| `--spacing-8` | `pt-8` | `CTA` 상단 | `get_variable_defs` → `spacing/8` |

**새로 추가한 토큰은 없다.** 필요한 토큰이 모두 이미 `src/tokens` 에 있었다 —
`page/Login` 이 같은 구조(패딩·간격 값)를 이미 써서 확인해 둔 토큰들이다.

### 토큰이 아닌 클래스

| 클래스 | 왜 토큰이 아닌가 |
|---|---|
| `min-h-dvh` | 뷰포트 상대 단위. 874 는 기기 화면 높이라 컴포넌트가 정할 값이 아니다 |
| `flex-1` | `Contents` 의 Figma 높이 639 = 874 − (62+56+83+34) 의 나머지. CTA 버튼의 `flex-1` 은 Figma 가 명시한 flex-grow 1 · basis 0 |
| `flex` `flex-col` `w-full` `items-start` | 레이아웃 동작. 시각 값이 아니다 |

## 세로 배치 — 절대 좌표가 없다

| Figma 노드 | 선언된 값 | 코드 |
|---|---|---|
| `Contents` 27821:7161 | padding-top 40 · left/right 20 | `pt-40 px-20` |
| `Fields` 27821:7163 | padding-top 64 · gap 40 | `pt-64 gap-40` |
| `CTA` 27821:7170 | padding 8·20·20 | `pt-8 px-20 pb-20` |

## `page/Login` 과 다른 점 — 세 가지

1. **CTA 가 버튼 1개다.** `get_design_context`(27821:7170) 의 `CTA` 는 자식이 `Button`
   하나뿐이다. gap 은 없다(자식이 하나라 무의미). Button 자체에는 Login 의 두 버튼과
   같은 flex-grow 1 · flex-shrink 0 · flex-basis 0 이 방출돼 `flex-1` 로 옮겼다.
2. **하단 텍스트 버튼 단이 없다.** `Bottom` 27821:7166 은 `CTA` 하나만 감싼다 — Login 의
   "아이디 · 비밀번호 찾기" 행이 이 화면에는 없다.
3. **타이틀이 1줄, `description` 없음.** "회원가입" 한 줄뿐이라 `TextSetTitle` 에
   `description` 을 넘기지 않았다.

## 이번 요청 범위와 Login 콜백 패턴을 맞춘 것

요청자가 "로그인 화면 때와 같은 패턴으로" 열어두라고 명시했다. `onSignUp` 은
`Login.tsx` 의 `onLogin` 과 **문자 그대로 같은 계약**이다 — `(id, password) => string |
void | Promise<string | void>`.

### PRD 의 "해당 필드 하단에" 와 실제 구현의 절충

PRD 는 "유효성 검증 실패 시 해당 필드 하단에 에러 메시지 표시"라고 적어, 아이디 중복
오류는 아이디 필드 아래, 비밀번호 규칙 오류는 비밀번호 필드 아래로 나뉘어야 함을
시사한다. 그러나 이번 범위에는 실제 검증 API 가 없고, 요청자가 지시한 콜백 계약은
Login 과 동일한 **단일 문자열 반환**이다 — 어떤 검증이 실패했는지 구분해 돌려주는
구조화된 오류 타입이 아니다.

그래서 `Login.tsx` 와 같은 방식을 그대로 따랐다: 실패 시 두 필드를 모두
`isDisabled`+`isError` 로 전환하고(Figma 세트에 실재하는 유일한 에러 조합), 메시지는
비밀번호 필드(마지막 필드) 하단에 표시한다. 필드별 오류 구분은 실제 API 계약이 정해지고
콜백 반환 타입이 확장될 때(예: `{ id?: string; password?: string }`) 자연스럽게 넣을 수
있다 — 이번에 구조화된 오류 타입을 미리 만들지 않은 이유는 지어낸 API 계약을 코드에
고정하지 않기 위해서다(원칙 1·2). 요청자 지시("같은 패턴으로")와도 맞다.

## PRD 동작 규칙 반영

| PRD 규칙 | 구현 |
|---|---|
| 아이디·비밀번호 모두 입력 시 회원가입 버튼 활성화 | `isSignUpDisabled = id === '' \|\| password === '' \|\| isSubmitting` |
| 아이디 중복 검사 필요 | 이번 범위 밖(실제 API 없음). `onSignUp` 콜백이 문자열을 반환하면 실패로 처리하는 통로만 마련 |
| 비밀번호 보안 규칙 검증 | 위와 동일 |
| 유효성 검증 실패 시 해당 필드 하단에 에러 메시지 표시 | 위 "PRD 의 해당 필드 하단에 와 실제 구현의 절충" 참조 — Login 과 같은 방식으로 절충 |
| 비밀번호 필드 눈 아이콘 탭 시 표시/숨기기 토글 | `TextFieldPassword` 자체 state(`isRevealed`)로 이미 구현돼 있어 재사용 |

## `autoComplete` 를 Login 과 다르게 준 것

비밀번호 필드에 `autoComplete="new-password"` 를 썼다(Login 은 `"current-password"`).
이 화면은 계정을 새로 만드는 자리라 브라우저 표준 autocomplete 토큰 중 신규 비밀번호
생성 문맥에 맞는 값이 다르다 — Figma 근거가 필요한 시각 값이 아니라 HTML 표준 동작이다.

## `<form>` 은 두지 않았다

버튼은 `Button` 기본값인 `type="button"` 이고, 요청은 클릭 핸들러가 보낸다. `<form>` 으로
감싸면 Enter 제출이 생기는데, 그것은 요청 범위 밖의 동작 추가다.

## 범위 밖이라 고치지 않고 보고한 것

- **`Header` 의 `title` 이 필수 prop 이다.** `hasTitle={false}` 인데도 TS 가 값을
  요구해 `title=""` 를 넘긴다. `page/Login` 이 이미 같은 방식으로 보고한 것과 동일한
  사항이고, `Header.tsx` 는 이 작업의 범위가 아니라 고치지 않았다 (원칙 3).

## 필요하지만 없는 토큰

없다. 이 화면에 필요한 토큰은 모두 `page/Login` 이 이미 확인해 둔 기존
`src/tokens` 값과 같다.

## 불명확했던 값

없다. `get_metadata` 로 노드를 확정하고, `get_design_context` · `get_variable_defs` 로
모든 시각 값의 출처를 확인했다.

## 남은 것

| 미검증 | 왜 |
|---|---|
| 브라우저에서의 실제 타이핑 · 포커스 링 · 눈 토글 동작 | Chrome 확장이 연결되지 않았고 headless 브라우저가 devDependencies 에 없다. Storybook `Pages/SignIn` 스토리로 눈으로 확인할 수 있다 |
| 실제 회원가입 요청(중복 검사·비밀번호 규칙 검증)·라우팅 연결 | 이번 요청 범위 밖(요청자 지시). `onBack`·`onSignUp` 2개 콜백으로 열려 있다 |
| Consent·List 화면 | 이번 요청 범위 밖(PRD Screen 2 만 대상) |
