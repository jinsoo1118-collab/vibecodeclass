import { useState, type KeyboardEvent } from 'react';
import { Button } from '../../components/Button/Button';
import { Header } from '../../components/Header/Header';
import { ListCheckbox } from '../../components/ListCheckbox/ListCheckbox';
import { OSBarBottomNavigation } from '../../components/OSBarBottomNavigation/OSBarBottomNavigation';
import { OSBarTopNavigation } from '../../components/OSBarTopNavigation/OSBarTopNavigation';
import { TextSetTitle } from '../../components/TextSetTitle/TextSetTitle';

/** 약관 4항목의 식별자. PRD Screen 3 의 항목 순서 그대로다. */
export type ConsentItemKey = 'terms' | 'privacy' | 'uniqueId' | 'marketing';

interface ConsentItemDef {
  key: ConsentItemKey;
  /** Figma 텍스트 노드 그대로 (`27683:3196`~`3199`). */
  label: string;
  /** PRD "모든 [필수] 항목 체크 시에만 버튼 활성화"의 판정 기준. */
  required: boolean;
}

/** Figma `Items` 27683:3195 의 자식 순서, 라벨 문구 그대로. */
const ITEMS: ConsentItemDef[] = [
  { key: 'terms', label: '[필수] 서비스 이용약관', required: true },
  { key: 'privacy', label: '[필수] 개인정보 수집·이용 동의', required: true },
  { key: 'uniqueId', label: '[필수] 고유식별정보 처리 동의', required: true },
  { key: 'marketing', label: '[선택] 마케팅 정보 수신 동의', required: false },
];

/** ITEMS 순서와 무관하게 항상 false 로 시작한다 (Figma 두 variant 모두 미체크가 기본). */
const INITIAL_CHECKED: Record<ConsentItemKey, boolean> = {
  terms: false,
  privacy: false,
  uniqueId: false,
  marketing: false,
};

export interface ConsentProps {
  /**
   * 헤더 뒤로가기 버튼을 눌렀을 때 — 회원가입 화면으로 복귀(요청자 지시).
   * **넘기면 아이콘이 `<button>` 이 되고, 넘기지 않으면 그냥 아이콘이다** —
   * `Header` 의 `onSlotStartClick` 규율을 그대로 물려받는다. `Login.tsx`·`SignIn.tsx`
   * 와 같은 판단이다 — 이 화면은 "회원가입 화면"이 어디인지 모른다.
   */
  onBack?: () => void;
  /**
   * 약관 항목의 상세보기 화살표(`>`)를 눌렀을 때 그 항목의 key 를 전달한다.
   * 대상 화면(약관 전문 보기)이 아직 없어 넘기지 않으면 클릭이 아무 일도 하지
   * 않는다(요청자 지시) — `ListCheckbox.onIconEndClick` 이 없으면 셰브론이 장식
   * 아이콘으로 남는 것과 같다.
   *
   * 행 전체 탭(체크 토글)과 분리된 탭 영역이다 — `ListCheckbox.tsx` 의
   * `onIconEndClick` prop 주석 참조.
   */
  onViewTerms?: (key: ConsentItemKey) => void;
  /**
   * "동의하고 계속하기"를 눌렀을 때 4항목의 체크 상태를 그대로 전달한다.
   * 클릭 시점엔 이미 모든 [필수] 항목이 체크된 상태만 버튼이 활성화돼 있으므로
   * (`isCtaDisabled` 참조) 이 콜백이 불려 나갈 때 `terms`·`privacy`·`uniqueId` 는
   * 항상 `true` 다. `marketing` 만 실제로 갈릴 수 있는 값이라 그대로 넘긴다 —
   * 마케팅 수신 동의 여부는 화면 밖(서버 기록)에서 필요한 실제 데이터라 판단해
   * 넘겼다(원칙 2 — 지어낸 필드가 아니라 PRD 가 명시한 유일한 선택 항목).
   *
   * 성공 후 요금제 선택 화면(`page/List`)으로의 이동은 이 화면의 책임이 아니다
   * (라우팅은 범위 밖, 요청자 지시) — `Login.tsx` 의 `onLogin` 과 같은 성격이다.
   */
  onAgree?: (agreements: Record<ConsentItemKey, boolean>) => void;
}

/**
 * Figma `page/Consent` (node 27683:3187, 파일 19RZVHeL1L4UlsVvyfWDbe, PRD Screen 3).
 * 값 대조표와 판단 근거는 `Consent.design.md` 에 있다.
 *
 * ## 새로 만든 컴포넌트가 없다 — `ListCheckbox` 1종을 두 가지 조합으로 쓴다
 * Figma 트리의 인스턴스가 전부 `src/components` 와 1:1 로 맞는다. 이 파일이 직접
 * 그리는 것은 **레이아웃 프레임 2개**뿐이고(`Contents` 27683:3190 · 약관 목록을 감싸는
 * `Agreements`+`Items` — 시각 값이 없어 한 요소로 접었다), 그 프레임은 패딩만 갖는다.
 *
 * | Figma 노드 | 컴포넌트 | 넘긴 값 |
 * |---|---|---|
 * | `27683:3193` "List/Checkbox" (전체 동의) | `ListCheckbox` | `size="default"`(기본값) · `hasIconEnd={false}` |
 * | `27683:3196`~`3199` "[List] Checkbox" (약관 4행) | `ListCheckbox` | `size="compact"` · `hasDivider={false}` |
 *
 * 두 조합 모두 `ListCheckbox` 가 `page/Consent` 를 위해 이미 열어 둔 축이다
 * (`ListCheckbox.design.md` "나중에 늘어난 축 3개" 절 — 이번 세션 이전에 이미
 * 이 화면을 겨냥해 만들어져 있었다).
 *
 * ## 전체동의 행의 표준 구분선을 중복해 그리지 않았다
 * `get_design_context`(27683:3187) 는 전체동의 행(`27683:3193`) 바로 아래에 **별도의
 * 독립 `Divider` 인스턴스**(`27683:3194`, 362×1)를 하나 더 배치한다. 그런데
 * `27683:3193` 자체가 이미 `ListCheckbox` 의 `hasDivider=true`(기본값)로 같은
 * 위치(행 하단, absolute)에 같은 색·두께의 구분선을 그린다 — `get_metadata` 좌표상
 * 두 구분선이 정확히 같은 y(112)에 겹친다. 겹친 결과는 픽셀 단위로 한 줄과 같아서,
 * 두 번째 `Divider` 를 추가로 그리면 시각적으로 아무것도 달라지지 않는 채 DOM 만
 * 늘어난다. 그래서 옮기지 않았다(원칙 2, "요청받지 않은 추상화·중복 요소를
 * 추가하지 않는다"의 반대 방향 — 이미 있는 중복을 그대로 베끼지 않는다).
 *
 * ## 셰브론 탭을 체크 토글과 분리한 것 — `ListCheckbox.onIconEndClick`
 * PRD 는 "체크박스"(토글)와 "상세보기 화살표(>)"(약관 전문 이동)를 각 항목에서
 * 서로 다른 동작으로 명시한다. `ListCheckbox` 는 원래 행 전체가 하나의 클릭
 * 영역이었다(Figma 에 hit area 분리가 없다 — `ListCheckbox.tsx` 참조). 이 요구를
 * 만족하려면 셰브론만의 탭 영역이 필요해 `ListCheckbox` 에 `onIconEndClick` 을
 * 추가했다(이 세션에서 함께 편집, 근거는 `ListCheckbox.tsx` 의 해당 prop 주석).
 * 기본값이 없으므로 이 prop 을 추가하기 전 호출부(`ConsentRows` 스토리 등)의
 * 렌더 결과는 바뀌지 않는다.
 *
 * ## 전체동의 행 타이틀 "전체 동의" — Figma placeholder 대신 사용자 확정값이다
 * `get_design_context`(`I27683:3193;27737:6056`) 가 방출한 `Text Set Title` 인스턴스에는
 * 텍스트 오버라이드가 없다 — 컴포넌트 정의의 기본 placeholder 문구("타이틀 영역입니다.")
 * 만 나온다(`get_metadata` 로 자식을 직접 열어 재확인했고, `get_screenshot` 도 같은
 * placeholder 를 렌더한다). Figma 파일 자체가 이 자리에 실제 문구를 아직 채우지 않은
 * 상태라 최초 구현 때는 이 값을 "불명확한 값"으로 보고하고 placeholder 를 그대로
 * 옮겼었다(원칙 1 — 추정 금지).
 *
 * 이후 요청자가 직접 "전체 동의"로 문구를 확정했다 — **이 값의 출처는 Figma 가 아니라
 * 사용자 확정값이다.** `Header.onSlotStartClick` 이 Figma 근거 없이 요청자 지시로 열린
 * 것과 같은 성격(원칙 1: 추정이 아니라 명시된 결정을 따른 것)이라 placeholder 를
 * 대신할 값으로 채택했다. Figma 파일 쪽 텍스트 자체를 고치는 것은 이 작업 범위 밖이다
 * (Figma 편집은 코드 구현 범위가 아니다) — 코드에서만 확정 문구를 반영한다.
 *
 * ## 체크박스 행에 얹은 시맨틱 — Figma 밖, 호스트의 책임
 * `ListCheckbox.design.md` 의 책임 분리표가 시맨틱·키보드 조작·그룹핑을 전부
 * 호스트 몫으로 남겼다. 이 화면이 실제 동작해야 하므로(Storybook 예시가 아니라
 * PRD 의 실제 화면) 아래를 여기서 채웠다 — `ListCheckbox.stories.tsx` 의
 * `Stacked` 스토리가 보여 준 최소 예시(`role="checkbox"` · `aria-checked` ·
 * `tabIndex`)에 Space/Enter 토글(`onKeyDown`)을 더했다. 약관 4행은
 * `role="group"` 으로 묶었다.
 *
 * ## PRD 동작 규칙 반영
 * - 전체 동의 체크 → 4항목 일괄 체크/해제: `toggleAll`
 * - 개별 항목 해제 → 전체 동의 체크박스도 해제: `isAllChecked` 를 상태로 따로 두지
 *   않고 매 렌더 `ITEMS.every(...)` 로 파생시켰다. 그래서 "해제 시 전체동의도
 *   해제"를 별도 코드로 만들 필요가 없다 — 파생 값이라 항상 최신 개별 상태를 반영한다.
 * - 모든 [필수] 항목 체크 시에만 CTA 활성화: `isCtaDisabled`
 * - [선택] 항목은 미동의해도 진행 가능: `isCtaDisabled` 가 `required` 항목만 검사한다
 *
 * ## `<form>` 은 두지 않았다
 * `Login.tsx`·`SignIn.tsx` 와 같은 이유 — 버튼은 `Button` 기본값인 `type="button"`
 * 이고 요청은 클릭 핸들러가 보낸다.
 */
export function Consent({ onBack, onViewTerms, onAgree }: ConsentProps) {
  const [checked, setChecked] = useState<Record<ConsentItemKey, boolean>>(INITIAL_CHECKED);

  const isAllChecked = ITEMS.every((item) => checked[item.key]);
  const isCtaDisabled = ITEMS.some((item) => item.required && !checked[item.key]);

  function toggleAll() {
    const next = !isAllChecked;
    setChecked({ terms: next, privacy: next, uniqueId: next, marketing: next });
  }

  function toggleItem(key: ConsentItemKey) {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  // Space/Enter 로 토글 — role="checkbox" 를 얹은 <div> 는 네이티브 <input>·<button>
  // 과 달리 이 키 처리를 브라우저가 대신 해 주지 않는다(`ListCheckbox.design.md`
  // 책임 분리표의 "키보드 조작"이 호스트 몫인 이유).
  function handleToggleKeyDown(event: KeyboardEvent<HTMLDivElement>, onToggle: () => void) {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      onToggle();
    }
  }

  return (
    <div className="bg-bg-secondary flex min-h-dvh w-mobile-frame-width flex-col">
      {/* 27683:3188 */}
      <OSBarTopNavigation />

      {/* 27683:3189 — 이 화면은 타이틀이 없다. Figma 인스턴스가 hasTitle=false 다
          (Login·SignIn 과 같은 관측). */}
      <Header title="" hasTitle={false} onSlotStartClick={onBack} />

      {/* Contents 27683:3190 */}
      <div className="flex flex-1 flex-col items-start px-20 pt-40">
        {/* 27683:3191 — size=xl(세트 기본값). description 은 이 인스턴스에 없다. */}
        <TextSetTitle
          title={
            <>
              서비스 이용을 위해
              <br />
              약관에 동의해 주세요
            </>
          }
        />

        {/* Agreements 27683:3192 + Items 27683:3195 를 한 요소로 접었다 — 두 프레임
            모두 시각 값이 패딩(Agreements의 pt-40)뿐이고 Items 는 그마저도 없다. */}
        <div className="flex w-full flex-col pt-40">
          {/* 27683:3193 — 전체 동의. hasIconEnd=false (slot-end 프레임이 Figma에서 hidden).
              title="전체 동의" 는 Figma placeholder("타이틀 영역입니다.") 가 아니라
              사용자가 확정한 값이다 — 위 "전체동의 행 타이틀" 절 참조. */}
          <ListCheckbox
            isChecked={isAllChecked}
            title="전체 동의"
            hasIconEnd={false}
            role="checkbox"
            aria-checked={isAllChecked}
            aria-label="전체 동의"
            tabIndex={0}
            onClick={toggleAll}
            onKeyDown={(event) => handleToggleKeyDown(event, toggleAll)}
          />

          {/* Items 27683:3195 — 약관 4행. size=compact, hasDivider=false (Divider 인스턴스가 Figma에서 hidden). */}
          <div role="group" aria-label="약관 항목">
            {ITEMS.map((item) => (
              <ListCheckbox
                key={item.key}
                isChecked={checked[item.key]}
                title={item.label}
                size="compact"
                hasDivider={false}
                role="checkbox"
                aria-checked={checked[item.key]}
                tabIndex={0}
                onClick={() => toggleItem(item.key)}
                onKeyDown={(event) => handleToggleKeyDown(event, () => toggleItem(item.key))}
                onIconEndClick={onViewTerms ? () => onViewTerms(item.key) : undefined}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom 27683:3200 → CTA 27683:3201 */}
      <div className="flex w-full flex-col">
        <div className="flex w-full items-start px-20 pt-8 pb-20">
          {/* 27683:3202 — hierarchy=primary(핑크, `button/primary-fill`). Button 의 기본값이다. */}
          <Button
            variant="filled-primary"
            className="flex-1"
            isDisabled={isCtaDisabled}
            onClick={() => onAgree?.(checked)}
          >
            동의하고 계속하기
          </Button>
        </div>
      </div>

      {/* 27683:3203 */}
      <OSBarBottomNavigation />
    </div>
  );
}
