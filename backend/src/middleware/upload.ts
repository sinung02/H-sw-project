import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { config } from "../config.js";
import { AppError } from "../utils/AppError.js";

fs.mkdirSync(config.uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, config.uploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safeName}`);
  }
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) return cb(new AppError(400, "이미지 파일만 업로드할 수 있습니다."));
    cb(null, true);
  }
});

export function publicUploadPath(filename?: string | null) {
  return filename ? `/uploads/${path.basename(filename)}` : null;
}
