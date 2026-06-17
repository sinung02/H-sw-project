export function normalizeYyyyMmDd(value: string) {
  const compact = value.replaceAll("-", "");
  if (!/^\d{8}$/.test(compact)) throw new Error("날짜는 YYYYMMDD 또는 YYYY-MM-DD 형식이어야 합니다.");
  return compact;
}

export function toIsoDate(value: string) {
  const date = normalizeYyyyMmDd(value);
  return `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`;
}

export function formatDday(target: string, base = new Date()) {
  const targetDate = new Date(`${toIsoDate(target)}T00:00:00`);
  const baseDate = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const diff = Math.round((targetDate.getTime() - baseDate.getTime()) / 86400000);
  if (diff === 0) return "D-Day";
  return diff > 0 ? `D-${diff}` : `D+${Math.abs(diff)}`;
}

export function monthGrid(yyyymm: string) {
  if (!/^\d{6}$/.test(yyyymm)) throw new Error("월은 YYYYMM 형식이어야 합니다.");
  const year = Number(yyyymm.slice(0, 4));
  const month = Number(yyyymm.slice(4, 6));
  const first = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0).getDate();
  const cells: { date: string | null; dayNumber: number | null; inMonth: boolean; isFuture: boolean; isToday: boolean }[] = [];
  const today = new Date();
  const todayKey = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}`;

  for (let i = 0; i < first.getDay(); i += 1) {
    cells.push({ date: null, dayNumber: null, inMonth: false, isFuture: false, isToday: false });
  }
  for (let day = 1; day <= lastDay; day += 1) {
    const key = `${year}${String(month).padStart(2, "0")}${String(day).padStart(2, "0")}`;
    cells.push({ date: key, dayNumber: day, inMonth: true, isFuture: key > todayKey, isToday: key === todayKey });
  }
  while (cells.length < 42) cells.push({ date: null, dayNumber: null, inMonth: false, isFuture: false, isToday: false });
  return cells;
}
