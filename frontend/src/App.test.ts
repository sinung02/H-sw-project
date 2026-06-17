import { describe, expect, it } from "vitest";
import { fromDateInput, toDateInput } from "./api";

describe("date formatting", () => {
  it("converts date formats", () => {
    expect(toDateInput("20260617")).toBe("2026-06-17");
    expect(fromDateInput("2026-06-17")).toBe("20260617");
  });
});
