import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("demo");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");

  if (user) return <Navigate to="/" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await login(username, password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "로그인에 실패했습니다.");
    }
  }

  return (
    <section className="auth-screen">
      <div className="auth-copy">
        <span className="eyebrow">Coding Coggies Rebuilt</span>
        <h1>사진과 날짜로 기억하는 개인 그림일기</h1>
        <p>월간 캘린더에서 날짜를 고르고, 감정과 날씨, 이미지가 담긴 일기를 기록하세요.</p>
        <div className="auth-hero-card" aria-hidden="true">
          <img src="/assets/diary-hero.png" alt="" />
          <div className="auth-hero-caption">
            <strong>사진 · 감정 · 날씨 · 기념일</strong>
            <span>하루를 한 장의 그림일기로 정리합니다.</span>
          </div>
        </div>
      </div>
      <form className="auth-card" onSubmit={submit}>
        <h2>로그인</h2>
        <label>아이디<input value={username} onChange={(e) => setUsername(e.target.value)} /></label>
        <label>비밀번호<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {error && <p className="form-error">{error}</p>}
        <button className="primary-btn">로그인</button>
        <p>계정이 없나요? <Link to="/register">회원가입</Link></p>
      </form>
    </section>
  );
}

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "", diaryName: "" });
  const [error, setError] = useState("");

  if (user) return <Navigate to="/" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "회원가입에 실패했습니다.");
    }
  }

  return (
    <section className="auth-screen">
      <div className="auth-copy">
        <span className="eyebrow">새 일기장 만들기</span>
        <h1>나만의 캘린더를 바로 시작하세요</h1>
        <p>아이디 중복과 이메일 중복은 서버에서 검증됩니다.</p>
        <div className="auth-hero-card" aria-hidden="true">
          <img src="/assets/diary-hero.png" alt="" />
          <div className="auth-hero-caption">
            <strong>나만의 일기장 만들기</strong>
            <span>달력 위에 오늘의 장면을 남겨보세요.</span>
          </div>
        </div>
      </div>
      <form className="auth-card" onSubmit={submit}>
        <h2>회원가입</h2>
        <label>아이디<input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></label>
        <label>이메일<input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>일기장 이름<input value={form.diaryName} onChange={(e) => setForm({ ...form, diaryName: e.target.value })} /></label>
        <label>비밀번호<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        {error && <p className="form-error">{error}</p>}
        <button className="primary-btn">가입하기</button>
        <p>이미 계정이 있나요? <Link to="/login">로그인</Link></p>
      </form>
    </section>
  );
}
