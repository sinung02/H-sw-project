import bcrypt from "bcryptjs";
import { prisma } from "../prisma.js";
import { userRepository } from "../repositories/userRepository.js";
import { AppError } from "../utils/AppError.js";

export const userService = {
  async updateMe(id: number, data: { email?: string; diaryName?: string; password?: string }) {
    if (data.email) {
      const owner = await userRepository.findByEmail(data.email);
      if (owner && owner.id !== id) throw new AppError(409, "이미 사용 중인 이메일입니다.");
    }
    const user = await userRepository.updateProfile(id, {
      email: data.email,
      diaryName: data.diaryName,
      passwordHash: data.password ? await bcrypt.hash(data.password, 10) : undefined
    });
    return { id: user.id, username: user.username, email: user.email, diaryName: user.diaryName, role: user.role };
  },

  async adminOverview() {
    const [users, diaries, specialDates] = await Promise.all([prisma.user.count(), prisma.diary.count(), prisma.specialDate.count()]);
    const recentDiaries = await prisma.diary.findMany({ take: 6, orderBy: { createdAt: "desc" }, include: { user: { select: { username: true, diaryName: true } } } });
    return { users, diaries, specialDates, recentDiaries };
  },

  listUsers: () => userRepository.list()
};
