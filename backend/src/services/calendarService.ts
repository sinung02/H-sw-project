import { diaryRepository } from "../repositories/diaryRepository.js";
import { specialDateRepository } from "../repositories/specialDateRepository.js";
import { formatDday, monthGrid, toIsoDate } from "../utils/date.js";

export const calendarService = {
  async month(userId: number, yyyymm: string) {
    const [diaries, specialDates] = await Promise.all([
      diaryRepository.list({ where: { userId, date: { startsWith: yyyymm } } }),
      specialDateRepository.list({
        userId,
        OR: [{ type: 2, date: { startsWith: yyyymm } }, { type: 1, date: { gte: yyyymm + "01" } }]
      })
    ]);

    const diaryByDate = new Map(diaries.map((d) => [d.date, d]));
    const specialByDate = new Map<string, typeof specialDates>();
    for (const item of specialDates) {
      specialByDate.set(item.date, [...(specialByDate.get(item.date) ?? []), item]);
    }

    return {
      month: yyyymm,
      days: monthGrid(yyyymm).map((cell) => ({
        ...cell,
        diary: cell.date && diaryByDate.has(cell.date) ? diaryByDate.get(cell.date) : null,
        specialDates: cell.date ? specialByDate.get(cell.date) ?? [] : []
      })),
      specialDates: specialDates.map((item) => ({
        ...item,
        displayText: item.type === 1 ? formatDday(item.date) : toIsoDate(item.date)
      }))
    };
  }
};
