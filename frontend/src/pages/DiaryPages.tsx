import { Edit3, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, toDateInput } from "../api";
import { DiaryForm } from "../components/DiaryForm";
import type { Diary } from "../types";

const feelings = ["", "좋음", "보통", "슬픔", "화남"];
const weathers = ["", "맑음", "흐림", "비", "눈"];

export function DiaryCreatePage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const fixedDate = params.get("date") ?? undefined;

  return (
    <section className="narrow-page">
      <h1>일기 쓰기</h1>
      <DiaryForm fixedDate={fixedDate} onSubmit={async (form) => {
        await api<Diary>("/api/diaries", { method: "POST", form });
        navigate("/");
      }} />
    </section>
  );
}

export function DiaryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [diary, setDiary] = useState<Diary | null>(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      setDiary(await api<Diary>(`/api/diaries/${id}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : "일기를 불러오지 못했습니다.");
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function remove() {
    if (!confirm("일기를 삭제하면 복구할 수 없습니다. 삭제할까요?")) return;
    await api(`/api/diaries/${id}`, { method: "DELETE" });
    navigate("/");
  }

  if (error) return <div className="error-state">{error}</div>;
  if (!diary) return <div className="center-state">일기를 불러오는 중입니다.</div>;

  if (editing) {
    return (
      <section className="narrow-page">
        <h1>일기 수정</h1>
        <DiaryForm initial={diary} onSubmit={async (form) => {
          await api<Diary>(`/api/diaries/${diary.id}`, { method: "PUT", form });
          setEditing(false);
          await load();
        }} />
      </section>
    );
  }

  return (
    <section className="narrow-page">
      <div className="detail-card">
        <div className="detail-head">
          <div>
            <span className="eyebrow">{toDateInput(diary.date)}</span>
            <h1>{diary.title}</h1>
            <p>{feelings[diary.feelingCode]} · {weathers[diary.weatherCode]}</p>
          </div>
          <div className="toolbar-actions">
            <button className="secondary-btn" onClick={() => setEditing(true)}><Edit3 size={18} /> 수정</button>
            <button className="danger-btn" onClick={remove}><Trash2 size={18} /> 삭제</button>
          </div>
        </div>
        {diary.imageUrl && <img className="diary-image" src={diary.imageUrl} alt={diary.title} />}
        <p className="diary-content">{diary.content}</p>
        <Link className="secondary-btn" to="/">캘린더로 돌아가기</Link>
      </div>
    </section>
  );
}
