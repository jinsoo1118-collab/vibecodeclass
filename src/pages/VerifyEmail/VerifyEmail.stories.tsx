import type { Meta, StoryObj } from '@storybook/react';
import { VerifyEmail } from './VerifyEmail';

const meta = {
  title: 'Pages/VerifyEmail',
  component: VerifyEmail,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          '**Figma 소스 없음.** 실제 Supabase 이메일 인증(컨펌) 요구사항 때문에 신규로 만든 ' +
          '유틸리티 화면입니다 — 근거는 `VerifyEmail.design.md` 참조. `src/components` 의 기존 ' +
          '컴포넌트만 조립했고, **새로 만든 컴포넌트는 없습니다.**\n\n' +
          '위에서 아래로: `OSBarTopNavigation` → `Header`(`hasTitle=false`, `hasSlotStart=false`) → ' +
          '`TextSetTitle`(`title`+`description`) → `Button`(로그인 화면으로) → `OSBarBottomNavigation`.\n\n' +
          '`email` 은 가입에 사용한 이메일 주소를 그대로 받아 안내 문구 안에 표시합니다 — 가공하지 ' +
          '않습니다.\n\n' +
          '**헤더에 뒤로가기가 없습니다.** 이 화면은 이메일 인증을 기다리는 동안 보여주는 막다른 ' +
          '안내 화면이라 유일한 탈출구는 [로그인 화면으로] 버튼입니다.\n\n' +
          '[로그인 화면으로]는 `onBackToLogin` 콜백으로 열려 있고, 넘기지 않으면 클릭이 아무 일도 ' +
          '하지 않습니다 — 실제 라우팅은 이 화면의 책임이 아닙니다(범위 밖).',
      },
    },
  },
  args: {
    email: 'user@example.com',
  },
} satisfies Meta<typeof VerifyEmail>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 이메일 인증 안내 최초 상태입니다. 콜백이 없어 [로그인 화면으로] 는 no-op 입니다. */
export const Default: Story = {};

/**
 * `onBackToLogin` 을 넘겨 CTA 클릭이 실제로 동작을 호출하는 것을 확인하는
 * 스토리입니다.
 */
export const WithBackToLoginCallback: Story = {
  args: {
    onBackToLogin: () => alert('로그인 화면으로 이동'),
  },
};
