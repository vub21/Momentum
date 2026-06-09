import { describe, expect, it } from "vitest";
import { calculateLongestStreak } from "@/lib/engines/streaks";

describe("streak engine", () => {
  it("finds longest consecutive date run", () => {
    expect(calculateLongestStreak(["2026-06-01", "2026-06-02", "2026-06-04", "2026-06-05", "2026-06-06"])).toBe(3);
  });
});
