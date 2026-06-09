"use client";

import { Check, Clock, MoreHorizontal } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { taskProgress } from "@/lib/engines/analytics";
import { cn } from "@/lib/utils";
import type { Task, WorkspaceGroup } from "@/types/productivity";

const priorityClasses = {
  critical: "bg-danger text-white",
  high: "bg-warning text-white",
  medium: "bg-primary text-white",
  low: "bg-muted text-muted-foreground"
};

type TaskCardProps = {
  task: Task;
  group?: WorkspaceGroup;
  onComplete: (id: string) => void;
};

export function TaskCard({ task, group, onComplete }: TaskCardProps) {
  const progress = taskProgress(task);
  const isComplete = task.status === "completed";

  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className={cn("p-3 transition", isComplete && "opacity-70")}>
        <div className="flex items-start gap-3">
          <Button
            aria-label={`Complete ${task.title}`}
            className={cn("mt-0.5 size-9 rounded-full", isComplete && "bg-success")}
            size="icon"
            variant={isComplete ? "primary" : "secondary"}
            onClick={() => onComplete(task.id)}
          >
            <Check className="size-4" />
          </Button>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className={cn("truncate text-sm font-bold", isComplete && "line-through")}>{task.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{task.description ?? group?.name}</p>
              </div>
              <Button aria-label="Task actions" size="icon" variant="ghost" className="size-8">
                <MoreHorizontal className="size-4" />
              </Button>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold text-muted-foreground">
              {task.dueTime ? (
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" />
                  {task.dueTime}
                </span>
              ) : null}
              <span className={cn("rounded-full px-2 py-1 capitalize", priorityClasses[task.priority])}>
                {task.priority}
              </span>
              {task.recurrence.type !== "none" ? (
                <span className="rounded-full bg-muted px-2 py-1 capitalize">{task.recurrence.type}</span>
              ) : null}
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
