import type { Prisma } from "@prisma/client";
import { prisma } from "../prisma.js";

export const diaryRepository = {
  create: (data: Prisma.DiaryUncheckedCreateInput) => prisma.diary.create({ data }),
  findById: (id: number) => prisma.diary.findUnique({ where: { id } }),
  findByUserAndDate: (userId: number, date: string) => prisma.diary.findUnique({ where: { userId_date: { userId, date } } }),
  update: (id: number, data: Prisma.DiaryUpdateInput) => prisma.diary.update({ where: { id }, data }),
  delete: (id: number) => prisma.diary.delete({ where: { id } }),
  list: (args: Prisma.DiaryFindManyArgs) => prisma.diary.findMany(args),
  count: (where: Prisma.DiaryWhereInput) => prisma.diary.count({ where })
};
