import fs from "node:fs/promises";
import path from "node:path";
import type { Prisma } from "@prisma/client";
import { diaryRepository } from "../repositories/diaryRepository.js";
import { AppError } from "../utils/AppError.js";
import { normalizeYyyyMmDd } from "../utils/date.js";
import { publicUploadPath } from "../middleware/upload.js";
import { config } from "../config.js";

function mapDiary(diary: NonNullable<Awaited<ReturnType<typeof diaryRepository.findById>>>) {
  return { ...diary, imageUrl: publicUploadPath(diary.imagePath) };
}

async function assertOwner(id: number, userId: number) {
  const diary = await diaryRepository.findById(id);
  if (!diary) throw new AppError(404, "일기를 찾을 수 없습니다.");
  if (diary.userId !== userId) throw new AppError(403, "본인의 일기만 접근할 수 있습니다.");
  return diary;
}

export const diaryService = {
  async create(userId: number, data: { title: string; content: string; date: string; feelingCode: number; weatherCode: number }, file?: Express.Multer.File) {
    const date = normalizeYyyyMmDd(data.date);
    if (await diaryRepository.findByUserAndDate(userId, date)) throw new AppError(409, "이미 해당 날짜에 작성한 일기가 있습니다.");
    const diary = await diaryRepository.create({
      ...data,
      date,
      userId,
      imagePath: file?.filename,
      imageName: file?.originalname
    });
    return mapDiary(diary);
  },

  async list(userId: number, query: { month?: string; q?: string; feelingCode?: number; weatherCode?: number; page: number; limit: number; sort: "dateAsc" | "dateDesc" }) {
    const where: Prisma.DiaryWhereInput = { userId };
    if (query.month) where.date = { startsWith: query.month };
    if (query.q) where.OR = [{ title: { contains: query.q, mode: "insensitive" } }, { content: { contains: query.q, mode: "insensitive" } }];
    if (query.feelingCode) where.feelingCode = query.feelingCode;
    if (query.weatherCode) where.weatherCode = query.weatherCode;
    const [items, total] = await Promise.all([
      diaryRepository.list({ where, orderBy: { date: query.sort === "dateAsc" ? "asc" : "desc" }, skip: (query.page - 1) * query.limit, take: query.limit }),
      diaryRepository.count(where)
    ]);
    return { items: items.map(mapDiary), total, page: query.page, limit: query.limit };
  },

  async get(id: number, userId: number) {
    return mapDiary(await assertOwner(id, userId));
  },

  async update(id: number, userId: number, data: { title: string; content: string; feelingCode: number; weatherCode: number }, file?: Express.Multer.File) {
    const current = await assertOwner(id, userId);
    const updated = await diaryRepository.update(id, {
      title: data.title,
      content: data.content,
      feelingCode: data.feelingCode,
      weatherCode: data.weatherCode,
      ...(file ? { imagePath: file.filename, imageName: file.originalname } : {})
    });
    if (file && current.imagePath) await fs.unlink(path.join(config.uploadDir, current.imagePath)).catch(() => undefined);
    return mapDiary(updated);
  },

  async delete(id: number, userId: number) {
    const current = await assertOwner(id, userId);
    await diaryRepository.delete(id);
    if (current.imagePath) await fs.unlink(path.join(config.uploadDir, current.imagePath)).catch(() => undefined);
  }
};
