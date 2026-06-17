import { prisma } from "../prisma.js";

export const userRepository = {
  findByUsername: (username: string) => prisma.user.findUnique({ where: { username } }),
  findByEmail: (email: string) => prisma.user.findUnique({ where: { email } }),
  findById: (id: number) => prisma.user.findUnique({ where: { id } }),
  create: (data: { username: string; email: string; passwordHash: string; diaryName: string }) => prisma.user.create({ data }),
  updateProfile: (id: number, data: { email?: string; diaryName?: string; passwordHash?: string }) => prisma.user.update({ where: { id }, data }),
  list: () => prisma.user.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, username: true, email: true, diaryName: true, role: true, createdAt: true, _count: { select: { diaries: true, specialDates: true } } } })
};
