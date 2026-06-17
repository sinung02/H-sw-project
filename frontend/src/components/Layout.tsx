import { CalendarDays, LogOut, Shield, UserRound } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => navigate("/")}>
          <span className="brand-mark">CC</span>
          <span>
            <strong>Coding Coggies</strong>
            <small>{user?.diaryName ?? "그림일기 캘린더"}</small>
          </span>
        </button>
        {user && (
          <nav className="nav">
            <NavLink to="/">
              <CalendarDays size={18} /> 달력
            </NavLink>
            <NavLink to="/profile">
              <UserRound size={18} /> 내 정보
            </NavLink>
            {user.role === "ADMIN" && (
              <NavLink to="/admin">
                <Shield size={18} /> 관리자
              </NavLink>
            )}
            <button onClick={logout} title="로그아웃">
              <LogOut size={18} /> 로그아웃
            </button>
          </nav>
        )}
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
