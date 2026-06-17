import { FormEvent, useState } from "react";
import { api } from "../api";
import { useAuth } from "../auth";
import type { User } from "../types";

export function ProfilePage() {
  const { user, refresh } = useAuth();
  const [email, setEmail] = useState(user?.email ?? "");
  const [diaryName, setDiaryName] = useState(user?.diaryName ?? "");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    await api<User>("/api/users/me", { method: "PATCH", body: JSON.stringify({ email, diaryName, password: password || undefined }) });
    await refresh();
    setPassword("");
    setMessage("저장되었습니다.");
  }

  return (
    <section className="narrow-page">
      <form className="panel form-panel" onSubmit={submit}>
        <h1>내 정보</h1>
        <label>아이디<input value={user?.username ?? ""} disabled /></label>
        <label>이메일<input value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>일기장 이름<input value={diaryName} onChange={(e) => setDiaryName(e.target.value)} /></label>
        <label>새 비밀번호<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="변경할 때만 입력" /></label>
        {message && <p className="success-text">{message}</p>}
        <button className="primary-btn">저장</button>
      </form>
    </section>
  );
}
