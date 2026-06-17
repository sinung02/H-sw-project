import { specialDateRepository } from "../repositories/specialDateRepository.js";
import { AppError } from "../utils/AppError.js";
import { formatDday, normalizeYyyyMmDd, toIsoDate } from "../utils/date.js";

const colors = ["#ef767a", "#456990", "#49beaa", "#eeb868", "#7d5ba6", "#2f9c95", "#d95d39", "#6c8ead"];

function display(item: { date: string; type: number }) {
  return item.type === 1 ? formatDday(item.date) : toIsoDate(item.date);
}

function map(item: Awaited<ReturnType<typeof specialDateRepository.findById>> extends infer T ? NonNullable<T> : never) {
  return { ...item, displayText: display(item) };
}

async function assertOwner(id: number, userId: number) {
  const item = await specialDateRepository.findById(id);
  if (!item) throw new AppError(404, "기념일을 찾을 수 없습니다.");
  if (item.userId !== userId) throw new AppError(403, "본인의 기념일만 접근할 수 있습니다.");
  return item;
}

export const specialDateService = {
  async create(userId: number, data: { date: string; type: number; name: string; color?: string }) {
    const item = await specialDateRepository.create({
      userId,
      date: normalizeYyyyMmDd(data.date),
      type: data.type,
      name: data.name,
      color: data.color ?? colors[Math.floor(Math.random() * colors.length)]
    });
    return map(item);
  },

  async list(userId: number) {
    const items = await specialDateRepository.list({ userId });
    return items.map(map);
  },

  async update(id: number, userId: number, data: { date: string; type: number; name: string; color?: string }) {
    await assertOwner(id, userId);
    const item = await specialDateRepository.update(id, {
      date: normalizeYyyyMmDd(data.date),
      type: data.type,
      name: data.name,
      ...(data.color ? { color: data.color } : {})
    });
    return map(item);
  },

  async delete(id: number, userId: number) {
    await assertOwner(id, userId);
    await specialDateRepository.delete(id);
  }
};
