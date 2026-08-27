import type { Meta, StoryObj } from '@storybook/react';
import { Complete } from './Complete';

const meta = {
  title: 'Pages/Complete',
  component: Complete,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          '**Figma 소스 없음.** `page/List` 의 "선택 완료" 버튼을 누른 뒤 도착하는 가입 신청 ' +
          '완료 안내 화면입니다 — 근거는 `Complete.design.md` 참조. `src/components` 의 기존 ' +
          '컴포넌트만 조립했고, **새로 만든 컴포넌트는 없습니다.**\n\n' +
          '위에서 아래로: `OSBarTopNavigation` → `Header`(`hasTitle=false`, `hasSlotStart=false`) → ' +
          '`TextSetTitle`(`title`+`description`) → `Button`(확인) → `OSBarBottomNavigation`.\n\n' +
          '`networkLabel`·`planTitle` 은 `page/List` 의 `PlanSelection` 값을 그대로 받아 안내 문구 ' +
          '안에 표시합니다 — 가공하지 않습니다.\n\n' +
          '**헤더에 뒤로가기가 없습니다.** 이 화면은 요금제 선택·약관동의를 모두 마친 뒤 도착하는 ' +
          '막다른 완료 안내 화면이라 되돌아갈 이전 단계가 의미 없습니다.\n\n' +
          '[확인]은 `onConfirm` 콜백으로 열려 있고, 넘기지 않으면 클릭이 아무 일도 하지 않습니다 — ' +
          '실제 라우팅은 이 화면의 책임이 아닙니다(범위 밖).',
      },
    },
  },
  args: {
    networkLabel: '5G',
    planTitle: '5G 프리미엄 요금제 · 월 89,000원',
  },
} satisfies Meta<typeof Complete>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 가입 완료 안내 최초 상태입니다. 콜백이 없어 [확인] 은 no-op 입니다. */
export const Default: Story = {};

/**
 * `onConfirm` 을 넘겨 CTA 클릭이 실제로 동작을 호출하는 것을 확인하는 스토리입니다.
 */
export const WithConfirmCallback: Story = {
  args: {
    onConfirm: () => alert('확인 이동'),
  },
};
