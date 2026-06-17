import { describe, expect, it } from "vitest";
import { formatDday, monthGrid, normalizeYyyyMmDd } from "./date.js";

describe("date utils", () => {
  it("normalizes dates", () => {
    expect(normalizeYyyyMmDd("2026-06-17")).toBe("20260617");
  });

  it("builds a 42 cell month grid", () => {
    expect(monthGrid("202606")).toHaveLength(42);
  });

  it("formats d-day labels", () => {
    expect(formatDday("20260620", new Date("2026-06-17T00:00:00"))).toBe("D-3");
  });
});
