import { addDays, addMonths, addWeeks, format, isWeekend, parseISO } from "date-fns";
import type { RecurrenceRule, Task } from "@/types/productivity";

export const dateKey = (date = new Date()) => format(date, "yyyy-MM-dd");

export function isDueToday(dueDate: string, today = dateKey()) {
  return dueDate === today;
}

export function isOverdue(dueDate: string, today = dateKey()) {
  return dueDate < today;
}

export function nextOccurrenceDate(dueDate: string, rule: RecurrenceRule): string | null {
  if (rule.type === "none") return null;

  const base = parseISO(dueDate);
  const interval = rule.interval ?? 1;

  if (rule.type === "daily") return dateKey(addDays(base, interval));

  if (rule.type === "weekdays") {
    let next = addDays(base, 1);
    while (isWeekend(next)) next = addDays(next, 1);
    return dateKey(next);
  }

  if (rule.type === "weekly") return dateKey(addWeeks(base, interval));
  if (rule.type === "monthly") return dateKey(addMonths(base, interval));

  if (rule.type === "custom" && rule.daysOfWeek?.length) {
    let next = addDays(base, 1);
    for (let day = 0; day < 14; day += 1) {
      if (rule.daysOfWeek.includes(next.getDay())) return dateKey(next);
      next = addDays(next, 1);
    }
  }

  return dateKey(addDays(base, interval));
}

export function generateNextTaskOccurrence(task: Task): Task | null {
  const nextDate = nextOccurrenceDate(task.dueDate, task.recurrence);
  if (!nextDate) return null;

  const now = new Date().toISOString();

  return {
    ...task,
    id: crypto.randomUUID(),
    status: "pending",
    dueDate: nextDate,
    completedAt: undefined,
    createdAt: now,
    updatedAt: now,
    subtasks: task.subtasks.map((subtask) => ({ ...subtask, completed: false })),
    syncState: "pending"
  };
}
