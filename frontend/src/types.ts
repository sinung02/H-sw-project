export type Role = "USER" | "ADMIN";

export type User = {
  id: number;
  username: string;
  email: string;
  diaryName: string;
  role: Role;
  createdAt: string;
};

export type Diary = {
  id: number;
  title: string;
  content: string;
  date: string;
  feelingCode: number;
  weatherCode: number;
  imageUrl?: string | null;
  imageName?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SpecialDate = {
  id: number;
  date: string;
  type: 1 | 2;
  color: string;
  name: string;
  displayText: string;
};

export type CalendarDay = {
  date: string | null;
  dayNumber: number | null;
  inMonth: boolean;
  isFuture: boolean;
  isToday: boolean;
  diary: Diary | null;
  specialDates: SpecialDate[];
};
