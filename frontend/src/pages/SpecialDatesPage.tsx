import { Plus, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { api, toDateInput } from "../api";
import type { SpecialDate } from "../types";

const palette = ["#ef767a", "#456990", "#49beaa", "#eeb868", "#7d5ba6", "#2f9c95"];

export function SpecialDatesPage() {
  const [items, setItems] = useState<SpecialDate[]>([]);
  const [editing, setEditing] = useState<SpecialDate | null>(null);
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), type: 1, name: "", color: palette[0] });
  const [error, setError] = useState("");

  async function load() {
    setItems(await api<SpecialDate[]>("/api/special-dates"));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      if (editing) await api(`/api/special-dates/${editing.id}`, { method: "PUT", body: JSON.stringify(form) });
      else await api("/api/special-dates", { method: "POST", body: JSON.stringify(form) });
      setEditing(null);
      setForm({ date: new Date().toISOString().slice(0, 10), type: 1, name: "", color: palette[0] });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "저장에 실패했습니다.");
    }
  }

  async function remove(id: number) {
    if (!confirm("기념일을 삭제할까요?")) return;
    await api(`/api/special-dates/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <section className="dashboard">
      <div className="toolbar">
        <div>
          <span className="eyebrow">Special Dates</span>
          <h1>기념일 관리</h1>
        </div>
      </div>
      <div className="dashboard-grid">
        <form className="panel form-panel" onSubmit={submit}>
          <h2>{editing ? "기념일 수정" : "기념일 제작"}</h2>
          <label>종류<select value={form.type} onChange={(e) => setForm({ ...form, type: Number(e.target.value) })}><option value={1}>D-day</option><option value={2}>지정 기념일</option></select></label>
          <label>날짜<input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
          <label>이름<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="기념일 이름" /></label>
          <div className="swatches">{palette.map((color) => <button type="button" key={color} className={form.color === color ? "selected" : ""} style={{ background: color }} onClick={() => setForm({ ...form, color })} />)}</div>
          {error && <p className="form-error">{error}</p>}
          <button className="primary-btn"><Plus size={18} /> 저장</button>
        </form>
        <div className="panel">
          <h2>목록</h2>
          {items.length === 0 ? <p className="empty-text">등록된 기념일이 없습니다.</p> : items.map((item) => (
            <div className="special-row" key={item.id}>
              <button className="special-info" onClick={() => {
                setEditing(item);
                setForm({ date: toDateInput(item.date), type: item.type, name: item.name, color: item.color });
              }}>
                <span style={{ background: item.color }} />
                <strong>{item.displayText}</strong>
                <small>{item.name}</small>
              </button>
              <button className="icon-btn" onClick={() => remove(item.id)} title="삭제"><Trash2 size={17} /></button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
