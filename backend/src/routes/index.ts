import { Router } from "express";
import { authController } from "../controllers/authController.js";
import { calendarController } from "../controllers/calendarController.js";
import { diaryController } from "../controllers/diaryController.js";
import { specialDateController } from "../controllers/specialDateController.js";
import { userController } from "../controllers/userController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

export const router = Router();

router.get("/health", (_req, res) => res.json({ ok: true, service: "image-diary-api" }));

router.post("/auth/register", asyncHandler(authController.register));
router.post("/auth/login", asyncHandler(authController.login));
router.post("/auth/email-code", asyncHandler(authController.emailCode));
router.get("/auth/me", requireAuth, asyncHandler(authController.me));

router.patch("/users/me", requireAuth, asyncHandler(userController.updateMe));

router.get("/calendar", requireAuth, asyncHandler(calendarController.month));

router.get("/diaries", requireAuth, asyncHandler(diaryController.list));
router.post("/diaries", requireAuth, upload.single("image"), asyncHandler(diaryController.create));
router.get("/diaries/:id", requireAuth, asyncHandler(diaryController.get));
router.put("/diaries/:id", requireAuth, upload.single("image"), asyncHandler(diaryController.update));
router.delete("/diaries/:id", requireAuth, asyncHandler(diaryController.delete));

router.get("/special-dates", requireAuth, asyncHandler(specialDateController.list));
router.post("/special-dates", requireAuth, asyncHandler(specialDateController.create));
router.put("/special-dates/:id", requireAuth, asyncHandler(specialDateController.update));
router.delete("/special-dates/:id", requireAuth, asyncHandler(specialDateController.delete));

router.get("/admin/overview", requireAuth, requireAdmin, asyncHandler(userController.adminOverview));
router.get("/admin/users", requireAuth, requireAdmin, asyncHandler(userController.adminUsers));
