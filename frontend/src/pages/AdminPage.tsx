import { useEffect, useState } from "react";
import { api } from "../api";

type Overview = { users: number; diaries: number; specialDates: number; recentDiaries: Array<{ id: number; title: string; date: string; user: { username: string; diaryName: string } }> };
type AdminUser = { id: number; username: string; email: string; diaryName: string; role: string; _count: { diaries: number; specialDates: number } };

export function AdminPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);

  useEffect(() => {
    Promise.all([api<Overview>("/api/admin/overview"), api<AdminUser[]>("/api/admin/users")]).then(([o, u]) => {
      setOverview(o);
      setUsers(u);
    });
  }, []);

  if (!overview) return <div className="center-state">관리자 정보를 불러오는 중입니다.</div>;

  return (
    <section className="dashboard">
      <div className="toolbar">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>서비스 관리</h1>
        </div>
      </div>
      <div className="stats">
        <div className="stat"><strong>{overview.users}</strong><span>사용자</span></div>
        <div className="stat"><strong>{overview.diaries}</strong><span>일기</span></div>
        <div className="stat"><strong>{overview.specialDates}</strong><span>기념일</span></div>
      </div>
      <div className="panel table-panel">
        <h2>사용자 목록</h2>
        <table>
          <thead><tr><th>아이디</th><th>이메일</th><th>일기장</th><th>역할</th><th>기록</th></tr></thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.username}</td><td>{user.email}</td><td>{user.diaryName}</td><td>{user.role}</td><td>{user._count.diaries} / {user._count.specialDates}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
