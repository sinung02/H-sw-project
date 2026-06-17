import { Save, Upload } from "lucide-react";
import { FormEvent, useState } from "react";
import type { Diary } from "../types";
import { toDateInput } from "../api";

const feelings = ["좋음", "보통", "슬픔", "화남"];
const weathers = ["맑음", "흐림", "비", "눈"];

export function DiaryForm({
  initial,
  fixedDate,
  onSubmit
}: {
  initial?: Diary;
  fixedDate?: string;
  onSubmit: (form: FormData) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [date, setDate] = useState(toDateInput(initial?.date ?? fixedDate ?? new Date().toISOString().slice(0, 10).replaceAll("-", "")));
  const [feelingCode, setFeelingCode] = useState(initial?.feelingCode ?? 1);
  const [weatherCode, setWeatherCode] = useState(initial?.weatherCode ?? 1);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!title.trim()) return setError("제목을 입력하세요.");
    if (!content.trim()) return setError("내용을 입력하세요.");
    const form = new FormData();
    form.set("title", title.trim());
    form.set("content", content.trim());
    form.set("date", date);
    form.set("feelingCode", String(feelingCode));
    form.set("weatherCode", String(weatherCode));
    if (file) form.set("image", file);
    setSaving(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : "저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="panel form-panel" onSubmit={submit}>
      <div className="form-grid">
        <label>
          날짜
          <input type="date" value={date} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} disabled={Boolean(initial || fixedDate)} />
        </label>
        <label>
          제목
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="오늘의 제목" maxLength={80} />
        </label>
      </div>
      <label>
        내용
        <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={8} placeholder="사진과 함께 오늘의 이야기를 남겨보세요." />
      </label>
      <div className="segmented-row">
        <fieldset>
          <legend>기분</legend>
          {feelings.map((label, index) => (
            <button key={label} type="button" className={feelingCode === index + 1 ? "active" : ""} onClick={() => setFeelingCode(index + 1)}>
              {label}
            </button>
          ))}
        </fieldset>
        <fieldset>
          <legend>날씨</legend>
          {weathers.map((label, index) => (
            <button key={label} type="button" className={weatherCode === index + 1 ? "active" : ""} onClick={() => setWeatherCode(index + 1)}>
              {label}
            </button>
          ))}
        </fieldset>
      </div>
      <label className="file-picker">
        <Upload size={18} />
        <span>{file?.name ?? initial?.imageName ?? "이미지 선택"}</span>
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>
      {error && <p className="form-error">{error}</p>}
      <button className="primary-btn" disabled={saving}>
        <Save size={18} /> {saving ? "저장 중" : "저장"}
      </button>
    </form>
  );
}
