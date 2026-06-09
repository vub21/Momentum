import { describe, expect, it } from "vitest";
import { dashboardMetrics, taskProgress } from "@/lib/engines/analytics";
import { initialState } from "@/lib/sample-data";

describe("analytics engine", () => {
  it("calculates subtask progress", () => {
    const task = initialState.tasks[0];
    expect(taskProgress(task)).toBe(33);
  });

  it("summarizes today's dashboard metrics", () => {
    const metrics = dashboardMetrics(initialState, initialState.activeDate);
    expect(metrics.todaysTasks.length).toBeGreaterThan(0);
    expect(metrics.completionRate).toBeGreaterThan(0);
  });
});
