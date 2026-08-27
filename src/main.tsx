import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import App from './App';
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

/** 회원가입 화면의 뒤로가기 버튼을 로그인 화면으로 되돌린다. */
function SignInRoute() {
  const navigate = useNavigate();
  return <SignIn onBack={() => navigate('/login')} />;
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
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
