# Login — Figma 소스와 토큰 매핑

목적 3의 산출물 ①. Figma 소스 확정과 토큰 매핑 근거만 담는다.

> **상태: 구현 완료.** `Login.tsx` · `Login.stories.tsx` 가 내려가 있고
> `npm run typecheck` · `npm run build` 를 통과했다.

## Figma 소스

| 항목 | 값 |
|---|---|
| 요청 URL | <https://www.figma.com/design/19RZVHeL1L4UlsVvyfWDbe/%EA%B3%B5%EC%9C%A0%EC%9A%A9--LG%EC%9C%A0%ED%94%8C%EB%9F%AC%EC%8A%A4--%EC%8B%A4%EC%8A%B5%EC%9E%90%EB%A3%8C-%EA%B3%BC%EC%A0%95-%EB%AA%A8%EB%B0%94%EC%9D%BC-%EB%B2%84%EC%A0%84--%EB%B3%B5%EC%82%AC-?node-id=27821-7240> |
| fileKey | `19RZVHeL1L4UlsVvyfWDbe` |
| 요청 nodeId | `27821:7240` — 이 노드는 4개 화면(Login·SignIn·Consent·List)을 담은 `page` 섹션이다 |
| 구현 대상 프레임 | `27818:7071` — `page/Login` 402×874 (PRD Screen 1) |
| 추출 | `get_metadata`(27821:7240) · `get_screenshot`(27818:7071) · `get_design_context`(27818:7071) · `get_variable_defs`(27818:7071) (2026-08-27) |

`get_metadata` 로 확인한 결과 이 파일은 이전 세션이 작업했던 파일
(`7DxkWa12fiJWOrvPIDWUcp`)의 "복사본"이고 **노드 ID 가 그대로 보존돼 있다**
(`27818:7071` = page/Login, `27821:7158` = SignIn, `27683:3187` = Consent,
`27683:3204` = List). `get_design_context` 로 확인한 레이아웃·토큰·컴포넌트
매핑도 이전 세션의 기록과 문자 단위로 같다.

## 노드 구조 → 컴포넌트 매핑

**새로 만든 컴포넌트는 없다.** 인스턴스 7종이 `src/components` 와 1:1 로 맞는다.

```
FRAME 27818:7071  "page/Login"  402×874
├─ 27818:7072  OSBar/TopNavigation      402×62   → OSBarTopNavigation
├─ 27818:7073  Header                   402×56   → Header
├─ 27818:7074  Contents                 402×580  → (레이아웃 프레임)
│  ├─ 27818:7075  TextSetTitle          360×72   → TextSetTitle
│  └─ 27818:7076  Fields                362×305  → (레이아웃 프레임)
│     ├─ 27818:7077  TextField/Text     362×115  → TextFieldText
│     └─ 27818:7078  TextField/Password 362×86   → TextFieldPassword
├─ 27818:7079  Bottom                   402×142  → (레이아웃 프레임)
│  ├─ 27818:7080  Text Button           402×59   → (레이아웃 프레임)
│  │  └─ 27818:7081  TextButton         141×19   → TextButton
│  └─ 27818:7149 → 27818:7150  CTA      402×83   → (레이아웃 프레임)
│     ├─ 27818:7151  Button             177×55   → Button variant="filled-secondary"
│     └─ 27818:7152  Button             177×55   → Button variant="filled-primary"
└─ 27818:7084  OSBar/BottomNavigation   402×34   → OSBarBottomNavigation
```

이 파일이 직접 그리는 것은 **레이아웃 프레임 4개**뿐이고, 그 프레임들이 갖는 시각 값은
패딩과 간격뿐이다.

## 넘긴 props — 값의 출처

| 컴포넌트 | props | 출처 |
|---|---|---|
| `OSBarTopNavigation` | 없음 (기본값) | Figma 변수: `transparent=false, onFrameHigh=false` |
| `Header` | `title="" hasTitle={false} onSlotStartClick={onBack}` | `hasTitle=false` 는 `get_design_context(27818:7071)` 방출값(Figma). `onSlotStartClick` 자체는 Figma 근거가 없다 — 요청자가 클릭 핸들러를 props 로 열어두라고 지시(추정 아님, 요청 명시) |
| `TextSetTitle` | `title` (2줄) | Figma 텍스트 노드 `I27818:7075;27683:4420` (Figma) |
| `TextFieldText` | `label="이메일" required={false} input onClear` | `*` 없음 = `get_design_context` 방출값(Figma). 라벨·placeholder·`input.type`·`autoComplete` 는 Figma 문구("아이디")가 아니라 사용자가 명시적으로 확정한 값 — 아래 "아이디 → 이메일 필드 전환" 절 참조 |
| `TextFieldPassword` | `label="비밀번호" input onClear` | 라벨·`*` 있음 = `get_design_context` 방출값(Figma). `required` 는 컴포넌트 기본값(true) 그대로 |
| `TextButton` | `children` `onClick={onFindAccountClick}` | 문구는 Figma. 클릭 핸들러는 요청자 지시(props 로 열되 대상 화면 없음) |
| `Button` ×2 | `variant`, `className="flex-1"`, `isDisabled`, `onClick` | `hierarchy` · flex-grow 1 · basis 0 은 Figma. `isDisabled`·`onClick` 로직은 PRD 동작 규칙("아이디·비밀번호 모두 입력 시 활성화") + 요청자 지시(라우팅은 범위 밖) |

## 아이디 라벨의 `*` 가 꺼진 근거

| 노드 | 라벨 content 안의 텍스트 노드 | `*` |
|---|---|---|
| `27818:7077` 아이디 | `…13:2201;35:14372` 1개 | **없다** |
| `27818:7078` 비밀번호 | `…35:14372` + `…35:14373` 2개 | 있다 (`text/brand`) |

`TextFieldText`·`TextFieldPassword` 는 이미 `required?: boolean`(기본 `true`)을 열어 두고
있어 새로 고칠 필요가 없었다.

## 아이디 → 이메일 필드 전환 (Figma 아님, 사용자 명시 확정)

Figma `27818:7077` 인스턴스의 라벨·placeholder 문구는 "아이디"다. 그런데 실제 인증을
Supabase 이메일/비밀번호 표준 인증으로 연동하기로 하면서, PRD 상 임의 아이디 문자열
(영문/숫자 4~20자)로 설계돼 있던 이 필드를 **사용자가 명시적으로 이메일 입력 용도로
전환하기로 확정**했다. Figma 재조사로 얻은 값이 아니고, 그렇게 표시하지 않는다.

| 값 | Figma 값 | 실제 적용 값 | 출처 |
|---|---|---|---|
| `label` | "아이디" | "이메일" | 사용자 명시 확정 (Figma 아님) |
| `input.placeholder` | "아이디를 입력해 주세요" | "이메일을 입력해 주세요" | 사용자 명시 확정 (Figma 아님) |
| `input.type` | (없음 — 컴포넌트 기본값 `text`) | `"email"` | 사용자 명시 확정. `TextFieldText` 의 `input` prop 은 이미 `InputHTMLAttributes<HTMLInputElement>` 전체를 받아 `type` 을 지원한다(`TextFieldText.tsx` 241행 `type: input.type ?? 'text'`) — 컴포넌트 타입 확장 불필요 |
| `input.autoComplete` | `"username"` | `"email"` | 사용자 명시 확정. 시각 값이 아니라 HTML 표준 autocomplete 토큰 |

`required={false}` 는 그대로 유지했다 — Figma 관측(`*` 없음, 위 "아이디 라벨의 `*` 가
꺼진 근거" 절 참조)이고 이번 전환과 무관하다.

`onLogin` prop 의 이름·시그니처(`(id: string, password: string) => ...`)는 바꾸지
않았다(변경 범위 최소화, 원칙 3). 다만 `id` 파라미터가 이제 이메일 주소를 담는다는
점을 `Login.tsx` 의 JSDoc에 명시했다.

## 사용 토큰

| 토큰 | 유틸리티 | 쓰는 곳 | 확인 |
|---|---|---|---|
| `--color-bg-secondary` | `bg-bg-secondary` | 페이지 배경 | `get_variable_defs` → `bg/secondary` |
| `--spacing-mobile-frame-width` | `w-mobile-frame-width` | 페이지 폭 402 | 기존 토큰(`spacing.tokens.css`) — Header·OSBar 컴포넌트가 이미 사용 |
| `--spacing-40` | `pt-40` · `gap-40` | `Contents` 상단 여백 · `Fields` 필드 간 간격 | 기존 토큰 주석이 이 화면을 직접 지목 |
| `--spacing-20` | `px-20` · `py-20` · `pb-20` | 페이지 좌우 마진 · TextButton 행 · CTA 하단 | `get_variable_defs` → `spacing/20` |
| `--spacing-64` | `pt-64` | 타이틀 ↔ 입력 영역 | 기존 토큰 주석이 이 화면을 직접 지목 |
| `--spacing-8` | `gap-8` · `pt-8` | 두 CTA 사이 · CTA 상단 | `get_variable_defs` → `spacing/8` |

**새로 추가한 토큰은 없다.** 필요한 토큰이 모두 이미 `src/tokens` 에 있었다.

### 토큰이 아닌 클래스

| 클래스 | 왜 토큰이 아닌가 |
|---|---|
| `min-h-dvh` | 뷰포트 상대 단위. 874 는 기기 화면 높이라 컴포넌트가 정할 값이 아니다. `App.tsx` 가 이미 쓰는 방식 |
| `flex-1` | `Contents` 의 Figma 높이 580 = 874 − (62+56+142+34) 의 나머지. 제약이 아니라 배분 결과. CTA 두 버튼의 `flex-1` 은 Figma 가 명시한 flex-grow 1 · basis 0 |
| `flex` `flex-col` `w-full` `items-*` `justify-*` | 레이아웃 동작. 시각 값이 아니다 |

## 세로 배치 — 절대 좌표가 없다

| Figma 노드 | 선언된 값 | 코드 |
|---|---|---|
| `Contents` 27818:7074 | padding-top 40 · left/right 20 | `pt-40 px-20` |
| `Fields` 27818:7076 | padding-top 64 · gap 40 | `pt-64 gap-40` |
| `Text Button` 27818:7080 | padding-y 20 · center | `py-20 justify-center` |
| `CTA` 27818:7150 | padding 8·20·20 · gap 8 | `pt-8 px-20 pb-20 gap-8` |

## 이번 요청 범위와 이전 세션 구현의 차이

이전 세션(다른 fileKey, 같은 노드 ID)의 `Login.tsx` 는 `react-router-dom` 으로
`/signin`·`/consent` 이동을, Supabase Auth(`signInWithPassword`)로 실제 로그인 요청을
보냈다. **이번 요청은 그 둘을 명시적으로 범위 밖으로 뺐다:**

> "지금은 회원가입/약관동의/요금제 화면은 만들지 않는다 — 로그인 화면(Screen 1)만
> 이번 요청 범위다. … 클릭 핸들러는 no-op이거나 props로 전달받는 형태로 남겨도 된다
> — 실제 라우팅 연결은 메인 세션이 별도로 처리한다."

그래서 이번 `Login.tsx` 는:

- `react-router-dom` 을 쓰지 않는다. `onBack` · `onFindAccountClick` · `onSignUpClick` ·
  `onLogin` 4개의 선택적 콜백 prop 으로 남겼다. 넘기지 않으면 클릭이 아무 일도 하지 않는다.
- `supabase` 클라이언트를 import 하지 않는다. 실제 인증 요청은 `onLogin` 콜백을 통해
  호출부(메인 세션)가 나중에 연결한다.
- 아이디를 이메일로 간주하는 검사(`isEmail`)를 넣지 않았다 — PRD 에 그런 요구가 없고,
  Supabase 특유의 email/phone 제약이 이번 구현에는 없다. 지어내지 않았다 (원칙 1).

## PRD 동작 규칙 반영

| PRD 규칙 | 구현 |
|---|---|
| 아이디·비밀번호 모두 입력 시 로그인 버튼 활성화 | `isLoginDisabled = id === '' \|\| password === '' \|\| isSubmitting` |
| 로그인 실패 시 도움말 메세지 영역에 오류 안내 표시 | `onLogin` 이 문자열을 반환하면 `error` state 에 저장하고 비밀번호 필드의 `supporting` 으로 렌더. 두 필드 모두 `isDisabled isError` 조합(Figma 세트에 실재하는 유일한 에러 조합)으로 전환 |
| 비밀번호 필드 눈 아이콘 탭 시 표시/숨기기 토글 | `TextFieldPassword` 자체 state(`isRevealed`)로 이미 구현돼 있어 재사용. 이 화면에서 추가 코드 없음 |

## 실제 입력 상태 4개 — Figma 세트에 이미 저작된 조합

`TextFieldSlot/Text`(13:2377) · `TextFieldSlot/Password`(13:2347) 각 4 variant 그대로다.

| 포커스 | 값 | Figma 조합 | 보이는 것 |
|---|---|---|---|
| ✗ | ✗ | `default` | placeholder |
| ✓ | ✗ | `focused` | 포커스 링 |
| ✓ | ✓ | `focused`+`isTyping` | 포커스 링 · 지우기 버튼 · 본문색 |
| ✗ | ✓ | `done` | 본문색 |

## `<form>` 을 두지 않았다

제출 대상(실제 로그인 API)이 정해져 있지 않다. 두 버튼은 `Button` 기본값인
`type="button"` 이고, Enter 로 제출되지 않는다.

## 범위 밖이라 고치지 않고 보고한 것

- **`Header` 의 `title` 이 필수 prop 이다.** `hasTitle={false}` 인데도 TS 가 값을
  요구해 `title=""` 를 넘긴다. `Header.tsx` 는 이 작업의 범위가 아니라 고치지 않았다
  (원칙 3).

## 필요하지만 없는 토큰

없다. 이 화면에 필요한 토큰은 모두 기존 `src/tokens` 에 이미 있었다.

## 불명확했던 값

없다. `get_design_context` · `get_variable_defs` 로 모든 시각 값의 출처를 확인했다.

## 남은 것

| 미검증 | 왜 |
|---|---|
| 브라우저에서의 실제 타이핑 · 포커스 링 · 눈 토글 동작 | Chrome 확장이 연결되지 않았고 headless 브라우저가 devDependencies 에 없다. 의존성을 임의로 추가하지 않았다. Storybook `Pages/Login` 스토리로 눈으로 확인할 수 있다 |
| 실제 로그인 요청·라우팅 연결 | 이번 요청 범위 밖(요청자 지시). `onBack`·`onFindAccountClick`·`onSignUpClick`·`onLogin` 4개 콜백으로 열려 있다 |
