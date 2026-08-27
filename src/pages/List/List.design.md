# List — Figma 소스와 토큰 매핑

목적 3의 산출물 ①. Figma 소스 확정과 토큰 매핑 근거만 담는다.

> **상태: 구현 완료.** `List.tsx` · `List.stories.tsx` 가 내려가 있다. 검증 결과는 이 문서 하단.

## Figma 소스

| 항목 | 값 |
|---|---|
| 요청 URL | <https://www.figma.com/design/19RZVHeL1L4UlsVvyfWDbe/%EA%B3%B5%EC%9C%A0%EC%9A%A9--LG%EC%9C%A0%ED%94%8C%EB%9F%AC%EC%8A%A4--%EC%8B%A4%EC%8A%B5%EC%9E%90%EB%A3%8C-%EA%B3%BC%EC%A0%95-%EB%AA%A8%EB%B0%94%EC%9D%BC-%EB%B2%84%EC%A0%84--%EB%B3%B5%EC%82%AC-?node-id=27821-7240> |
| fileKey | `19RZVHeL1L4UlsVvyfWDbe` |
| 요청 nodeId | `27821:7240` — 4개 화면(Login·SignIn·Consent·List)을 담은 `page` 섹션 |
| 탐색 방법 | `get_metadata`(27821:7240) 로 하위 트리 전체를 펼쳐 이름이 `page/List` 인 프레임을 찾았다. 추측하지 않았다 |
| **구현 대상 프레임** | **`27683:3204` — `page/List` 402×874 (PRD Screen 4)** |
| 추출 | `get_metadata`(27821:7240) · `get_design_context`(27683:3204) · `get_variable_defs`(27683:3204) · `get_screenshot`(27683:3204) (2026-08-27) |

`page/List` 는 `page/Consent`(`27683:3187`)와 같은 섹션·같은 부모 아래(`27683:3204`) 나란히
배치돼 있다 — 이름 규칙(`27683:` 접두, Consent 작업 세션에서 함께 만들어진 프레임)이 같다.

## 노드 구조 → 컴포넌트 매핑

**새로 만든 컴포넌트가 없다.** `Tab`·`ListRadio` 는 이번 세션 이전에 이미 이 화면을 겨냥해
만들어져 있었다 — `Tab.tsx`(node 20:7647)·`ListRadio.tsx`(node 60:24137) 상단 문서가 이
파일의 부모 노드 ID(`27683:...`)를 직접 근거로 든다.

```
FRAME 27683:3204  "page/List"  402×874
├─ 27683:3205  [OS Bar Top Navigation]   402×62   → OSBarTopNavigation
├─ 27683:3206  [Header]                  402×56   → Header title="요금제 선택"
├─ 27683:3207  Tab                       402×49   → Tab items=[5G,LTE,알뜰폰] selectedIndex
├─ 27683:3208  Contents                  402×590  → (레이아웃 프레임)
│  ├─ 27683:3209  [Text Set Title] Large  362×62  → TextSetTitle size="lg"
│  └─ 27683:3210  Plans                   362×232 → (레이아웃 프레임)
│     ├─ 27683:3211  [List] Radio (selected)  362×72  → ListRadio isChecked
│     ├─ 27683:3212  List/Radio               362×72  → ListRadio
│     └─ 27683:3213  List/Radio               362×72  → ListRadio
├─ 27683:3214  Bottom                    402×83   → (레이아웃 프레임)
│  └─ 27683:3215  CTA                    402×83   → (레이아웃 프레임)
│     ├─ 27683:3216  Button (secondary)  177×55   → Button variant="filled-secondary"
│     └─ 27683:3217  Button (primary)    177×55   → Button variant="filled-primary"
└─ 27683:3218  [OS Bar Bottom Navigation]  402×34  → OSBarBottomNavigation
```

이 파일이 직접 그리는 것은 **레이아웃 프레임 2개**뿐이다(`Contents` · `Plans` 를
접은 것 — `Plans` 자체 시각 값은 `pt-16` 뿐이라 `Contents` 안쪽 자식으로 접었다).

## 넘긴 props — 값의 출처

| 컴포넌트 | props | 출처 |
|---|---|---|
| `OSBarTopNavigation` | 없음 (기본값) | Figma 변수 기본값과 일치 (Figma) |
| `Header` | `title="요금제 선택" onSlotStartClick={onBack}` | `title` 은 `get_design_context(27683:3206)` 가 방출한 텍스트 오버라이드 그대로(Figma). `hasTitle` 은 기본값 `true` — Login·SignIn·Consent 와 달리 이 화면은 타이틀이 있다(Figma 인스턴스에 title 텍스트가 실제로 있다). `onSlotStartClick` 자체는 Figma 근거 없음 — 요청자가 "약관 동의 화면으로 복귀"를 콜백으로 열라고 명시 |
| `Tab` | `items={['5G','LTE','알뜰폰']} selectedIndex onSelect` | 세 라벨은 Figma 텍스트 노드 그대로(`I27683:3207;20:7649;20:7627` 등, Figma). `selectedIndex=0` 기본은 Figma 인스턴스가 `Tab/ Item` 첫 번째에만 `isSelected` 표시선을 그리는 것과 일치(Figma) |
| `TextSetTitle` | `size="lg" title` (2줄) | `size` 는 인스턴스 이름 "[Text Set Title] Large"(Figma). 문구는 텍스트 노드 `I27683:3209;35:16072` — "가입할 요금제를 " / "선택해 주세요"(Figma) |
| `ListRadio`×3 | `isChecked title` | `isChecked` 는 파생 상태(PRD 규칙 "첫 번째 항목이 기본 선택"). `title` 은 아래 "요금제 문구" 절 — Figma 근거 없음, 사용자가 확정한 데모 데이터 |
| `Button`(뒤로가기) | `variant="filled-secondary" className="flex-1" onClick={onBack}` | `hierarchy=secondary` 는 Figma 인스턴스 27683:3216(Figma). `onClick` 은 요청자 지시(아래 "뒤로가기" 절) |
| `Button`(선택 완료) | `variant="filled-primary" className="flex-1" isDisabled onClick` | `hierarchy=primary` · 배경 변수 `button/primary-fill`(#e10975) 는 Figma. `isDisabled` 로직은 PRD 동작 규칙 |

## CTA 두 버튼의 1:1 분할 — Figma 가 지정한 값이다

`get_design_context(27683:3215)` 가 두 `Button` 인스턴스 모두에 `flex-[1_0_0]`(flex-grow 1 ·
shrink 0 · basis 0)을 방출한다. `Login.tsx` 의 회원가입/로그인 두 버튼과 같은 패턴이라
`flex-1` 로 옮겼다.

## 헤더에 타이틀이 있다 — Login·SignIn·Consent 와 다른 판단

세 화면은 모두 `hasTitle=false` 였지만, `get_design_context(27683:3206)` 는 `content`
프레임(`I27683:3206;20:7099`) 안에 실제 텍스트 노드("요금제 선택")를 방출한다. Figma
인스턴스가 타이틀을 켠 상태라 `Header` 의 기본값(`hasTitle=true`)을 그대로 쓰고
`hasTitle` prop 자체를 넘기지 않았다.

## 요금제 항목 문구 — Figma placeholder 대신 사용자 확정 데모 데이터다

`get_design_context(27683:3204)` 가 방출한 세 `List/Radio` 인스턴스(`27683:3211`~`3213`)의
`Text Set Title` 자식 모두 텍스트 오버라이드가 없다 — 컴포넌트 정의의 기본 placeholder
문구("타이틀 영역입니다.")만 나온다. `get_screenshot(27683:3204)` 도 같은 placeholder 를
그대로 렌더한다. PRD Screen 4 절도 "라디오 버튼 리스트 (3개 항목), 단일 선택"이라고만
적고 실제 요금제명·가격·데이터 제공량 등은 명시하지 않는다.

**최초 구현 때는 이 값을 불명확한 값으로 보고하고 placeholder 를 그대로 옮겼다** —
`Consent.tsx` 가 전체동의 행 타이틀에서 최초에 내린 것과 같은 판단이다(원칙 1 — 추정
금지). **이후 요청자가 직접 두 가지를 확정했다**: (1) 세 요금제 항목의 문구는 placeholder
대신 그럴듯한 임의 샘플 요금제명·가격으로 채운다, (2) LTE·알뜰폰 탭은 5G 와 같은
placeholder 를 반복하지 않고 탭마다 서로 다른 샘플 3항목을 채운다.

`List.tsx` 의 `PLANS_BY_TAB` 값(요금제명·가격 9종)은 **Figma 에서 읽거나 실제 요금제
정보를 조사한 값이 아니라, 이 확정 지시에 따라 만든 데모/자리표시자 데이터다** —
`Header.onSlotStartClick` 이 Figma 근거 없이 요청자 지시로 열린 것과 같은 성격(원칙 1:
추정이 아니라 명시된 결정을 따른 것)이다. 실제 API 연동(PRD 8.1 `GET /plans?type=`) 전까지
화면 시연·탭 전환 동작 확인용으로만 쓴다. Figma 파일 쪽의 placeholder 텍스트 자체를 고치는
것은 이 작업 범위 밖이다(Figma 편집은 코드 구현 범위가 아니다) — 코드에서만 확정 데모
데이터를 반영했다.

## LTE·알뜰폰 탭의 요금제 목록 — Figma에 대응 프레임이 없어, 탭마다 다른 데모 데이터를 만들었다

`get_metadata(27821:7240)` 의 `page/List` 프레임 안에는 `Tab` 인스턴스 하나(선택 상태
`5G`)와 `Plans` 목록 하나(같은 5G 상태의 스냅샷)만 있다. LTE·알뜰폰이 선택됐을 때의 목록을
보여주는 별도 프레임이 파일에 없다 — 다른 두 화면(Login·SignIn·Consent)과 달리 이 화면은
탭 전환에 따른 상태 변형이 Figma 쪽에 아예 저작되지 않았다.

최초 구현은 탭마다 독립된 배열(구조)만 두고 각 배열의 내용을 Figma가 보여준 유일한
placeholder 3항목으로 그대로 반복했다. **요청자가 이후 "5G 와 동일한 placeholder 를
재사용하지 말고 탭마다 서로 다른 샘플 요금제 3개씩(총 9개)을 만들어 탭 전환이 실제로
다른 목록을 보여주는 것을 확인할 수 있게 하라"고 확정했다.** 그래서 `PLANS_BY_TAB` 의
5G·LTE·알뜰폰 세 배열은 서로 다른 9개의 데모 항목을 담는다. "탭 전환 시 목록 갱신"이라는
PRD 동작 규칙이 이제 데이터 수준에서도 확인 가능하다 — 다만 이 9개 항목은 여전히 사용자가
확정한 데모 데이터이지 실제 요금제 정보가 아니다. 실제 데이터가 확정되면 PRD 8.1 절의
`GET /plans?type=` API 연동으로 `PLANS_BY_TAB` 을 교체한다.

## 뒤로가기 두 곳을 하나의 콜백(`onBack`)으로 묶은 이유

이 화면은 헤더 `<`(`27683:3206`)와 하단 Secondary 버튼(`27683:3216`) 두 곳에 뒤로가기가
있다. PRD 3.4 절 표는 헤더를 "약관 동의 화면으로 복귀", 하단 CTA 를 "이전 단계로 복귀"로
각각 적지만, 4.3 절 보조 플로우 표는 두 진입점을 "요금제 선택 뒤로가기 | List → 뒤로가기
버튼 | 약관 동의 화면으로 복귀" 한 줄로 합쳐 적어 같은 목적지임을 명시한다.

PRD 어디에도 두 버튼이 서로 다르게 동작해야 한다는 근거가 없어 `onBack` 하나로 묶었다
(원칙 2 — 요청받지 않은 분기를 만들지 않는다). Login·SignIn·Consent 는 이런 중복 진입점이
없어 처음 다루는 판단이다.

## 탭 전환 시 선택 요금제 초기화 — PRD 규칙을 갱신 시점에도 적용

PRD 는 "탭 전환 시 해당 네트워크 유형의 요금제 목록으로 갱신"과 "첫 번째 항목이 기본 선택
(selected) 상태"를 별개 규칙으로 적는다. 탭 전환을 목록이 다시 만들어지는 시점으로 보면,
"첫 항목 기본 선택"을 그 갱신 시점에도 같은 규칙으로 다시 적용하는 것이 자연스럽다 — PRD
가 "이전 탭의 선택을 유지하라"는 규칙을 별도로 적지 않았으므로, 유지하는 쪽을 지어내지
않고 초기화 쪽을 택했다(원칙 1). `handleTabSelect` 가 매 전환마다 선택 인덱스를 0으로
되돌린다.

## CTA 활성화 판정

PRD "요금제 하나를 선택해야 선택 완료 버튼 활성화" + "첫 번째 항목이 기본 선택"이 함께
있어, 목록이 비어 있지 않은 한 화면 진입 즉시 버튼이 활성화된 채로 시작한다(Figma
스크린샷도 두 버튼 모두 비활성 색이 아니라 각자의 활성 색으로 렌더한다 — `button/secondary-fill`
`#1a1a1a` · `button/primary-fill` `#e10975`). 그래도 `isCtaDisabled = selectedPlanIndex === null`
로 PRD 6절 "요금제 미선택 | List | CTA 버튼 비활성화 상태 유지" 규칙을 코드에 남겨, 목록이
빈 배열인 극단적 경우(현재 데이터에서는 발생하지 않는다)에도 규칙이 깨지지 않게 했다.

## a11y — 라디오 그룹 시맨틱은 호스트 책임

`ListRadio.design.md` 의 책임 분리표: `role="radio"`·`aria-checked`·그룹핑·키보드 조작은
전부 호스트 몫이다. `Consent.tsx` 가 `ListCheckbox` 에 채운 것과 같은 자리를 여기서
채웠다.

| 요소 | 채운 것 |
|---|---|
| 목록을 감싸는 `<div>` | `role="radiogroup" aria-label="요금제 목록"` |
| 요금제 3행 각각 | `role="radio"` · `aria-checked` · `tabIndex={0}` · `onKeyDown`(Space/Enter → 선택) |

방향키로 항목을 옮기는 로밍 tabindex 패턴(표준 radiogroup 권장 패턴)은 Figma·PRD 어디에도
근거가 없어 추가하지 않았다(원칙 2) — `Consent.tsx` 의 체크박스 그룹과 같은 최소 구현이다.

## `<form>` 은 두지 않았다

`Login.tsx`·`SignIn.tsx`·`Consent.tsx` 와 같은 이유 — 버튼은 `Button` 기본값인
`type="button"` 이고 요청은 클릭 핸들러가 보낸다.

## 사용 토큰

새로 추가한 토큰은 **없다.** 전부 기존 토큰 재사용이다.

| 토큰 | 유틸리티 | 쓰는 곳 | 확인 |
|---|---|---|---|
| `--color-bg-secondary` | `bg-bg-secondary` | 페이지 배경 | `Login`·`SignIn`·`Consent` 와 같은 구조에서 이미 확인된 토큰 재사용 |
| `--spacing-mobile-frame-width` | `w-mobile-frame-width` | 페이지 폭 402 | 기존 토큰 — `Header`·`Tab`·`OSBar*` 가 이미 사용 |
| `--spacing-32` | `pt-32` (`Contents`) | 탭 하위 콘텐츠 시작 여백 | `get_design_context` 의 `pt-[32px]`(변수 미바인딩)와 값 일치. 토큰 자체 주석("탭 하위 콘텐츠 시작 여백")이 이미 이 화면을 지목한다 |
| `--spacing-20` | `px-20`(`Contents`) · `px-20`·`pb-20`(CTA) | 좌우 마진 · CTA 여백 | `get_variable_defs` → `spacing/component/x/20`·`spacing/20` |
| `--spacing-16` | `pt-16`(`Plans`) | 타이틀 ↔ 목록 간격 | `get_design_context` 의 `pt-[16px]`(변수 미바인딩)와 값 일치. `ListRadio` 의 내부 `gap-16` 이 이미 같은 토큰을 재사용 중 |
| `--spacing-8` | `gap-8`·`pt-8`(CTA) | 버튼 간격 · CTA 상단 여백 | `Login.tsx` 의 CTA 와 같은 구조에서 이미 확인된 토큰 재사용 |

`Header`·`Tab`·`TextSetTitle`·`ListRadio`·`Button`·`OSBar*` 를 통해 들어오는 토큰
(`--spacing-24`·`--spacing-12`·`--spacing-6`·`--color-button-primary-fill`·
`--color-button-secondary-fill`·`--radius-4`·`--color-border-primary` 등)은 각 컴포넌트의
design.md 에 이미 있어 다시 적지 않는다.

### 토큰이 아닌 클래스

| 클래스 | 왜 토큰이 아닌가 |
|---|---|
| `min-h-dvh` | 뷰포트 상대 단위. 874 는 기기 화면 높이라 컴포넌트가 정할 값이 아니다 (`Login`·`Consent` 와 동일 판단) |
| `flex-1`(Contents) | `Contents` 의 Figma 높이 590 = 874 − (62+56+49+83+34) 의 나머지 |
| `flex-1`(Button ×2) | `get_design_context(27683:3215)` 가 두 Button 인스턴스에 flex-grow 1 · shrink 0 · basis 0 을 방출 |
| `flex` `flex-col` `w-full` `items-start` | 레이아웃 동작. 시각 값이 아니다 |

## 필요하지만 없는 토큰

**없다.** 이 화면에 필요한 시각 값이 모두 기존 토큰과 값이 일치했다.

## 불명확한 값

**남아 있지 않다.** 요금제 3항목의 표시 문구(요금제명·가격)와 LTE·알뜰폰 탭의 목록은
최초 구현 때 Figma placeholder("타이틀 영역입니다.")를 그대로 옮기며 불명확한 값으로
보고했었다 — **이후 사용자가 임의 샘플 데이터 생성을 확정함.**

| 값 | 상태 |
|---|---|
| 요금제 3항목(5G)의 표시 문구 | 최초엔 불명확(Figma placeholder). **사용자 확정 후**: `List.tsx` `PLANS_BY_TAB` 에 임의 샘플 요금제명·가격 3종을 반영했다 — 위 "요금제 항목 문구" 절 참조. Figma 값이 아니라 사용자 확정 데모 데이터임을 코드 주석에도 남겼다 |
| LTE·알뜰폰 탭의 요금제 목록 | 최초엔 불명확(Figma 에 대응 프레임 없음). **사용자 확정 후**: 5G 와 다른 샘플 3항목씩(총 9개)을 `PLANS_BY_TAB` 에 반영해 탭 전환 시 실제로 다른 목록이 보이도록 했다 — 위 "LTE·알뜰폰 탭의 요금제 목록" 절 참조 |

`ListCheckbox` 전체동의 타이틀("전체 동의")이 `Consent.tsx` 에서 사용자 확정값으로
바뀐 것과 같은 성격의 갱신이다 — Figma 파일 쪽의 placeholder 는 그대로 남아 있지만, 코드가
참조하는 값은 더 이상 그 placeholder 가 아니라 사용자 확정 데모 데이터라 구현 쪽에서는
불명확함이 남지 않는다. **실제 요금제 정보(가격·구성)가 나중에 확정되면 `PLANS_BY_TAB`
상수만 교체하면 된다.**

그 외 레이아웃·색·간격·컴포넌트 매핑은 전부 Figma 값 또는 기존 토큰으로 확정됐다.

## 재사용 vs 신규 — Reuse 단계 요약

| 구분 | 항목 |
|---|---|
| 그대로 재사용 | `OSBarTopNavigation` · `OSBarBottomNavigation` · `Header` · `Tab` · `TextSetTitle` · `ListRadio` · `Button` |
| 이번 세션에 편집한 컴포넌트 | 없음 |
| 새로 만든 컴포넌트 | 없음 |

## 검증

| 게이트 | 결과 |
|---|---|
| 레이어 3 hook (파일 쓰기) | `List.tsx` 초안에서 raw px·Tailwind arbitrary 패턴을 언급한 **주석 문자열**이 2건 차단됨(`pt-[32px]`·`pt-[16px]` 표기) → 주석 문구를 "변수 미바인딩, 실측 32/16"으로 고쳐 통과. 실제 코드에는 처음부터 raw 값이 없었다 — hook 이 주석 텍스트까지 스캔한다는 사실을 확인했다 |
| `npm run typecheck` | 아래 기록 |
| `npm run build` | 아래 기록 |
| raw 값 스캔 | 육안 확인 — hex·rgb·px/rem 리터럴·Tailwind arbitrary·`style=`·`var(--` 0건 |
| 범위 밖 변경 | `src/pages/List/**` 신규 3파일만 추가. 다른 컴포넌트·토큰 파일은 건드리지 않았다 |
| `get_screenshot` 픽셀 대조 | `get_screenshot(27683:3204)` 로 확보(402×874). 헤더 타이틀 "요금제 선택" · 탭 3개(5G 선택) · 타이틀 2줄 · 라디오 3행(첫 항목 선택) · CTA 2버튼 구조가 스크린샷과 일치. 실제 브라우저 렌더 대조는 Chrome 확장 미연결로 미실행(Consent·SignIn 과 같은 제약) |

(typecheck·build 실행 결과는 이 세션의 최종 응답에 기록한다.)

## 남은 것

| 미검증·범위 밖 | 왜 |
|---|---|
| 요금제 실제 데이터(명칭·가격·LTE/알뜰폰 목록) | PRD·Figma 모두 미확정. 사용자가 확정한 임의 샘플 데모 데이터로 `PLANS_BY_TAB` 을 채워 뒀다 — 실제 API 연동(PRD 8.1 `GET /plans?type=`) 전까지의 자리표시자다. 실제 데이터가 나오면 이 상수만 교체 |
| 가입 완료 확인 화면 및 그 이동 | PRD 7절에 미설계로 명시 — `onComplete` 콜백으로 열려 있다 |
| 약관 동의 화면으로의 실제 라우팅 | 메인 세션이 별도 처리(요청자 지시) — `onBack` 콜백으로 열려 있다 |
| 브라우저에서의 실제 키보드·포커스 링 동작 | Chrome 확장 미연결. Storybook `Pages/List` 로 눈으로 확인 가능 |
