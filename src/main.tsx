import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import App from './App';
import { supabase, toAuthErrorMessage } from './lib/supabase';
import { Complete } from './pages/Complete/Complete';
import { Consent } from './pages/Consent/Consent';
import { List } from './pages/List/List';
import { Login } from './pages/Login/Login';
import { SignIn } from './pages/SignIn/SignIn';
import { VerifyEmail } from './pages/VerifyEmail/VerifyEmail';
import './index.css';

/**
 * 로그인 화면의 "회원가입" 버튼을 `/signin` 으로 잇고, `onLogin` 을 실제 Supabase
 * `signInWithPassword` 호출로 채운다. 이 화면의 아이디 필드는 이제 이메일 주소를
 * 받는다(`Login.tsx` 참조). 로그인 성공 후 이동할 실제 "서비스 홈" 화면은 PRD에
 * 설계돼 있지 않아, 임시로 하네스 랜딩(`/harness`)으로 보낸다.
 */
function LoginRoute() {
  const navigate = useNavigate();
  return (
    <Login
      onSignUpClick={() => navigate('/signin')}
      onLogin={async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return toAuthErrorMessage(error);
        navigate('/harness');
      }}
    />
  );
}

/**
 * 회원가입 화면의 뒤로가기는 로그인 화면으로 잇고, `onSignUp` 을 실제 Supabase
 * `signUp` 호출로 채운다.
 *
 * 다음 화면은 Supabase 프로젝트의 "이메일 인증(컨펌)" 설정에 따라 갈린다 — 이 값을
 * 코드에 하드코딩하지 않고, `signUp` 응답의 `data.session` 유무로 판단한다.
 *   · 세션이 바로 온다(컨펌 꺼짐) → PRD 4.2 그대로 약관 동의(`/consent`)로 이동
 *   · 세션이 없다(컨펌 켜짐, 인증 메일 발송됨) → 인증 메일 확인을 안내하는
 *     `/verify-email` 로 이동
 * 대시보드에서 이 설정을 다시 바꿔도 코드를 고칠 필요가 없다.
 */
function SignInRoute() {
  const navigate = useNavigate();
  return (
    <SignIn
      onBack={() => navigate('/login')}
      onSignUp={async (email, password) => {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) return toAuthErrorMessage(error);
        if (data.session) {
          navigate('/consent');
        } else {
          navigate('/verify-email', { state: { email } });
        }
      }}
    />
  );
}

/**
 * 회원가입 완료 후 도착하는 이메일 인증 안내 화면. 표시할 이메일은 `SignInRoute`
 * 가 `navigate` 의 `state` 로 넘긴 값이다 — 이 경로로 직접 들어와 `state` 가 없으면
 * (예: 새로고침) 표시할 이메일이 없으므로 회원가입 화면으로 되돌린다.
 */
function VerifyEmailRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = (location.state as { email?: string } | null)?.email;

  if (!email) {
    return <Navigate to="/signin" replace />;
  }

  return <VerifyEmail email={email} onBackToLogin={() => navigate('/login')} />;
}

/**
 * 약관 동의 화면의 뒤로가기는 회원가입 화면으로, 동의 완료는 요금제 선택
 * 화면(`/list`)으로 잇는다 — PRD 4.2 메인 플로우 그대로다.
 */
function ConsentRoute() {
  const navigate = useNavigate();
  return (
    <Consent
      onBack={() => navigate('/signin')}
      onAgree={() => {
        navigate('/list');
      }}
    />
  );
}

/**
 * 요금제 선택 화면의 뒤로가기(헤더·하단 버튼 공용)를 약관 동의 화면으로 되돌리고,
 * "선택 완료"를 실제 `plan_selections` insert 로 연결한다(`supabase/plan_selections.sql`).
 * insert 시도가 끝나면(성공이든 실패든) 가입 완료 화면(`/complete`)으로 이동한다 —
 * PRD 7절에 미설계로 남아 있던 화면을 이번에 채웠다.
 *
 * `onComplete` 는 `void` 를 반환하는 콜백이라 이 화면 자체에는 실패를 보여줄 자리가
 * 없다 — insert 실패는 콘솔에만 남기고, 이미 요금제를 고르고 약관에 동의한 사용자를
 * 여기서 막지 않는다(데모 성격의 저장 실패로 플로우 전체를 끊지 않는다는 판단).
 * 로그인 세션이 없으면(정상 플로우라면 발생하지 않는다) 저장을 건너뛴다 — `user_id`
 * 없이 넣을 방법이 없다.
 */
function ListRoute() {
  const navigate = useNavigate();
  return (
    <List
      onBack={() => navigate('/consent')}
      onComplete={async (selection) => {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session) {
          const { error } = await supabase.from('plan_selections').insert({
            user_id: session.user.id,
            network_type: selection.networkLabel,
            plan_title: selection.planTitle,
          });
          if (error) console.error('plan_selections insert 실패', error);
        } else {
          console.error('plan_selections insert 건너뜀 — 로그인 세션 없음');
        }
        navigate('/complete', {
          state: { networkLabel: selection.networkLabel, planTitle: selection.planTitle },
        });
      }}
    />
  );
}

/**
 * 가입 완료 안내 화면. 표시할 요금제 정보는 `ListRoute` 가 `navigate` 의 `state` 로
 * 넘긴 값이다 — `VerifyEmailRoute` 와 같은 이유로, 이 경로에 직접 들어와 `state` 가
 * 없으면(예: 새로고침) 요금제 선택 화면으로 되돌린다.
 */
function CompleteRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { networkLabel?: string; planTitle?: string } | null;

  if (!state?.networkLabel || !state?.planTitle) {
    return <Navigate to="/list" replace />;
  }

  return (
    <Complete
      networkLabel={state.networkLabel}
      planTitle={state.planTitle}
      onConfirm={() => navigate('/harness')}
    />
  );
}

/**
 * 라우팅은 여기 한 곳에만 있다.
 *
 * `/` 로 들어오면 `/harness` 로 리다이렉트한다.
 * 화면이 늘면 이 표에 `<Route>` 를 한 줄 더한다.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/harness" replace />} />
        <Route path="/harness" element={<App />} />
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/signin" element={<SignInRoute />} />
        <Route path="/verify-email" element={<VerifyEmailRoute />} />
        <Route path="/consent" element={<ConsentRoute />} />
        <Route path="/list" element={<ListRoute />} />
        <Route path="/complete" element={<CompleteRoute />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
