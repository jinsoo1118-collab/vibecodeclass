import type { Meta, StoryObj } from '@storybook/react';
import { SignIn } from './SignIn';

/** Figma `page/Login/SignIn` (node 27821:7158, 파일 19RZVHeL1L4UlsVvyfWDbe). */
const FIGMA_URL =
  'https://www.figma.com/design/19RZVHeL1L4UlsVvyfWDbe/%EA%B3%B5%EC%9C%A0%EC%9A%A9--LG%EC%9C%A0%ED%94%8C%EB%9F%AC%EC%8A%A4--%EC%8B%A4%EC%8A%B5%EC%9E%90%EB%A3%8C-%EA%B3%BC%EC%A0%95-%EB%AA%A8%EB%B0%94%EC%9D%BC-%EB%B2%84%EC%A0%84--%EB%B3%B5%EC%82%AC-?node-id=27821-7158';

const meta = {
  title: 'Pages/SignIn',
  component: SignIn,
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
          'Figma `page/Login/SignIn` (node 27821:7158). `src/components` 의 컴포넌트 6종을 조립한 화면입니다. ' +
          '**새로 만든 컴포넌트는 없습니다.**\n\n' +
          '위에서 아래로: `OSBarTopNavigation` → `Header`(`hasTitle=false`) → `TextSetTitle`("회원가입") → ' +
          '`TextFieldText`(아이디) → `TextFieldPassword`(비밀번호) → `Button`(회원가입) → ' +
          '`OSBarBottomNavigation`.\n\n' +
          '**두 필드는 실제로 입력됩니다.** `Pages/Login` 과 동일한 상호작용 조합입니다 — ' +
          '포커스 시 링(`focused`), 값이 있으면 본문색 + 지우기 버튼(`isTyping`), 포커스가 빠지면 `done`. ' +
          '비밀번호의 눈 아이콘은 표시/숨김을 토글합니다.\n\n' +
          '**아이디와 비밀번호가 모두 입력돼야 [회원가입] 이 활성화됩니다.** ' +
          '아이디 라벨에는 `*` 가 없고 비밀번호에는 있습니다 — Figma 인스턴스 27821:7164 가 ' +
          '필수 표시 노드를 끈 것을 `required={false}` 로 옮긴 것입니다.\n\n' +
          '**아이디 중복 검사·비밀번호 보안 규칙 검증·성공 후 약관 동의 화면 이동은 이번 요청 범위 ' +
          '밖입니다.** 헤더 뒤로가기는 `onBack` 을 넘기지 않으면 클릭이 아무 일도 하지 않습니다. ' +
          '[회원가입] 은 `onSignUp` 콜백을 넘기지 않으면 활성화 규칙만 따르고 클릭은 아무 일도 하지 ' +
          '않습니다. `onSignUp` 이 문자열을 반환(또는 resolve)하면 실패로 보고 비밀번호 필드 하단에 ' +
          '그 문구를 오류로 표시합니다 — `SignUpWithFailure` 스토리 참조. `Login.tsx` 의 `onLogin` 과 ' +
          '문자 그대로 같은 계약입니다.\n\n' +
          '`<form>` 은 두지 않았습니다 — 요청은 클릭 핸들러가 보냅니다.',
      },
    },
  },
} satisfies Meta<typeof SignIn>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma 27821:7158 그대로. 두 필드가 비어 있는 최초 상태입니다. 콜백이 없어 버튼은 no-op 입니다. */
export const Default: Story = {};

/**
 * `onSignUp` 이 항상 실패 문구를 반환하는 경우입니다. 아이디·비밀번호를 입력하고
 * [회원가입] 을 누르면 두 필드가 Figma 세트의 에러 조합(`isDisabled` + `isError`)으로
 * 바뀌고, 비밀번호 필드 하단에 반환한 문구가 뜹니다. PRD "유효성 검증 실패 시 해당
 * 필드 하단에 에러 메시지 표시"를 확인하는 스토리입니다.
 */
export const SignUpWithFailure: Story = {
  args: {
    onSignUp: () => '이미 사용 중인 아이디이거나 비밀번호 규칙을 만족하지 않습니다',
  },
};
