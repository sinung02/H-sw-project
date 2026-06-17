import { z } from "zod";
import { diaryService } from "../services/diaryService.js";

const bodySchema = z.object({
  title: z.string().min(1).max(80),
  content: z.string().min(1).max(4000),
  date: z.string().optional(),
  feelingCode: z.coerce.number().int().min(1).max(4),
  weatherCode: z.coerce.number().int().min(1).max(4)
});

export const diaryController = {
  create: async (req, res) => {
    const body = bodySchema.extend({ date: z.string() }).parse(req.body);
    res.status(201).json(await diaryService.create(req.user!.id, body, req.file));
  },
  list: async (req, res) => {
    const query = z
      .object({
        month: z.string().regex(/^\d{6}$/).optional(),
        q: z.string().optional(),
        feelingCode: z.coerce.number().int().min(1).max(4).optional(),
        weatherCode: z.coerce.number().int().min(1).max(4).optional(),
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(50).default(12),
        sort: z.enum(["dateAsc", "dateDesc"]).default("dateDesc")
      })
      .parse(req.query);
    res.json(await diaryService.list(req.user!.id, query));
  },
  get: async (req, res) => res.json(await diaryService.get(Number(req.params.id), req.user!.id)),
  update: async (req, res) => {
    const body = bodySchema.omit({ date: true }).parse(req.body);
    res.json(await diaryService.update(Number(req.params.id), req.user!.id, body, req.file));
  },
  delete: async (req, res) => {
    await diaryService.delete(Number(req.params.id), req.user!.id);
    res.status(204).send();
  }
} satisfies Record<string, import("express").RequestHandler>;
