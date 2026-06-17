import { z } from "zod";
import { authService } from "../services/authService.js";

const registerSchema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_-]+$/),
  email: z.string().email(),
  password: z.string().min(8),
  diaryName: z.string().min(2).max(40)
});

const loginSchema = z.object({ username: z.string().min(1), password: z.string().min(1) });

export const authController = {
  register: async (req, res) => res.status(201).json(await authService.register(registerSchema.parse(req.body))),
  login: async (req, res) => {
    const body = loginSchema.parse(req.body);
    res.json(await authService.login(body.username, body.password));
  },
  me: async (req, res) => res.json(await authService.me(req.user!.id)),
  emailCode: async (req, res) => {
    z.object({ email: z.string().email() }).parse(req.body);
    const code = String(Math.floor(Math.random() * 900000) + 100000);
    res.json({ message: "개발 환경용 인증번호가 발급되었습니다.", code });
  }
} satisfies Record<string, import("express").RequestHandler>;
