import { cn } from "@/lib/utils";
import type { DailySnapshot } from "@/types/productivity";

type StreakCalendarProps = {
  history: DailySnapshot[];
};

export function StreakCalendar({ history }: StreakCalendarProps) {
  const days = history.slice(-28);

  return (
    <div className="grid grid-cols-7 gap-1.5">
      {days.map((day) => (
        <div
          key={day.date}
          aria-label={`${day.date} ${day.completionRate}% complete`}
          className={cn("aspect-square rounded-sm bg-muted", day.completionRate >= 100 && "bg-success", day.completionRate >= 80 && day.completionRate < 100 && "bg-primary", day.completionRate >= 50 && day.completionRate < 80 && "bg-warning")}
        />
      ))}
    </div>
  );
}
