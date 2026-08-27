# VerifyEmail — Figma 소스 없음, 토큰·컴포넌트 매핑

목적 3의 산출물 ①. 이 화면은 Figma 노드가 없다 — **실제 Supabase 이메일 인증(컨펌)
요구사항 때문에 신규로 만든 유틸리티 화면**이다.

> **상태: 구현 완료.** `VerifyEmail.tsx` · `VerifyEmail.stories.tsx` 가 내려가 있고
> `npm run typecheck` · `npm run build` 를 통과했다.

## 왜 Figma 소스가 없나

`page/Login`·`page/Login/SignIn`·`page/Consent`·`page/List` 4개 화면은 모두 Figma
`page/Login` 섹션(파일 `19RZVHeL1L4UlsVvyfWDbe`, node `27821:7240`)에 대응 프레임이
있다. 이메일 인증 대기 안내 화면은 그 파일 안에 대응 프레임이 없다 — PRD·Figma
어느 쪽에도 이 화면의 시각 사양이 없다. Supabase 프로젝트가 이메일 컨펌을
요구하도록 설정돼 있어(회원가입 직후 바로 로그인 불가) 실제 동작을 완성하려면
필요한 화면이라, 요청자가 명시적으로 "이메일 인증 유지, 가입 후 안내 화면 추가"를
지시했다. 이 값의 출처는 Figma 가 아니라 **요청자 지시**다 — `Header
.onSlotStartClick` 이 Figma 근거 없이 요청자 결정으로 열린 것과 같은 성격이다
(원칙 1: 추정이 아니라 명시된 결정을 따른 것).

Figma MCP 는 사용하지 않았다 — 대응 노드가 없는 상태에서 Figma 를 조회해도 얻을
값이 없다.

## 새로 만든 컴포넌트가 없다

`src/components` 의 기존 컴포넌트 5종만 조립한다. 새 컴포넌트를 만들 필요가
없었다 — 이메일 강조·안내 문구 박스 같은 새 컴포넌트도 만들지 않았다:

| 자리 | 컴포넌트 | 근거 |
|---|---|---|
| 상단 | `OSBarTopNavigation` | 기존 3개 페이지(Login·SignIn·Consent)와 동일, prop 없음(기본값) |
| 헤더 | `Header` | `title="" hasTitle={false} hasSlotStart={false}` — 아래 "헤더" 절 참조 |
| 본문 타이틀+설명 | `TextSetTitle` | `title`+`description` 두 슬롯만으로 해결. 이메일 강조용 별도 컴포넌트를 새로 만들지 않았다 — `description` 이 이미 `ReactNode` 를 받는다(`TextSetTitle.tsx`) |
| CTA | `Button` | `variant="filled-primary"`(요청 명시: "Primary") |
| 하단 | `OSBarBottomNavigation` | 기존 3개 페이지와 동일, prop 없음(기본값) |

이 파일이 직접 그리는 것은 **레이아웃 프레임 2개**(`Contents`·`Bottom`)뿐이고, 그
프레임들은 시각 값으로 패딩만 갖는다.

## 레이아웃 — 기존 3개 페이지의 관례를 재사용했다 (새 판단 없음)

| 판단 | 재사용 근거 |
|---|---|
| 세로 배치는 전부 flex column, 절대 좌표 없음 | `Login.tsx`·`SignIn.tsx`·`Consent.tsx` 동일 |
| 폭 402 → `w-mobile-frame-width` | `OSBarTopNavigation`·`Header`·`OSBarBottomNavigation` 이 이미 고정 |
| 높이 → `min-h-dvh` | `App.tsx`가 이미 쓰는 방식, 기기 화면 높이는 컴포넌트가 정할 값이 아니다 |
| `Contents` → `flex-1 flex-col items-start px-20 pt-40` | `Login.tsx`·`SignIn.tsx`·`Consent.tsx` 의 `Contents` 프레임과 완전히 동일한 패딩 |
| CTA 영역 → `flex w-full flex-col` 안에 `px-20 pt-8 pb-20`, 버튼 `flex-1` | `SignIn.tsx`·`Consent.tsx` 의 "버튼 1개" CTA 레이아웃(Login 의 2버튼 레이아웃이 아니다 — 이 화면도 버튼이 1개다)과 동일 |
| `<form>` 을 두지 않음 | 이 화면에 입력 필드가 없다. 클릭은 `onClick` 이 직접 보낸다 |

이 화면만을 위한 새로운 레이아웃 판단은 하나도 없다 — 전부 기존 3개 페이지가
이미 확정해 둔 패턴을 그대로 복사했다.

## 헤더에 뒤로가기를 넣지 않았다

요청 범위의 props 는 `email`·`onBackToLogin` 둘뿐이고 헤더 뒤로가기 콜백은
명시되지 않았다. `Header` 의 `hasSlotStart` 기본값(`true`)을 그대로 두면
`onSlotStartClick` 이 없는 상태라 클릭해도 아무 일도 하지 않는 뒤로가기 아이콘이
남는다 — 이 화면은 이메일 인증을 기다리는 동안 보여주는 막다른 안내 화면이고
탈출구는 이미 CTA 버튼(`onBackToLogin`) 하나뿐이라, 장식으로만 남는 비활성
아이콘을 추가로 보여줄 이유가 없다. 그래서 `hasSlotStart={false}` 로 껐다 —
요청받지 않은 `onBack` prop 을 만들지 않기 위한 판단이다(원칙 2, 요청 props 목록
밖 확장 금지).

`hasTitle={false}` 는 `Login.tsx`·`SignIn.tsx`·`Consent.tsx` 세 화면이 이미 따르는
관례(화면 타이틀은 헤더가 아니라 본문 `TextSetTitle` 이 담당)를 그대로 따른 것이다.

## 본문 문구 — 요청 문구를 그대로 옮겼다

| 슬롯 | 문구 | 출처 |
|---|---|---|
| `TextSetTitle.title` | "가입 신청이 접수되었습니다" | 요청 문구("가입 신청이 접수되었습니다"류) 그대로 |
| `TextSetTitle.description` | "{email}로 인증 메일을 보냈습니다. 메일함에서 링크를 눌러 인증을 완료해 주세요." | 요청 문구 그대로. `{email}` 은 prop 값을 가공 없이 문자열 그대로 삽입 |

이메일 주소를 굵게 표시하거나 별도 박스로 감싸는 등의 강조는 요청에 없어 넣지
않았다(원칙 2 — "나중에 필요할 것 같아서"는 근거가 아니다) — `TextSetTitle` 의
`description` 색(`text-text-secondary`)·타이포(`font-body-large`) 그대로 문장 안에
평문으로 들어간다.

## CTA — 버튼 1개, Primary

요청이 "CTA: '로그인 화면으로' 버튼(Primary)"으로 명시했다. `Button` 의
`variant` 기본값이 `filled-primary` 이지만, `Login.tsx`·`Consent.tsx` 가 이미 CTA
자리에서 명시적으로 `variant` 를 적는 관례를 따라 `variant="filled-primary"` 를
그대로 적었다. `isDisabled` 로직은 넣지 않았다 — 이 화면에 입력 검증 대상 필드가
없고, 요청도 활성화 조건을 명시하지 않았다(원칙 1 — 없는 조건을 지어내지 않는다).

## `onBackToLogin` 콜백 규율

`Login.tsx`·`SignIn.tsx`·`Consent.tsx` 의 콜백 규율(넘기지 않으면 no-op, 라우팅은
호출부 책임)을 그대로 따른다. 요청 사양이 `() => void`(반환값 없음)로 명시했으므로
`Login.onLogin`·`SignIn.onSignUp` 처럼 실패 문구를 반환받아 표시하는 계약은 만들지
않았다 — 이 화면에는 실패라는 개념이 없다(요청 범위가 명시한 유일한 동작은
"클릭 시 콜백 호출"이다).

## 사용 토큰

| 토큰 | 유틸리티 | 쓰는 곳 | 출처 |
|---|---|---|---|
| `--color-bg-secondary` | `bg-bg-secondary` | 페이지 배경 | 기존 토큰, `Login.tsx`·`SignIn.tsx`·`Consent.tsx` 와 동일 |
| `--spacing-mobile-frame-width` | `w-mobile-frame-width` | 페이지 폭 | 기존 토큰, `Header`·`OSBar*` 가 이미 고정 |
| `--spacing-40` | `pt-40` | `Contents` 상단 여백 | 기존 토큰, 세 페이지와 동일 |
| `--spacing-20` | `px-20` | 페이지 좌우 마진 | 기존 토큰, 세 페이지와 동일 |
| `--spacing-8` | `pt-8` | CTA 상단 여백 | 기존 토큰, `SignIn.tsx`·`Consent.tsx` 의 CTA 프레임과 동일 |

**새로 추가한 토큰은 없다.** 필요한 토큰이 모두 이미 `src/tokens` 에 있었다 —
전부 `TextSetTitle`·`Button`·`Header`·`OSBar*` 내부 또는 기존 3개 페이지가 이미
쓰고 있는 값의 재사용이다.

### 토큰이 아닌 클래스

| 클래스 | 왜 토큰이 아닌가 |
|---|---|
| `min-h-dvh` | 뷰포트 상대 단위. 기기 화면 높이는 컴포넌트가 정할 값이 아니다 |
| `flex-1` | `Contents` 가 남는 세로 공간을 먹어 CTA 를 하단에 붙인다. 제약이 아니라 배분 결과 |
| `flex` `flex-col` `w-full` `items-start` | 레이아웃 동작, 시각 값이 아니다 |

## 요청 대비 추가한 것

없다. 요청이 명시한 상단/헤더/본문/CTA 4개 영역과 `email`·`onBackToLogin` 2개
prop 만 구현했다. `WithBackToLoginCallback` 스토리는 콜백이 실제로 호출됨을
확인하기 위한 것으로, 요청의 "필요하다면 콜백이 넘어오는지 확인할 스토리를 함께
만든다"는 기존 3개 페이지의 스토리 관례(`LoginWithFailure`·`WithAgreeCallback`
등)를 따른 것이다.

## 필요하지만 없는 토큰

없다.

## 불명확했던 값

없다 — 요청이 타이틀·설명 문구, CTA 라벨·variant, props 시그니처를 모두 명시했다.

## 남은 것

| 미검증 | 왜 |
|---|---|
| 실제 Supabase 이메일 인증 플로우·라우팅 연결 | 이번 요청 범위 밖(요청자 지시) — `onBackToLogin` 콜백으로 열려 있다. `email` prop 을 어디서 채워 넘길지(예: SignIn 성공 시 입력했던 이메일)도 호출부 책임이다 |
