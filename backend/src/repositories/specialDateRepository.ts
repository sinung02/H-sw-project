import type { Prisma } from "@prisma/client";
import { prisma } from "../prisma.js";

export const specialDateRepository = {
  create: (data: Prisma.SpecialDateUncheckedCreateInput) => prisma.specialDate.create({ data }),
  findById: (id: number) => prisma.specialDate.findUnique({ where: { id } }),
  update: (id: number, data: Prisma.SpecialDateUpdateInput) => prisma.specialDate.update({ where: { id }, data }),
  delete: (id: number) => prisma.specialDate.delete({ where: { id } }),
  list: (where: Prisma.SpecialDateWhereInput) => prisma.specialDate.findMany({ where, orderBy: [{ type: "asc" }, { date: "asc" }] })
};
