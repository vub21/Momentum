"use client";

import { Bell, CheckCircle2, Flame } from "lucide-react";
import { Card } from "@/components/ui/card";
import { dateKey } from "@/lib/engines/recurrence";
import { cn } from "@/lib/utils";
import type { Habit, WorkspaceGroup } from "@/types/productivity";

type HabitCardProps = {
  habit: Habit;
  group?: WorkspaceGroup;
  onToggle: (id: string, date: string) => void;
};

export function HabitCard({ habit, group, onToggle }: HabitCardProps) {
  const today = dateKey();
  const completed = habit.completions[today];

  return (
    <Card className="p-3">
      <button className="flex w-full items-center gap-3 text-left" onClick={() => onToggle(habit.id, today)} type="button">
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-md text-white transition",
            completed ? "bg-success" : "bg-muted text-muted-foreground"
          )}
          style={completed ? undefined : { color: habit.color }}
        >
          <CheckCircle2 className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">{habit.name}</span>
          <span className="mt-1 flex items-center gap-2 text-[11px] font-semibold text-muted-foreground">
            <Flame className="size-3.5 text-warning" />
            {habit.currentStreak} day streak
            {habit.reminderTime ? <Bell className="size-3.5" /> : null}
            {habit.reminderTime}
          </span>
        </span>
        <span className="text-right text-[11px] font-bold text-muted-foreground">
          {group?.name}
          <span className="block text-sm text-foreground">{completed ? "Done" : "Due"}</span>
        </span>
      </button>
    </Card>
  );
}
