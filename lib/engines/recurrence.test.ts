import { describe, expect, it } from "vitest";
import { nextOccurrenceDate } from "@/lib/engines/recurrence";

describe("nextOccurrenceDate", () => {
  it("advances daily tasks", () => {
    expect(nextOccurrenceDate("2026-06-09", { type: "daily" })).toBe("2026-06-10");
  });

  it("skips weekends for weekday recurrence", () => {
    expect(nextOccurrenceDate("2026-06-12", { type: "weekdays" })).toBe("2026-06-15");
  });

  it("supports monthly recurrence", () => {
    expect(nextOccurrenceDate("2026-06-09", { type: "monthly" })).toBe("2026-07-09");
  });
});
