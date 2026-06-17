import { z } from "zod";
import { specialDateService } from "../services/specialDateService.js";

const schema = z.object({
  date: z.string(),
  type: z.coerce.number().int().refine((v) => v === 1 || v === 2),
  name: z.string().min(1).max(60),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional()
});

export const specialDateController = {
  create: async (req, res) => res.status(201).json(await specialDateService.create(req.user!.id, schema.parse(req.body))),
  list: async (req, res) => res.json(await specialDateService.list(req.user!.id)),
  update: async (req, res) => res.json(await specialDateService.update(Number(req.params.id), req.user!.id, schema.parse(req.body))),
  delete: async (req, res) => {
    await specialDateService.delete(Number(req.params.id), req.user!.id);
    res.status(204).send();
  }
} satisfies Record<string, import("express").RequestHandler>;
