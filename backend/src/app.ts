import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "node:path";
import fs from "node:fs";
import { config } from "./config.js";
import { router } from "./routes/index.js";
import { errorHandler } from "./middleware/errorHandler.js";

export const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(path.resolve(config.uploadDir)));
app.use("/api", router);

const frontendDir = path.resolve("public");
if (fs.existsSync(path.join(frontendDir, "index.html"))) {
  app.use(express.static(frontendDir));
  app.get("*", (req, res, next) => {
    if (req.path === "/api" || req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) return next();
    return res.sendFile(path.join(frontendDir, "index.html"));
  });
}

app.use((_req, res) => res.status(404).json({ message: "API 경로를 찾을 수 없습니다." }));
app.use(errorHandler);
