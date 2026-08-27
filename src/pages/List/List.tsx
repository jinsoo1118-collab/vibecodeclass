import { useState, type KeyboardEvent } from 'react';
import { Button } from '../../components/Button/Button';
import { Header } from '../../components/Header/Header';
import { ListRadio } from '../../components/ListRadio/ListRadio';
import { OSBarBottomNavigation } from '../../components/OSBarBottomNavigation/OSBarBottomNavigation';
import { OSBarTopNavigation } from '../../components/OSBarTopNavigation/OSBarTopNavigation';
import { Tab } from '../../components/Tab/Tab';
import { TextSetTitle } from '../../components/TextSetTitle/TextSetTitle';

/** Figma `Tab` 27683:3207 의 세 `Tab/ Item` 텍스트 오버라이드 그대로 (5G가 기본 선택). */
const NETWORK_TABS = ['5G', 'LTE', '알뜰폰'] as const;

interface PlanItem {
  id: string;
  /**
   * Figma `[List] Radio (selected)` 27683:3211 · `List/Radio` 27683:3212 · 3213 의
   * `Text Set Title` 인스턴스 3개 전부 텍스트 오버라이드가 없다 — 컴포넌트 정의의
   * 기본 placeholder 문구("타이틀 영역입니다.")만 방출된다(`get_design_context`
   * 27683:3204 로 확인, `get_screenshot` 도 같은 placeholder 를 렌더한다). PRD 도
   * 요금제명·가격을 명시하지 않는다 — **Figma·PRD 어디에도 근거가 없다.**
   *
   * 최초 구현 때는 이 값을 불명확한 값으로 보고하고 placeholder 를 그대로 옮겼었다
   * (원칙 1 — 추정 금지). **이후 요청자가 직접 "실제 API 연동 전까지 쓸 임의
   * 샘플 데이터를 만들어 채워라"고 확정했다** — 아래 `PLANS_BY_TAB` 의 값은
   * Figma 에서 읽은 값이 아니라 **사용자 확정값(데모/자리표시자)**이다.
   * `Header.onSlotStartClick` 이 Figma 근거 없이 요청자 지시로 열린 것과 같은
   * 성격(원칙 1: 추정이 아니라 명시된 결정을 따른 것)이다.
   */
  title: string;
}

/**
 * 탭별 요금제 목록.
 *
 * ## 이 값은 Figma 데이터가 아니다 — 사용자가 확정한 데모/샘플 데이터다
 * `get_metadata`(27821:7240) 의 `page/List` 프레임 안에는 `Tab` 인스턴스 하나와
 * `Plans` 목록 하나만 있고, 그 목록은 5G 가 선택된 상태의 스냅샷 1개뿐이다 —
 * LTE·알뜰폰 탭에 대응하는 별도 프레임이 파일에 없고, 세 항목 모두 컴포넌트
 * 기본 placeholder("타이틀 영역입니다.")만 방출된다.
 *
 * 최초 구현은 그 사실을 그대로 두고 placeholder 를 옮기며 "불명확한 값"으로
 * 보고했다. **요청자가 이후 두 가지를 직접 확정했다**: (1) 세 요금제 항목의
 * 문구는 placeholder 대신 그럴듯한 임의 샘플 요금제명·가격으로 채운다, (2)
 * LTE·알뜰폰 탭은 5G 와 같은 placeholder 를 반복하지 않고 탭마다 서로 다른
 * 샘플 3항목을 채워 탭 전환이 실제로 다른 목록을 보여주도록 한다.
 *
 * 아래 9개 항목(요금제명·가격 포함)은 **전부 이 확정 지시에 따라 만든 데모
 * 데이터이지 Figma 에서 읽거나 실제 요금제 정보를 조사한 값이 아니다.** 실제
 * API 연동(PRD 8.1 `GET /plans?type=`)이 붙기 전까지 화면 시연·탭 전환 동작
 * 확인용 자리표시자다 — 실제 요금제 데이터가 확정되면 이 상수만 교체한다.
 */
const PLANS_BY_TAB: readonly (readonly PlanItem[])[] = [
  // 5G — 데모 데이터 (Figma 근거 없음, 사용자 확정)
  [
    { id: '5g-1', title: '5G 프리미엄 요금제 · 월 89,000원' },
    { id: '5g-2', title: '5G 스탠다드 요금제 · 월 69,000원' },
    { id: '5g-3', title: '5G 라이트 요금제 · 월 49,000원' },
  ],
  // LTE — 데모 데이터 (Figma 근거 없음, 사용자 확정). 5G 목록과 다른 항목이다 —
  // 탭 전환 시 실제로 목록이 바뀌는 것을 보여주기 위한 것이다.
  [
    { id: 'lte-1', title: 'LTE 프리미엄 요금제 · 월 65,000원' },
    { id: 'lte-2', title: 'LTE 스탠다드 요금제 · 월 45,000원' },
    { id: 'lte-3', title: 'LTE 라이트 요금제 · 월 33,000원' },
  ],
  // 알뜰폰 — 데모 데이터 (Figma 근거 없음, 사용자 확정). 위 두 탭과도 다른 항목이다.
  [
    { id: 'budget-1', title: '알뜰폰 무제한 요금제 · 월 29,000원' },
    { id: 'budget-2', title: '알뜰폰 실속 요금제 · 월 19,000원' },
    { id: 'budget-3', title: '알뜰폰 초저가 요금제 · 월 9,900원' },
  ],
];

/** "선택 완료" 클릭 시 넘기는 값. */
export interface PlanSelection {
  /** 선택된 탭의 인덱스 (`NETWORK_TABS` 기준). */
  networkIndex: number;
  /** 선택된 탭의 라벨 — "5G" · "LTE" · "알뜰폰". */
  networkLabel: string;
  /** 선택된 요금제 항목의 id. */
  planId: string;
  /** 선택된 요금제 항목의 표시 문구 (현재는 사용자 확정 데모 데이터 — 위 `PlanItem.title` 참조). */
  planTitle: string;
}

export interface ListProps {
  /**
   * 헤더 뒤로가기(`<`) 또는 하단 "뒤로가기" 버튼을 눌렀을 때 — 약관 동의 화면으로
   * 복귀(PRD "하단의 뒤로가기 버튼으로 이전 단계(약관 동의)로 복귀 가능", 헤더도
   * 같은 문구 "약관 동의 화면으로 복귀"). **두 버튼을 하나의 콜백으로 묶은 이유**는
   * 아래 "뒤로가기 두 곳, 콜백 하나" 절 참조.
   * 넘기면 헤더 아이콘이 `<button>` 이 된다 — `Header.onSlotStartClick` 규율
   * (`Login.tsx`·`SignIn.tsx`·`Consent.tsx` 와 동일).
   */
  onBack?: () => void;
  /**
   * "선택 완료"를 눌렀을 때 현재 선택된 탭·요금제를 전달한다. 클릭 시점엔 이미
   * 요금제 하나가 선택된 상태만 버튼이 활성화돼 있다(`isCtaDisabled` 참조).
   * 성공 후 이동(가입 완료 확인 등)은 이 화면의 책임이 아니다 — PRD 7절에
   * "가입 완료 확인" 화면이 "미설계"로 명시돼 있고, 라우팅도 범위 밖이다
   * (요청자 지시, `Consent.tsx` 의 `onAgree` 와 같은 성격).
   */
  onComplete?: (selection: PlanSelection) => void;
}

/**
 * Figma `page/List` (node 27683:3204, 파일 19RZVHeL1L4UlsVvyfWDbe, PRD Screen 4).
 * 값 대조표와 판단 근거는 `List.design.md` 에 있다.
 *
 * ## 새로 만든 컴포넌트가 없다
 * Figma 트리의 인스턴스가 전부 `src/components` 와 1:1 로 맞는다 — `Tab`·`ListRadio`
 * 는 이번 세션 이전에 이미 이 화면(`page/List`)을 겨냥해 만들어져 있었다
 * (`Tab.tsx`·`ListRadio.tsx` 상단 문서가 이 파일의 노드 ID 를 직접 근거로 든다).
 * 이 파일이 직접 그리는 것은 **레이아웃 프레임 2개**뿐이다(`Contents` 27683:3208 ·
 * 목록을 감싸는 프레임 — 시각 값이 패딩뿐이라 한 요소로 접었다).
 *
 * | Figma 노드 | 컴포넌트 | 넘긴 값 |
 * |---|---|---|
 * | `27683:3206` `[Header]` | `Header` | `title="요금제 선택"`(오버라이드 텍스트) · `onSlotStartClick={onBack}` |
 * | `27683:3207` `Tab` | `Tab` | `items={NETWORK_TABS}` · `selectedIndex` · `onSelect` |
 * | `27683:3209` `[Text Set Title] Large` | `TextSetTitle` | `size="lg"` |
 * | `27683:3211`~`3213` `List/Radio` | `ListRadio` ×3 | `isChecked` · `title` |
 * | `27683:3216`·`3217` `Button` | `Button` ×2 | `variant="filled-secondary"`(뒤로가기) · `variant="filled-primary"`(선택 완료) |
 *
 * ## 탭 전환 시 선택 요금제를 첫 항목으로 되돌린다
 * PRD 는 "탭 전환 시 해당 네트워크 유형의 요금제 목록으로 갱신"과 "첫 번째 항목이
 * 기본 선택(selected) 상태"를 각각 규칙으로 적는다. 탭 전환을 목록이 다시 만들어지는
 * 시점으로 보면, "첫 항목 기본 선택"은 최초 진입뿐 아니라 그 갱신 시점에도 같은
 * 규칙으로 적용하는 것이 자연스럽다 — 이전 탭에서 두 번째·세 번째 항목을 선택한
 * 채로 있다가 탭을 바꾸면 새 목록엔 그 인덱스에 대응하는 "이전 선택"이라는 개념
 * 자체가 없기 때문이다. PRD 가 탭별로 선택을 유지하라는 규칙을 별도로 적지 않았으므로
 * 유지하는 쪽을 지어내지 않았다(원칙 1) — `handleTabSelect` 가 매 전환마다 인덱스
 * 0(빈 목록이면 `null`)으로 되돌린다.
 *
 * ## 뒤로가기 두 곳, 콜백 하나 — `onBack`
 * 이 화면은 헤더 `<`(27683:3206)와 하단 Secondary 버튼(27683:3216) 두 곳에 뒤로가기가
 * 있다. PRD 표는 헤더를 "약관 동의 화면으로 복귀", 하단을 "이전 단계로 복귀"로 각각
 * 적지만 4.3 절 보조 플로우 표는 "요금제 선택 뒤로가기 | List → 뒤로가기 버튼 |
 * 약관 동의 화면으로 복귀" 한 줄로 두 진입점을 하나의 목적지로 합쳐 적는다. 같은
 * 목적지를 향하는 두 진입점에 서로 다른 콜백을 만들면 호출부가 똑같은 로직을 두 번
 * 넘겨야 하고, PRD 어디에도 "두 버튼이 다르게 동작해야 한다"는 근거가 없다(원칙 2 —
 * 요청받지 않은 분기를 만들지 않는다). 그래서 `onBack` 하나로 묶었다.
 *
 * ## CTA 활성화 — 요금제가 항상 기본 선택돼 있어 실질적으로 시작부터 활성 상태다
 * PRD "요금제 하나를 선택해야 선택 완료 버튼 활성화"와 "첫 번째 항목이 기본 선택"이
 * 함께 있어, 목록이 비어 있지 않은 한 버튼은 화면 진입 즉시 활성화된 채로 시작한다.
 * `isCtaDisabled` 는 그래도 `selectedPlanIndex === null` 로 판정한다 — PRD 6절
 * "요금제 미선택 | List | CTA 버튼 비활성화 상태 유지" 규칙을 그대로 코드에 남겨,
 * 목록이 빈 배열인 극단적 경우(현재 데이터에서는 발생하지 않는다)에도 규칙이 깨지지
 * 않게 했다.
 *
 * ## a11y — 라디오 그룹 시맨틱은 호스트 책임
 * `ListRadio.design.md` 의 책임 분리표가 `role="radio"`·`aria-checked`·그룹핑·키보드
 * 조작을 전부 호스트 몫으로 남겼다. `Consent.tsx` 가 `ListCheckbox` 에 채운 것과 같은
 * 자리를 여기서 채운다 — `role="radiogroup"` 으로 묶고, 각 행에
 * `role="radio"`·`aria-checked`·`tabIndex={0}`·Space/Enter 토글을 둔다. 방향키로
 * 항목을 옮기는 로밍 tabindex 패턴은 Figma·PRD 어디에도 근거가 없어 추가하지
 * 않았다(원칙 2) — `Consent.tsx` 의 체크박스 그룹과 같은 최소 구현이다.
 *
 * ## `<form>` 은 두지 않았다
 * `Login.tsx`·`SignIn.tsx`·`Consent.tsx` 와 같은 이유 — 버튼은 `Button` 기본값인
 * `type="button"` 이고 요청은 클릭 핸들러가 보낸다.
 */
export function List({ onBack, onComplete }: ListProps) {
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedPlanIndex, setSelectedPlanIndex] = useState<number | null>(0);

  const plans = PLANS_BY_TAB[selectedTab];
  const isCtaDisabled = selectedPlanIndex === null;

  function handleTabSelect(index: number) {
    setSelectedTab(index);
    // 위 "탭 전환 시 선택 요금제를 첫 항목으로 되돌린다" 참조.
    setSelectedPlanIndex(PLANS_BY_TAB[index].length > 0 ? 0 : null);
  }

  // Space/Enter 로 토글 — role="radio" 를 얹은 <div> 는 네이티브 <input> 과 달리
  // 이 키 처리를 브라우저가 대신 해 주지 않는다 (`Consent.tsx` 와 같은 이유).
  function handlePlanKeyDown(event: KeyboardEvent<HTMLDivElement>, index: number) {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      setSelectedPlanIndex(index);
    }
  }

  function handleComplete() {
    if (selectedPlanIndex === null) return;
    const plan = plans[selectedPlanIndex];
    onComplete?.({
      networkIndex: selectedTab,
      networkLabel: NETWORK_TABS[selectedTab],
      planId: plan.id,
      planTitle: plan.title,
    });
  }

  return (
    <div className="bg-bg-secondary flex min-h-dvh w-mobile-frame-width flex-col">
      {/* 27683:3205 */}
      <OSBarTopNavigation />

      {/* 27683:3206 — 이 화면은 타이틀이 있다 (Login·SignIn·Consent 와 다른 판단). */}
      <Header title="요금제 선택" onSlotStartClick={onBack} />

      {/* 27683:3207 */}
      <Tab items={NETWORK_TABS} selectedIndex={selectedTab} onSelect={handleTabSelect} />

      {/* Contents 27683:3208 — pt-32 는 Figma 방출값(변수 미바인딩, 실측 32)이 기존 토큰
          --spacing-32("탭 하위 콘텐츠 시작 여백" 주석이 이 화면을 이미 겨냥한다)와
          값이 같아 재사용했다. */}
      <div className="flex flex-1 flex-col items-start px-20 pt-32">
        {/* 27683:3209 — size=lg(Figma 인스턴스 이름 "[Text Set Title] Large"). */}
        <TextSetTitle
          size="lg"
          title={
            <>
              가입할 요금제를
              <br />
              선택해 주세요
            </>
          }
        />

        {/* Plans 27683:3210 — pt-16 은 Figma 방출값(변수 미바인딩, 실측 16)이 기존 토큰
            --spacing-16 과 값이 같아 재사용했다. */}
        <div className="flex w-full flex-col pt-16" role="radiogroup" aria-label="요금제 목록">
          {plans.map((plan, index) => (
            <ListRadio
              key={plan.id}
              isChecked={selectedPlanIndex === index}
              title={plan.title}
              role="radio"
              aria-checked={selectedPlanIndex === index}
              tabIndex={0}
              onClick={() => setSelectedPlanIndex(index)}
              onKeyDown={(event) => handlePlanKeyDown(event, index)}
            />
          ))}
        </div>
      </div>

      {/* Bottom 27683:3214 → CTA 27683:3215 */}
      <div className="flex w-full flex-col">
        <div className="flex w-full gap-8 px-20 pt-8 pb-20">
          {/* 27683:3216 — hierarchy=secondary(검정). */}
          <Button variant="filled-secondary" className="flex-1" onClick={onBack}>
            뒤로가기
          </Button>
          {/* 27683:3217 — hierarchy=primary(핑크, button/primary-fill). Button 의 기본값. */}
          <Button
            variant="filled-primary"
            className="flex-1"
            isDisabled={isCtaDisabled}
            onClick={handleComplete}
          >
            선택 완료
          </Button>
        </div>
      </div>

      {/* 27683:3218 */}
      <OSBarBottomNavigation />
    </div>
  );
}
