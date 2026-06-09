import { addDays, format, parseISO, subDays } from "date-fns";
import type { DailySnapshot, Habit, Task } from "@/types/productivity";
import { dateKey } from "@/lib/engines/recurrence";

export function calculateCurrentDailyStreak(history: DailySnapshot[], today = dateKey()) {
  const completedDates = new Set(
    history.filter((snapshot) => snapshot.completionRate >= 100).map((snapshot) => snapshot.date)
  );
  let cursor = parseISO(today);
  let streak = 0;

  while (completedDates.has(format(cursor, "yyyy-MM-dd"))) {
    streak += 1;
    cursor = subDays(cursor, 1);
  }

  return streak;
}

export function calculateLongestStreak(dates: string[]) {
  const sortedDates = [...new Set(dates)].sort();
  let longest = 0;
  let current = 0;
  let previous: string | null = null;

  for (const currentDate of sortedDates) {
    if (!previous) {
      current = 1;
    } else {
      const expected = format(addDays(parseISO(previous), 1), "yyyy-MM-dd");
      current = expected === currentDate ? current + 1 : 1;
    }

    longest = Math.max(longest, current);
    previous = currentDate;
  }

  return longest;
}

export function groupStreak(groupId: string, tasks: Task[], history: DailySnapshot[]) {
  const completedGroupDates = new Set(
    tasks
      .filter((task) => task.groupId === groupId && task.completedAt)
      .map((task) => task.completedAt?.slice(0, 10))
      .filter(Boolean) as string[]
  );

  return {
    current: calculateLongestStreak([...completedGroupDates].slice(-60)),
    longest: Math.max(calculateLongestStreak([...completedGroupDates]), calculateCurrentDailyStreak(history))
  };
}

export function habitScore(habit: Habit, periodDates: string[]) {
  if (!periodDates.length) return 0;
  const completed = periodDates.filter((day) => habit.completions[day]).length;
  return Math.round((completed / periodDates.length) * 100);
}
