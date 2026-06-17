const API_BASE = import.meta.env.VITE_API_URL ?? "";

type RequestOptions = RequestInit & { form?: FormData };

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getToken() {
  return localStorage.getItem("imageDiaryToken");
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem("imageDiaryToken", token);
  else localStorage.removeItem("imageDiaryToken");
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (!options.form && options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body: options.form ?? options.body
  });

  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(response.status, data.message ?? "요청 처리에 실패했습니다.");
  return data;
}

export const yyyymm = (date = new Date()) => `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}`;
export const toDateInput = (value: string) => `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
export const fromDateInput = (value: string) => value.replaceAll("-", "");
