import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";
import { config } from "../config.js";
import { AppError } from "../utils/AppError.js";

export type AuthUser = { id: number; role: Role; username: string };

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) return next(new AppError(401, "로그인이 필요합니다.", "UNAUTHORIZED"));

  try {
    req.user = jwt.verify(token, config.jwtSecret) as AuthUser;
    next();
  } catch {
    next(new AppError(401, "인증 토큰이 유효하지 않습니다.", "INVALID_TOKEN"));
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (req.user?.role !== Role.ADMIN) return next(new AppError(403, "관리자 권한이 필요합니다.", "FORBIDDEN"));
  next();
}
