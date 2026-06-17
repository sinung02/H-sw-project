import { z } from "zod";
import { calendarService } from "../services/calendarService.js";

export const calendarController = {
  month: async (req, res) => {
    const { month } = z.object({ month: z.string().regex(/^\d{6}$/) }).parse(req.query);
    res.json(await calendarService.month(req.user!.id, month));
  }
} satisfies Record<string, import("express").RequestHandler>;
