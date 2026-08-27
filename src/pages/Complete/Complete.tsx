import { Button } from '../../components/Button/Button';
import { Header } from '../../components/Header/Header';
import { OSBarBottomNavigation } from '../../components/OSBarBottomNavigation/OSBarBottomNavigation';
import { OSBarTopNavigation } from '../../components/OSBarTopNavigation/OSBarTopNavigation';
import { TextSetTitle } from '../../components/TextSetTitle/TextSetTitle';

export interface CompleteProps {
  /** 선택한 네트워크 유형 ("5G"/"LTE"/"알뜰폰"). 안내 문구에 그대로 표시한다(가공하지 않는다). */
  networkLabel: string;
  /** 선택한 요금제 표시 문구. 안내 문구에 그대로 표시한다(가공하지 않는다). */
  planTitle: string;
  /**
   * "확인" 버튼을 눌렀을 때. 대상 화면으로의 이동은 이 화면의 책임이 아니다
   * (라우팅은 범위 밖) — `Login.tsx`·`SignIn.tsx`·`Consent.tsx`·`VerifyEmail.tsx` 의
   * 콜백 규율과 같다. 넘기지 않으면 클릭이 아무 일도 하지 않는다.
   */
  onConfirm?: () => void;
}

/**
 * `page/Complete` — **Figma 소스 없음.** `page/List` 의 "선택 완료" 버튼을 누른 뒤
 * 도착하는 가입 신청 완료 안내 화면이다. PRD 7절 "미설계 화면 및 향후 과제"에
 * "가입 완료 확인 | 요금제 선택 후 최종 확인/완료 화면 | P0"으로만 적혀 있고 Figma
 * 대응 프레임이 없다. 값 대조표와 판단 근거는 `Complete.design.md` 에 있다.
 *
 * ## 새로 만든 컴포넌트가 없다
 * `src/components` 의 기존 컴포넌트만 조립한다. 이 파일이 직접 그리는 것은
 * **레이아웃 프레임 2개**뿐이고(`Contents`·`Bottom`), 그 프레임들은 시각 값으로
 * 패딩만 갖는다 — `VerifyEmail.tsx` 와 같은 구조다.
 *
 * ## 레이아웃은 `VerifyEmail.tsx` 의 관례를 그대로 재사용한다
 * · 세로 배치는 전부 flex column — 절대 좌표 없음
 * · 폭 402 는 `OSBarTopNavigation`·`Header`·`OSBarBottomNavigation` 이 이미 고정
 * · 높이는 `min-h-dvh`
 * · `Contents` 의 `flex-1` — 본문이 남는 세로 공간을 먹고 CTA 가 하단에 붙는다
 * · CTA 영역(`px-20 pt-8 pb-20`, 버튼 `flex-1`)은 "버튼 1개" CTA 레이아웃
 * · `<form>` 을 두지 않았다 — 제출 대상(폼 필드)이 이 화면에 없다
 *
 * ## 헤더에 뒤로가기를 넣지 않았다
 * `VerifyEmail.tsx` 와 같은 판단 기준이다 — 이 화면은 요금제 선택·약관동의를 모두
 * 마친 뒤 도착하는 막다른 완료 안내 화면이고, 되돌아갈 이전 단계(요금제 선택)로
 * 다시 이동하는 것은 의미가 없다. 요청 범위에도 `onConfirm`(CTA 버튼) 만 있고 헤더
 * 뒤로가기 콜백은 명시되지 않았다. `hasSlotStart` 기본값(`true`)을 그대로 두면
 * 아무 것도 하지 않는 뒤로가기 아이콘이 남으므로 `hasSlotStart={false}` 로 껐다.
 * `hasTitle={false}` 는 `Login.tsx`·`SignIn.tsx`·`Consent.tsx`·`VerifyEmail.tsx` 가
 * 이미 따르는 관례(타이틀은 헤더가 아니라 본문 `TextSetTitle` 이 담당)를 그대로
 * 따른 것이다.
 *
 * ## 본문 — `TextSetTitle` 의 `title`+`description` 슬롯만으로 해결했다
 * 선택한 요금제 강조용 별도 컴포넌트를 새로 만들지 않았다 — `description` 이 이미
 * `ReactNode` 를 받는다. `networkLabel`·`planTitle` 은 요청대로 가공 없이 문자열
 * 그대로 문장 안에 끼워 넣는다.
 */
export function Complete({ networkLabel, planTitle, onConfirm }: CompleteProps) {
  return (
    <div className="bg-bg-secondary flex min-h-dvh w-mobile-frame-width flex-col">
      <OSBarTopNavigation />

      {/* 뒤로가기 없음 — 위 "헤더에 뒤로가기를 넣지 않았다" 참조. */}
      <Header title="" hasTitle={false} hasSlotStart={false} />

      {/* Contents — VerifyEmail 과 같은 패딩(px-20 pt-40)·flex-1 관례. */}
      <div className="flex flex-1 flex-col items-start px-20 pt-40">
        <TextSetTitle
          title={
            <>
              가입 신청이
              <br />
              완료되었습니다
            </>
          }
          description={
            <>
              {networkLabel} · {planTitle} 요금제로
              <br />
              신청이 완료되었습니다.
            </>
          }
        />
      </div>

      {/* Bottom — VerifyEmail 의 "버튼 1개" CTA 레이아웃과 동일. */}
      <div className="flex w-full flex-col">
        <div className="flex w-full items-start px-20 pt-8 pb-20">
          <Button variant="filled-primary" className="flex-1" onClick={onConfirm}>
            확인
          </Button>
        </div>
      </div>

      <OSBarBottomNavigation />
    </div>
  );
}
