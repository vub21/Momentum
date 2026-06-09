import type { DailySnapshot } from "@/types/productivity";

export function BarTrend({ history }: { history: DailySnapshot[] }) {
  const values = history.slice(-7);

  return (
    <div className="flex h-28 items-end gap-2">
      {values.map((day) => (
        <div className="flex flex-1 flex-col items-center gap-2" key={day.date}>
          <div className="w-full rounded-sm bg-primary/15">
            <div
              className="rounded-sm bg-primary transition-all"
              style={{ height: `${Math.max(12, day.productivityScore)}px` }}
            />
          </div>
          <span className="text-[10px] font-semibold text-muted-foreground">{day.date.slice(5)}</span>
        </div>
      ))}
    </div>
  );
}

export function LineTrend({ history }: { history: DailySnapshot[] }) {
  const values = history.slice(-7);
  const points = values
    .map((day, index) => `${(index / Math.max(1, values.length - 1)) * 100},${100 - day.completionRate}`)
    .join(" ");

  return (
    <svg viewBox="0 0 100 100" className="h-28 w-full overflow-visible">
      <polyline fill="none" points={points} stroke="hsl(var(--accent))" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
      {values.map((day, index) => (
        <circle
          key={day.date}
          cx={(index / Math.max(1, values.length - 1)) * 100}
          cy={100 - day.completionRate}
          fill="hsl(var(--card))"
          r="3"
          stroke="hsl(var(--accent))"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}
