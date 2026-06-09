import type { AppState, DailySnapshot, Task } from "@/types/productivity";
import { dateKey, isDueToday, isOverdue } from "@/lib/engines/recurrence";
import { clamp } from "@/lib/utils";

export function taskProgress(task: Task) {
  if (!task.subtasks.length) return task.status === "completed" ? 100 : task.status === "in_progress" ? 45 : 0;
  const completed = task.subtasks.filter((subtask) => subtask.completed).length;
  return Math.round((completed / task.subtasks.length) * 100);
}

export function dashboardMetrics(state: AppState, today = dateKey()) {
  const todaysTasks = state.tasks.filter((task) => !task.status.includes("archived") && isDueToday(task.dueDate, today));
  const completedTasks = todaysTasks.filter((task) => task.status === "completed").length;
  const dueHabits = state.habits.filter((habit) => habit.frequency === "daily" || habit.frequency === "custom");
  const completedHabits = dueHabits.filter((habit) => habit.completions[today]).length;
  const denominator = Math.max(1, todaysTasks.length + dueHabits.length);
  const completionRate = ((completedTasks + completedHabits) / denominator) * 100;
  const overdueTasks = state.tasks.filter((task) => task.status !== "completed" && isOverdue(task.dueDate, today));

  return {
    todaysTasks,
    overdueTasks,
    dueHabits,
    completedTasks,
    completedHabits,
    completionRate: clamp(completionRate),
    productivityScore: clamp(completionRate * 0.72 + state.level * 2.8)
  };
}

export function createDailySnapshot(state: AppState, today = dateKey()): DailySnapshot {
  const metrics = dashboardMetrics(state, today);

  return {
    date: today,
    completedTasks: metrics.completedTasks,
    completedHabits: metrics.completedHabits,
    completionRate: Math.round(metrics.completionRate),
    productivityScore: Math.round(metrics.productivityScore)
  };
}

export function weeklyTrend(history: DailySnapshot[]) {
  return history.slice(-7).map((snapshot) => ({
    label: snapshot.date.slice(5),
    score: snapshot.productivityScore,
    completion: snapshot.completionRate
  }));
}
