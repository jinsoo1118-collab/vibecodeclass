# Consent — Figma 소스와 토큰 매핑

목적 3의 산출물 ①. Figma 소스 확정과 토큰 매핑 근거만 담는다.

> **상태: 구현 완료.** `Consent.tsx` · `Consent.stories.tsx` 가 내려가 있고
> `npm run typecheck` · `npm run build` 를 통과했다. 검증 결과는 이 문서 하단.

## Figma 소스

| 항목 | 값 |
|---|---|
| 요청 URL | <https://www.figma.com/design/19RZVHeL1L4UlsVvyfWDbe/%EA%B3%B5%EC%9C%A0%EC%9A%A9--LG%EC%9C%A0%ED%94%8C%EB%9F%AC%EC%8A%A4--%EC%8B%A4%EC%8A%B5%EC%9E%90%EB%A3%8C-%EA%B3%BC%EC%A0%95-%EB%AA%A8%EB%B0%94%EC%9D%BC-%EB%B2%84%EC%A0%84--%EB%B3%B5%EC%82%AC-?node-id=27821-7240> |
| fileKey | `19RZVHeL1L4UlsVvyfWDbe` |
| 요청 nodeId | `27821:7240` — 4개 화면(Login·SignIn·Consent·List)을 담은 `page` 섹션 |
| 탐색 방법 | `get_metadata`(27821:7240) 로 하위 트리 전체를 펼쳐 이름이 `page/Consent` 인 프레임을 찾았다. 추측하지 않았다 |
| **구현 대상 프레임** | **`27683:3187` — `page/Consent` 402×874 (PRD Screen 3)** |
| 추출 | `get_metadata`(27821:7240 · 27683:3193) · `get_design_context`(27683:3187 · `I27683:3193;27737:6056`) · `get_variable_defs`(27683:3187) (2026-08-27) |

`Login.design.md`·`SignIn.design.md` 가 기록한 대로 이 파일은 이전 세션이 작업했던 파일의
복사본이고 노드 ID 가 보존돼 있다 — `27683:3187` 이 `page/Consent` 다.

## 노드 구조 → 컴포넌트 매핑

**새로 만든 컴포넌트가 없다.** Figma 트리의 인스턴스가 전부 `src/components` 와 1:1 로
맞는다. `ListCheckbox` 는 **이번 세션 이전에 이미 이 화면(`page/Consent`)을 겨냥해
만들어져 있었다** — `ListCheckbox.design.md` 의 "나중에 늘어난 축 3개" 절이
`27683:3187`·`27683:3193`·`27683:3196`~`3199` 를 직접 근거로 든다.

```
FRAME 27683:3187  "page/Consent"  402×874
├─ 27683:3188  [OS Bar Top Navigation]   402×62   → OSBarTopNavigation
├─ 27683:3189  [Header]                  402×56   → Header
├─ 27683:3190  Contents                  402×639  → (레이아웃 프레임)
│  ├─ 27683:3191  [Text Set Title] xLarge  362×72  → TextSetTitle
│  └─ 27683:3192  Agreements              362×369  → (레이아웃 프레임, Items 와 접음)
│     ├─ 27683:3193  List/Checkbox (전체 동의)  362×72  → ListCheckbox hasIconEnd={false}
│     ├─ 27683:3194  Divider (중복, 옮기지 않음) 362×1  → (아래 "중복 구분선" 절)
│     └─ 27683:3195  Items                362×256  → (레이아웃 프레임, 시각 값 없음)
│        ├─ 27683:3196  [List] Checkbox   362×64   → ListCheckbox size="compact" hasDivider={false}
│        ├─ 27683:3197  [List] Checkbox   362×64   → ListCheckbox size="compact" hasDivider={false}
│        ├─ 27683:3198  [List] Checkbox   362×64   → ListCheckbox size="compact" hasDivider={false}
│        └─ 27683:3199  [List] Checkbox   362×64   → ListCheckbox size="compact" hasDivider={false}
├─ 27683:3200  Bottom                    402×83   → (레이아웃 프레임)
│  └─ 27683:3201  CTA                    402×83   → (레이아웃 프레임)
│     └─ 27683:3202  Button              362×55   → Button variant="filled-primary"
└─ 27683:3203  [OS Bar Bottom Navigation]  402×34  → OSBarBottomNavigation
```

이 파일이 직접 그리는 것은 **레이아웃 프레임 2개**뿐이고(`Contents` · `Agreements`+`Items`를
접은 것), 그 프레임이 갖는 시각 값은 패딩(`pt-40` 두 곳)뿐이다.

## 넘긴 props — 값의 출처

| 컴포넌트 | props | 출처 |
|---|---|---|
| `OSBarTopNavigation` | 없음 (기본값) | Figma 변수 기본값과 일치 (Figma) |
| `Header` | `title="" hasTitle={false} onSlotStartClick={onBack}` | `hasTitle=false` 는 `get_design_context(27683:3187)` 방출값(Figma) — 헤더 `content` 프레임이 비어 있다. `onSlotStartClick` 자체는 Figma 근거 없음 — 요청자가 "회원가입 화면으로 복귀"를 콜백으로 열라고 명시 |
| `TextSetTitle` | `title` (2줄) | Figma 텍스트 노드 `I27683:3191;35:16081` — "서비스 이용을 위해" / "약관에 동의해 주세요" (Figma). size 는 세트 기본값 `xl`(오버라이드 없음) |
| `ListCheckbox`(전체 동의) | `isChecked={isAllChecked} title="전체 동의" hasIconEnd={false}` | `isChecked` 는 파생 상태(PRD 규칙). `title` 은 Figma 값이 아니라 **사용자 확정값** — 아래 "전체동의 타이틀" 절. `hasIconEnd={false}` 는 `get_metadata`: `slot-end` 프레임 `hidden="true"`(Figma) |
| `ListCheckbox`×4(약관 항목) | `isChecked title="[필수]/[선택] …" size="compact" hasDivider={false} onIconEndClick` | 라벨 4개는 Figma 텍스트 노드 그대로(`I…;60:23757;35:16068`). `size`·`hasDivider` 는 `get_design_context` 방출값과 인스턴스 이름 `…/compact/false`(Figma). `onIconEndClick` 은 요청자 지시(아래 "셰브론 분리" 절) |
| `Button` | `variant="filled-primary" className="flex-1" isDisabled={isCtaDisabled} onClick` | `hierarchy=primary` · 배경 변수 `button/primary-fill`(#e10975) 는 Figma. `isDisabled` 로직은 PRD 동작 규칙("모든 [필수] 항목 체크 시에만 활성화") |

## CTA 색 — Figma 변수가 실제로 `button/primary-fill`(핑크)이다

Login·SignIn 의 회원가입 버튼과 달리 이 화면의 CTA 는 `get_design_context`(27683:3202) 가
배경에 `var(--button/primary-fill,#e10975)` 를 직접 방출한다. PRD 문구 "Primary, 핑크"와
Figma 의 `hierarchy=primary` 가 이번엔 일치한다 — 그래서 `variant="filled-primary"`
(`Button` 의 기본값)를 그대로 썼다.

## 전체동의 행의 타이틀 "전체 동의" — Figma placeholder 대신 사용자 확정값

`get_design_context`(`I27683:3193;27737:6056`, 전체동의 행의 `Text Set Title` 인스턴스)를
직접 열어 확인했다. 응답에 텍스트 오버라이드가 없고, 컴포넌트 정의의 기본 placeholder
문구("타이틀 영역입니다.")가 그대로 나온다. `get_metadata`(27683:3193)로 그 인스턴스의
자식 구조도 확인했으나 텍스트 오버라이드 노드 자체가 없었다 — Figma 파일 자체가 이
자리에 실제 문구를 아직 채우지 않은 상태다.

최초 구현 때는 이 값을 "불명확한 값"으로 보고하고 placeholder 를 그대로 옮겼다 —
PRD 가 "전체 동의: 체크박스 + 타이틀"이라고만 적어 실제 표시 문구를 지정하지 않았고,
"전체 동의"처럼 그럴듯한 문구를 추측해 넣지 않는 것이 원칙 1이었기 때문이다
(`ListSlotCheckbox.tsx` 가 Figma 의 비활성 색 오류를 "고칠지는 요청자가 정한다"며
그대로 옮긴 것과 같은 판단).

**이후 요청자가 "전체 동의"로 문구를 직접 확정했다.** 이 값의 출처는 **Figma 가 아니라
사용자 확정값**이다 — `Header.onSlotStartClick` 이 Figma 근거 없이 요청자 지시로 열린
것과 같은 성격(원칙 1: 추정이 아니라 명시된 결정을 따른 것)이다. `ListCheckbox` 의
`title` prop 에 `"전체 동의"` 를 직접 넘겼다. Figma 파일 쪽의 placeholder 텍스트 자체를
고치는 것은 이 작업의 범위 밖이다(Figma 편집은 코드 구현 범위가 아니다) — 코드에서만
확정 문구를 반영했다.

## 중복 구분선 — `27683:3194` 를 옮기지 않은 이유

`get_metadata`(27821:7240) 상 `Agreements` 프레임 안에 전체동의 행(`27683:3193`,
y=40~112) 바로 다음에 **독립된 `Divider` 인스턴스**(`27683:3194`, y=112, 362×1)가 있다.
그런데 전체동의 행 자체가 `ListCheckbox` 의 `hasDivider=true`(기본값)로 이미 같은
위치(행 하단 절대 배치, y=112)에 같은 구분선을 그린다 — `get_design_context` 가 전체동의
행 안에서 `I27683:3193;27742:6589`(absolute bottom-0)를 직접 방출하는 것으로 확인했다.

두 선이 같은 y 좌표·같은 폭(362)·같은 색(`border/primary`)으로 완전히 겹치므로, 픽셀
결과는 하나만 그린 것과 같다. 그래서 `27683:3194` 를 별도 엘리먼트로 옮기지 않았다 —
옮기면 시각적으로 아무것도 달라지지 않은 채 DOM 노드만 하나 늘어난다(원칙 2).

**대가를 명시한다**: Figma 소스 자체에 중복 노드가 있다는 사실은 남는다. 코드가
"덜 충실하게" 옮긴 것이 아니라, 겹쳐서 구분되지 않는 중복을 그대로 베끼지 않기로
판단한 것이다.

## 셰브론 탭을 체크 토글과 분리한 것 — `ListCheckbox` 확장

PRD 가 각 항목에 "체크박스"(토글)와 "상세보기 화살표(`>`)"(약관 전문 이동)를 서로 다른
동작으로 명시한다. 그런데 `ListCheckbox` 의 Figma 소스(60:23751)에는 셰브론만의 hit area
가 없다 — 두 심볼(60:23786·60:23802) 안에 상호작용 관련 노드가 0건이라는 것이
`ListCheckbox.design.md` 에 이미 조사돼 있다. 행 전체에 `onClick` 하나만 있으면 셰브론을
따로 누를 방법이 없다.

그래서 이 작업에서 `ListCheckbox` 에 `onIconEndClick?: () => void` prop 을 추가했다
(`src/components/ListCheckbox/ListCheckbox.tsx`, 편집 권한 범위 안 — `src/components/**`).
넘기면 셰브론이 `<button>` 이 되어 `stopPropagation` 으로 행의 `onClick` 을 막는다.
넘기지 않으면 이전과 동일하게 장식 아이콘이다 — 새 prop 에 기본값이 없어 이 prop 을
쓰지 않는 기존 호출부(`ConsentRows`·`Stacked`·`AllVariants` 스토리)의 렌더 결과는
바뀌지 않는다.

**Figma 근거가 없는 축이다.** 근거는 요청자 지시("각 항목의 화살표(>) 탭 시 약관 전문
보기로 이동... 화살표 탭 핸들러는 콜백 prop으로만 열어두고")다 — `Header.onSlotStartClick`
이 Figma 근거 없이 요청자 지시로 열린 것과 같은 성격(원칙 1: 추정이 아니라 명시된 지시).

## 체크박스 시맨틱 — 호스트 책임을 여기서 채웠다

`ListCheckbox.design.md` 의 책임 분리표: 시맨틱(`role`·`aria-checked`)·그룹핑·키보드
조작은 전부 호스트 몫이다. `ListCheckbox.stories.tsx` 의 `Stacked` 스토리가 최소 예시
(`role="checkbox"` · `aria-checked` · `tabIndex`)를 보여 주지만 Space/Enter 토글까지는
넣지 않았다(스토리 전용 데모라서). 이 화면은 PRD 의 실제 동작 화면이라 아래를 채웠다.

| 요소 | 채운 것 |
|---|---|
| 전체동의 행 | `role="checkbox"` · `aria-checked={isAllChecked}` · `aria-label="전체 동의"`(title 과 같은 문구 — 명시적 이름을 그대로 유지했다) · `tabIndex={0}` · `onKeyDown`(Space/Enter → `toggleAll`) |
| 약관 4행을 감싸는 `<div>` | `role="group" aria-label="약관 항목"` |
| 약관 4행 각각 | `role="checkbox"` · `aria-checked` · `tabIndex={0}` · `onKeyDown`(Space/Enter → 개별 토글) |

`aria-label` 을 전체동의 행에만 준 이유: title 이 placeholder 였을 때 `TextSetTitle`
자식 텍스트만으로는 접근 가능한 이름이 되지 않아 추가했다. title 이 "전체 동의"로
확정된 지금은 자식 텍스트와 `aria-label` 값이 같아져 엄밀히는 중복이지만, WCAG 2.5.3
(Label in Name)상 문제가 없고(접근 가능한 이름이 시각적 라벨을 그대로 포함) 제거는
이번 요청 범위(title 값 교체) 밖이라 손대지 않았다. 나머지 4행은 라벨 문구 자체가
의미 있는 텍스트("[필수] 서비스 이용약관" 등)라 처음부터 `aria-label` 을 두지 않았다.

## PRD 동작 규칙 반영

| PRD 규칙 | 구현 |
|---|---|
| 전체 동의 체크 시 모든 필수+선택 항목 일괄 체크 / 해제 시 일괄 해제 | `toggleAll` — `checked` 전체를 `!isAllChecked` 로 채운다 |
| 개별 항목 해제 시 전체 동의 체크박스도 해제 | 별도 코드 없음 — `isAllChecked` 를 상태로 갖지 않고 `ITEMS.every((item) => checked[item.key])` 로 매 렌더 파생시켰다. 개별 항목이 하나라도 `false` 면 자동으로 `false` 다 |
| 모든 [필수] 항목 체크 시에만 CTA 활성화 | `isCtaDisabled = ITEMS.some((item) => item.required && !checked[item.key])` |
| [선택] 항목은 미동의해도 진행 가능 | 위 `isCtaDisabled` 가 `required` 항목만 검사 — `marketing` 은 판정에 들어가지 않는다 |
| 화살표 탭 시 약관 전문 보기로 이동 (대상 화면 없음) | `onViewTerms?: (key) => void` — 넘기지 않으면 no-op |

## `<form>` 은 두지 않았다

`Login.tsx`·`SignIn.tsx` 와 같은 이유다. 버튼은 `Button` 기본값인 `type="button"` 이고
요청은 클릭 핸들러가 보낸다. `<form>` 으로 감싸면 Enter 제출이 생기는데, PRD 에 없는
동작 추가다.

## 사용 토큰

새로 추가한 토큰은 **없다.** 전부 기존 토큰 재사용이다.

| 토큰 | 유틸리티 | 쓰는 곳 | 확인 |
|---|---|---|---|
| `--color-bg-secondary` | `bg-bg-secondary` | 페이지 배경 | `Login`·`SignIn` 과 같은 구조에서 이미 확인된 토큰 재사용 |
| `--spacing-mobile-frame-width` | `w-mobile-frame-width` | 페이지 폭 402 | 기존 토큰 — `Header`·`OSBar*` 가 이미 사용 |
| `--spacing-40` | `pt-40` ×2 (`Contents`, `Agreements`) | 상단 여백 · 타이틀↔목록 간격 | `get_design_context` 의 `pt-[40px]`(raw, 변수 미바인딩)와 값 일치. `Login.tsx` 의 `Contents pt-40` 이 이미 같은 판단을 내렸다 |
| `--spacing-20` | `px-20` · `pt-8`(CTA 부모) · `pb-20` | 페이지 좌우 마진 · CTA 여백 | `get_variable_defs` → `spacing/component/x/20`·`guide-20` |
| `--spacing-8` | `pt-8` | `CTA` 상단 | `SignIn.tsx` 의 `Bottom/CTA` 와 같은 구조에서 이미 확인된 값 |

`ListCheckbox`·`Button`·`Header`·`TextSetTitle`·`OSBar*` 를 통해 들어오는 토큰
(`--spacing-24`·`--spacing-20`(compact)·`--spacing-16`·`--color-button-primary-fill`·
`--color-button-primary-text`·`--radius-4` 등)은 각 컴포넌트의 design.md 에 이미 있어
다시 적지 않는다.

### 토큰이 아닌 클래스

| 클래스 | 왜 토큰이 아닌가 |
|---|---|
| `min-h-dvh` | 뷰포트 상대 단위. 874 는 기기 화면 높이라 컴포넌트가 정할 값이 아니다 (`Login`·`SignIn` 과 동일 판단) |
| `flex-1`(Contents) | `Contents` 의 Figma 높이 639 = 874 − (62+56+83+34) 의 나머지 |
| `flex-1`(Button) | Figma 가 Button 인스턴스에 flex-grow 1 · shrink 0 · basis 0 을 방출(단일 버튼, `SignIn` 의 CTA 와 같은 패턴) |
| `flex` `flex-col` `w-full` `items-start` `items-center` `justify-center` | 레이아웃 동작. 시각 값이 아니다 |

## 필요하지만 없는 토큰

**없다.** 이 화면에 필요한 시각 값이 모두 기존 토큰과 값이 일치했다.

## 불명확한 값

**없다.** 전체동의 행 타이틀 문구는 최초 구현 때 Figma placeholder("타이틀 영역입니다.")를
그대로 옮기며 불명확한 값으로 보고했었다 — **이후 사용자가 "전체 동의"로 확정함.**
`ListCheckbox` 의 `title` prop 에 반영했다(위 "전체동의 행의 타이틀" 절). Figma 파일
쪽의 placeholder 는 그대로 남아 있지만, 코드가 참조하는 값은 더 이상 그 placeholder 가
아니라 사용자 확정값이라 구현 쪽에서는 불명확함이 남지 않는다.

그 외 텍스트·색·간격은 전부 Figma 값 또는 기존 토큰으로 확정됐다.

## 재사용 vs 신규 — Reuse 단계 요약

| 구분 | 항목 |
|---|---|
| 그대로 재사용 | `OSBarTopNavigation` · `OSBarBottomNavigation` · `Header` · `TextSetTitle` · `Button` |
| 이미 이 화면을 위해 준비돼 있던 컴포넌트 | `ListCheckbox`(size · hasIconEnd · hasDivider 축이 이전 세션에 이미 추가됨) |
| 이번 세션에 축 1개 추가 | `ListCheckbox.onIconEndClick` — 위 "셰브론 탭 분리" 절 |
| 새로 만든 컴포넌트 | 없음 |

## 검증

| 게이트 | 결과 |
|---|---|
| 레이어 3 hook (파일 쓰기) | 통과 — `Consent.tsx` · `.stories.tsx` · `ListCheckbox.tsx` 수정 중 차단 0건 |
| `npm run typecheck` | 아래 기록 |
| `npm run build` | 아래 기록 |
| raw 값 스캔 | 육안 확인 — hex·rgb·px/rem 리터럴·Tailwind arbitrary·`style=`·`var(--` 0건 |
| 범위 밖 변경 | `src/pages/Consent/**` 신규 3파일 + `src/components/ListCheckbox/ListCheckbox.tsx` 1파일(prop 추가)만 변경. 다른 컴포넌트·토큰 파일은 건드리지 않았다 |
| `get_screenshot` 픽셀 대조 | 미실행 — Chrome 확장 미연결(SignIn.design.md 와 같은 제약) |

(typecheck·build 실행 결과는 이 세션의 최종 응답에 기록한다.)

## 남은 것

| 미검증·범위 밖 | 왜 |
|---|---|
| Figma 파일의 전체동의 행 placeholder 텍스트 | 코드는 사용자 확정값("전체 동의")을 쓰지만, Figma 원본의 placeholder 자체는 이 작업(코드 구현) 범위 밖이라 그대로 남아 있다 |
| 약관 전문 보기 화면 | 이번 요청 범위 밖 — `onViewTerms` 콜백으로 열려 있다 |
| 요금제 선택 화면(`page/List`) 및 그 이동 | 이번 요청 범위 밖 — `onAgree` 콜백으로 열려 있다 |
| 실제 로그인/회원가입 이후 라우팅 연결 | 메인 세션이 별도 처리(요청자 지시) |
| 브라우저에서의 실제 키보드·포커스 링 동작 | Chrome 확장 미연결. Storybook `Pages/Consent` 로 눈으로 확인 가능 |
