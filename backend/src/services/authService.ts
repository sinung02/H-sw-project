import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { userRepository } from "../repositories/userRepository.js";
import { config } from "../config.js";
import { AppError } from "../utils/AppError.js";

function sign(user: { id: number; role: string; username: string }) {
  const options: SignOptions = { expiresIn: config.jwtExpiresIn as SignOptions["expiresIn"] };
  return jwt.sign({ id: user.id, role: user.role, username: user.username }, config.jwtSecret, options);
}

function safeUser(user: { id: number; username: string; email: string; diaryName: string; role: string; createdAt: Date }) {
  return { id: user.id, username: user.username, email: user.email, diaryName: user.diaryName, role: user.role, createdAt: user.createdAt };
}

export const authService = {
  async register(data: { username: string; email: string; password: string; diaryName: string }) {
    if (await userRepository.findByUsername(data.username)) throw new AppError(409, "이미 사용 중인 아이디입니다.");
    if (await userRepository.findByEmail(data.email)) throw new AppError(409, "이미 사용 중인 이메일입니다.");
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await userRepository.create({ ...data, passwordHash });
    return { token: sign(user), user: safeUser(user) };
  },

  async login(username: string, password: string) {
    const user = await userRepository.findByUsername(username);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new AppError(401, "아이디 또는 비밀번호가 일치하지 않습니다.");
    return { token: sign(user), user: safeUser(user) };
  },

  async me(id: number) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError(404, "사용자를 찾을 수 없습니다.");
    return safeUser(user);
  }
};
