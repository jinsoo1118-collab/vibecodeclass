import type { Meta, StoryObj } from '@storybook/react';
import { Consent } from './Consent';

/** Figma `page/Consent` (node 27683:3187, 파일 19RZVHeL1L4UlsVvyfWDbe). */
const FIGMA_URL =
  'https://www.figma.com/design/19RZVHeL1L4UlsVvyfWDbe/%EA%B3%B5%EC%9C%A0%EC%9A%A9--LG%EC%9C%A0%ED%94%8C%EB%9F%AC%EC%8A%A4--%EC%8B%A4%EC%8A%B5%EC%9E%90%EB%A3%8C-%EA%B3%BC%EC%A0%95-%EB%AA%A8%EB%B0%94%EC%9D%BC-%EB%B2%84%EC%A0%84--%EB%B3%B5%EC%82%AC-?node-id=27683-3187';

const meta = {
  title: 'Pages/Consent',
  component: Consent,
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
          'Figma `page/Consent` (node 27683:3187, PRD Screen 3). `ListCheckbox` 1종을 두 가지 조합으로 ' +
          '조립한 화면입니다. **새로 만든 컴포넌트는 없습니다.**\n\n' +
          '위에서 아래로: `OSBarTopNavigation` → `Header`(`hasTitle=false`) → ' +
          '`TextSetTitle`("서비스 이용을 위해 약관에 동의해 주세요") → ' +
          '`ListCheckbox`(전체 동의, `hasIconEnd=false`) → `ListCheckbox`×4(약관 항목, `size="compact"`) → ' +
          '`Button`(동의하고 계속하기) → `OSBarBottomNavigation`.\n\n' +
          '**전체 동의를 체크하면 4항목이 모두 체크/해제됩니다.** 개별 항목을 하나라도 해제하면 ' +
          '전체 동의 체크박스도 해제됩니다 — 별도 상태가 아니라 `ITEMS.every(...)` 로 매 렌더 파생시킵니다.\n\n' +
          '**[필수] 3항목이 모두 체크돼야 [동의하고 계속하기] 가 활성화됩니다.** [선택] 마케팅 항목은 ' +
          '미동의해도 진행할 수 있습니다.\n\n' +
          '**각 항목의 화살표(`>`)는 체크 토글과 분리된 탭 영역입니다.** `onViewTerms` 콜백으로 열려 ' +
          '있고, 넘기지 않으면 셰브론은 장식 아이콘으로만 남습니다(약관 전문 보기 화면이 아직 없음).\n\n' +
          '**전체 동의 행의 문구 "타이틀 영역입니다."는 Figma 원본 그대로입니다.** 그 인스턴스에 텍스트 ' +
          '오버라이드가 없어 컴포넌트 기본 placeholder 가 그대로 노출됩니다 — `Consent.tsx` 상단 docstring과 ' +
          '`Consent.design.md` 의 "불명확한 값" 참조. 임의로 "전체 동의"로 바꿔 넣지 않았습니다.\n\n' +
          '헤더 뒤로가기(`onBack`)·화살표 탭(`onViewTerms`)·동의 완료 후 이동(`onAgree`)은 콜백을 넘기지 ' +
          '않으면 아무 일도 하지 않습니다 — 라우팅과 약관 전문 화면은 이번 요청 범위 밖입니다.\n\n' +
          '`<form>` 은 두지 않았습니다 — 요청은 클릭 핸들러가 보냅니다.',
      },
    },
  },
} satisfies Meta<typeof Consent>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma 27683:3187 그대로. 모두 미체크인 최초 상태입니다. 콜백이 없어 클릭은 상태만 바꿉니다. */
export const Default: Story = {};

/**
 * `onViewTerms` 를 넘겨 셰브론 탭이 실제로 분리된 영역임을 확인하는 스토리입니다.
 * 항목의 체크 영역을 눌러도 이 핸들러는 불리지 않고, 셰브론만 눌러야 불립니다.
 */
export const WithViewTerms: Story = {
  args: {
    onViewTerms: (key) => alert(`상세보기: ${key}`),
  },
};

/**
 * `onAgree` 를 넘겨 CTA 클릭 시 4항목의 체크 상태가 그대로 전달되는 것을 확인하는
 * 스토리입니다. [필수] 3항목을 모두 체크해야 버튼이 활성화됩니다.
 */
export const WithAgreeCallback: Story = {
  args: {
    onAgree: (agreements) => alert(JSON.stringify(agreements, null, 2)),
  },
};
