import { z } from "zod";
import { userService } from "../services/userService.js";

const profileSchema = z.object({
  email: z.string().email().optional(),
  diaryName: z.string().min(2).max(40).optional(),
  password: z.string().min(8).optional()
});

export const userController = {
  updateMe: async (req, res) => res.json(await userService.updateMe(req.user!.id, profileSchema.parse(req.body))),
  adminOverview: async (_req, res) => res.json(await userService.adminOverview()),
  adminUsers: async (_req, res) => res.json(await userService.listUsers())
} satisfies Record<string, import("express").RequestHandler>;
