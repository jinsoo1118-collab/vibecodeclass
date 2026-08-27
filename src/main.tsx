import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import App from './App';
import { Consent } from './pages/Consent/Consent';
import { List } from './pages/List/List';
import { Login } from './pages/Login/Login';
import { SignIn } from './pages/SignIn/SignIn';
import './index.css';

/**
 * 로그인 화면의 "회원가입" 버튼을 `/signin` 으로 잇는다. `Login` 자체는
 * 다음 화면이 무엇인지 모르므로(컴포넌트 책임 밖), 라우팅을 아는 이 계층에서
 * `useNavigate` 로 콜백을 채워 넘긴다.
 */
function LoginRoute() {
  const navigate = useNavigate();
  return <Login onSignUpClick={() => navigate('/signin')} />;
}

/**
 * 회원가입 화면의 뒤로가기는 로그인 화면으로, 회원가입 성공은 약관 동의
 * 화면(`/consent`)으로 잇는다 — PRD 4.2 메인 플로우 그대로다.
 */
function SignInRoute() {
  const navigate = useNavigate();
  return (
    <SignIn
      onBack={() => navigate('/login')}
      onSignUp={() => {
        navigate('/consent');
      }}
    />
  );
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

/** 요금제 선택 화면의 뒤로가기(헤더·하단 버튼 공용)를 약관 동의 화면으로 되돌린다. */
function ListRoute() {
  const navigate = useNavigate();
  return <List onBack={() => navigate('/consent')} />;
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
        <Route path="/consent" element={<ConsentRoute />} />
        <Route path="/list" element={<ListRoute />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
