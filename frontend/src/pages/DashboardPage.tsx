import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, toDateInput, yyyymm } from "../api";
import { useAuth } from "../auth";
import type { CalendarDay, Diary, SpecialDate } from "../types";

const feelingLabels = ["", "좋음", "보통", "슬픔", "화남"];
const weatherLabels = ["", "맑음", "흐림", "비", "눈"];

function moveMonth(month: string, offset: number) {
  const date = new Date(Number(month.slice(0, 4)), Number(month.slice(4, 6)) - 1 + offset, 1);
  return yyyymm(date);
}

export function DashboardPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const month = params.get("month") ?? yyyymm();
  const [days, setDays] = useState<CalendarDay[]>([]);
  const [specialDates, setSpecialDates] = useState<SpecialDate[]>([]);
  const [diaries, setDiaries] = useState<Diary[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [calendar, list] = await Promise.all([
        api<{ days: CalendarDay[]; specialDates: SpecialDate[] }>(`/api/calendar?month=${month}`),
        api<{ items: Diary[] }>(`/api/diaries?month=${month}&q=${encodeURIComponent(q)}&limit=6`)
      ]);
      setDays(calendar.days);
      setSpecialDates(calendar.specialDates);
      setDiaries(list.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "화면을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [month]);

  const title = useMemo(() => `${month.slice(0, 4)}년 ${Number(month.slice(4, 6))}월`, [month]);
  const todayText = useMemo(() => new Date().toISOString().slice(0, 10), []);

  return (
    <section className="dashboard">
      <div className="toolbar">
        <div>
          <span className="eyebrow">오늘은 {todayText}</span>
          <h1>{user?.diaryName ?? "그림"} 일기장 {title}</h1>
        </div>
        <div className="toolbar-actions">
          <button className="icon-btn" onClick={() => setParams({ month: moveMonth(month, -1) })} title="이전 달"><ChevronLeft /></button>
          <button className="secondary-btn" onClick={() => setParams({ month: yyyymm() })}>Today</button>
          <button className="icon-btn" onClick={() => setParams({ month: moveMonth(month, 1) })} title="다음 달"><ChevronRight /></button>
          <Link className="primary-btn" to="/special-dates"><Plus size={18} /> 기념일</Link>
        </div>
      </div>

      {error && <div className="error-state">{error}</div>}
      {loading ? (
        <div className="center-state">캘린더를 불러오는 중입니다.</div>
      ) : (
        <div className="dashboard-grid">
          <div className="panel calendar-panel">
            <div className="week-row">{["일", "월", "화", "수", "목", "금", "토"].map((d) => <strong key={d}>{d}</strong>)}</div>
            <div className="month-grid">
              {days.map((day, index) => (
                <button
                  key={`${day.date ?? "empty"}-${index}`}
                  className={`day-cell ${day.isToday ? "today" : ""} ${day.diary ? "has-diary" : ""} ${day.isFuture ? "disabled" : ""}`}
                  disabled={!day.date || day.isFuture}
                  onClick={() => navigate(day.diary ? `/diaries/${day.diary.id}` : `/diaries/new?date=${day.date}`)}
                >
                  <span>{day.dayNumber}</span>
                  {day.diary && <b>{day.diary.title}</b>}
                  {day.specialDates.slice(0, 2).map((sd) => <i key={sd.id} style={{ background: sd.color }}>{sd.name}</i>)}
                </button>
              ))}
            </div>
          </div>

          <aside className="side-stack">
            <div className="panel sidebar-panel">
              <div className="today-info">오늘은 {todayText}</div>
              <h2>기념일</h2>
              {specialDates.length === 0 ? <p className="empty-text">등록된 기념일이 없습니다.</p> : specialDates.map((sd) => (
                <div className="special-item" key={sd.id}>
                  <span style={{ background: sd.color }} />
                  <p><strong>{sd.displayText}</strong>{sd.name}</p>
                </div>
              ))}
            </div>
            <div className="panel">
              <h2>일기 검색</h2>
              <div className="search-row">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="제목 또는 내용" />
                <button className="secondary-btn" onClick={load}>검색</button>
              </div>
              {diaries.length === 0 ? <p className="empty-text">이번 달 일기가 없습니다.</p> : diaries.map((diary) => (
                <Link to={`/diaries/${diary.id}`} className="diary-list-item" key={diary.id}>
                  <strong>{toDateInput(diary.date)} · {diary.title}</strong>
                  <small>{feelingLabels[diary.feelingCode]} · {weatherLabels[diary.weatherCode]}</small>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
