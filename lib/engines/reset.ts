import { addDays, parseISO } from "date-fns";
import type { AppState } from "@/types/productivity";
import { createDailySnapshot } from "@/lib/engines/analytics";
import { dateKey } from "@/lib/engines/recurrence";

export function applyDailyReset(state: AppState, today = dateKey()): AppState {
  if (state.lastResetDate === today) return state;

  const previousDate = state.lastResetDate || dateKey(addDays(parseISO(today), -1));
  const snapshot = createDailySnapshot(state, previousDate);

  return {
    ...state,
    activeDate: today,
    lastResetDate: today,
    history: [...state.history.filter((item) => item.date !== snapshot.date), snapshot],
    tasks: state.tasks.map((task) =>
      task.dueDate === today && task.status !== "archived"
        ? { ...task, status: task.status === "completed" ? "completed" : "pending", updatedAt: new Date().toISOString() }
        : task
    )
  };
}
