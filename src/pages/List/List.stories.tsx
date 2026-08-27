import type { Meta, StoryObj } from '@storybook/react';
import { List } from './List';

/** Figma `page/List` (node 27683:3204, 파일 19RZVHeL1L4UlsVvyfWDbe). */
const FIGMA_URL =
  'https://www.figma.com/design/19RZVHeL1L4UlsVvyfWDbe/%EA%B3%B5%EC%9C%A0%EC%9A%A9--LG%EC%9C%A0%ED%94%8C%EB%9F%AC%EC%8A%A4--%EC%8B%A4%EC%8A%B5%EC%9E%90%EB%A3%8C-%EA%B3%BC%EC%A0%95-%EB%AA%A8%EB%B0%94%EC%9D%BC-%EB%B2%84%EC%A0%84--%EB%B3%B5%EC%82%AC-?node-id=27683-3204';

const meta = {
  title: 'Pages/List',
  component: List,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    // @storybook/addon-designs — Design 탭에 Figma 노드를 그대로 띄웁니다.
    design: {
      type: 'figma',
      url: FIGMA_URL,
    },
    docs: {
      description: {
        component:
          'Figma `page/List` (node 27683:3204, PRD Screen 4). `Tab`·`ListRadio` 를 조립한 ' +
          '화면입니다. **새로 만든 컴포넌트는 없습니다.**\n\n' +
          '위에서 아래로: `OSBarTopNavigation` → `Header`("요금제 선택") → ' +
          '`Tab`(5G/LTE/알뜰폰, 기본 5G) → `TextSetTitle`("가입할 요금제를 선택해 주세요") → ' +
          '`ListRadio`×3(요금제 목록, 첫 항목 기본 선택) → `Button`×2(뒤로가기 · 선택 완료) → ' +
          '`OSBarBottomNavigation`.\n\n' +
          '**요금제 항목 문구는 Figma 근거가 아니라 사용자가 확정한 데모 데이터입니다.** ' +
          '`get_design_context`(27683:3204) 가 방출한 세 `List/Radio` 인스턴스 모두 텍스트 ' +
          '오버라이드가 없어 최초 구현 때는 컴포넌트 기본 placeholder("타이틀 영역입니다.")를 ' +
          '그대로 옮기고 불명확한 값으로 보고했습니다 — PRD 도 실제 요금제명·가격을 명시하지 ' +
          '않습니다. 이후 요청자가 임의 샘플 요금제명·가격 생성을 직접 확정해, 실제 API ' +
          '연동(PRD 8.1 `GET /plans?type=`) 전까지 쓸 자리표시자로 `List.tsx` `PLANS_BY_TAB` 에 ' +
          '반영했습니다 (`List.tsx` 상단 문서 · `List.design.md` 의 "불명확한 값" 참조).\n\n' +
          '**LTE·알뜰폰 탭에는 5G 와 다른 샘플 3항목씩(총 9종)이 나옵니다.** Figma 에 두 탭에 ' +
          '대응하는 별도 목록 프레임이 없어 최초 구현은 3탭 모두 같은 placeholder 를 반복했지만, ' +
          '요청자가 "탭 전환이 실제로 다른 목록을 보여주도록" 탭마다 서로 다른 샘플 데이터를 ' +
          '만들라고 확정해 지금은 탭을 바꾸면 다른 요금제 목록이 보입니다(예: 5G "5G 프리미엄 ' +
          '요금제 · 월 89,000원", LTE "LTE 프리미엄 요금제 · 월 65,000원", 알뜰폰 "알뜰폰 ' +
          '무제한 요금제 · 월 29,000원").\n\n' +
          '**탭을 전환하면 선택된 요금제가 그 탭의 첫 항목으로 초기화됩니다** — PRD "첫 번째 ' +
          '항목이 기본 선택" 규칙을 목록 갱신 시점에도 그대로 적용한 것입니다.\n\n' +
          '헤더 뒤로가기와 하단 "뒤로가기" 버튼은 같은 `onBack` 콜백을 공유합니다 — 둘 다 ' +
          'PRD 상 "약관 동의 화면으로 복귀"라는 같은 목적지를 가리킵니다. "선택 완료"는 ' +
          '`onComplete` 콜백으로 선택된 탭·요금제를 전달합니다. 이동(가입 완료 확인 등)은 ' +
          '이번 요청 범위 밖입니다 — PRD 7절에 "가입 완료 확인" 화면이 미설계로 명시돼 있습니다.\n\n' +
          '`<form>` 은 두지 않았습니다 — 요청은 클릭 핸들러가 보냅니다.',
      },
    },
  },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma 27683:3204 그대로. 5G 탭, 첫 요금제 선택 상태로 시작합니다. */
export const Default: Story = {};

/**
 * `onBack` 을 넘겨 헤더 `<` 와 하단 "뒤로가기" 버튼이 같은 콜백을 공유함을
 * 확인하는 스토리입니다. 둘 중 어느 쪽을 눌러도 같은 핸들러가 불립니다.
 */
export const WithBack: Story = {
  args: {
    onBack: () => alert('약관 동의 화면으로 복귀'),
  },
};

/**
 * `onComplete` 을 넘겨 "선택 완료" 클릭 시 선택된 탭·요금제가 그대로 전달되는 것을
 * 확인하는 스토리입니다. 탭을 바꾸면 선택이 그 탭의 첫 항목으로 초기화됩니다.
 */
export const WithCompleteCallback: Story = {
  args: {
    onComplete: (selection) => alert(JSON.stringify(selection, null, 2)),
  },
};
