"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { initialState } from "@/lib/sample-data";
import { dashboardMetrics } from "@/lib/engines/analytics";
import { generateNextTaskOccurrence } from "@/lib/engines/recurrence";
import { applyDailyReset } from "@/lib/engines/reset";
import type { AppState, Habit, RecurrenceRule, Task, WorkspaceGroup } from "@/types/productivity";

type QuickAddPayload =
  | { type: "task"; title: string; groupId: string; dueDate: string; recurrence?: RecurrenceRule }
  | { type: "habit"; title: string; groupId: string }
  | { type: "group"; title: string; color: string };

type MomentumStore = AppState & {
  completeTask: (taskId: string) => void;
  toggleHabit: (habitId: string, date: string) => void;
  addQuickItem: (payload: QuickAddPayload) => void;
  reorderGroups: (groupIds: string[]) => void;
  archiveGroup: (groupId: string) => void;
  runDailyReset: (today?: string) => void;
  search: (query: string) => Array<Task | Habit | WorkspaceGroup>;
};

const now = () => new Date().toISOString();

export const useMomentumStore = create<MomentumStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      completeTask: (taskId) => {
        const state = get();
        const task = state.tasks.find((item) => item.id === taskId);
        if (!task || task.status === "completed") return;

        const completedTask: Task = {
          ...task,
          status: "completed",
          completedAt: now(),
          updatedAt: now(),
          subtasks: task.subtasks.map((subtask) => ({ ...subtask, completed: true })),
          syncState: "pending"
        };
        const nextTask = generateNextTaskOccurrence(completedTask);

        set({
          tasks: [
            ...state.tasks.map((item) => (item.id === taskId ? completedTask : item)),
            ...(nextTask ? [nextTask] : [])
          ],
          xp: state.xp + 20,
          level: Math.floor((state.xp + 20) / 250) + 1
        });
      },
      toggleHabit: (habitId, date) => {
        const state = get();
        set({
          habits: state.habits.map((habit) => {
            if (habit.id !== habitId) return habit;
            const nextValue = !habit.completions[date];
            return {
              ...habit,
              completions: { ...habit.completions, [date]: nextValue },
              currentStreak: Math.max(0, habit.currentStreak + (nextValue ? 1 : -1)),
              longestStreak: nextValue ? Math.max(habit.longestStreak, habit.currentStreak + 1) : habit.longestStreak
            };
          }),
          xp: state.xp + 10
        });
      },
      addQuickItem: (payload) => {
        const state = get();
        if (payload.type === "group") {
          const group: WorkspaceGroup = {
            id: crypto.randomUUID(),
            name: payload.title,
            icon: "folder",
            color: payload.color,
            order: state.groups.length + 1,
            archived: false,
            createdAt: now()
          };
          set({ groups: [...state.groups, group] });
          return;
        }

        if (payload.type === "habit") {
          const habit: Habit = {
            id: crypto.randomUUID(),
            groupId: payload.groupId,
            name: payload.title,
            frequency: "daily",
            targetPerPeriod: 1,
            color: "#22C55E",
            currentStreak: 0,
            longestStreak: 0,
            recoveryStreak: 0,
            completions: {}
          };
          set({ habits: [...state.habits, habit] });
          return;
        }

        const task: Task = {
          id: crypto.randomUUID(),
          groupId: payload.groupId,
          title: payload.title,
          priority: "medium",
          status: "pending",
          dueDate: payload.dueDate,
          recurrence: payload.recurrence ?? { type: "none" },
          tags: [],
          attachments: [],
          subtasks: [],
          createdAt: now(),
          updatedAt: now(),
          syncState: "pending"
        };
        set({ tasks: [...state.tasks, task] });
      },
      reorderGroups: (groupIds) => {
        const state = get();
        set({
          groups: state.groups.map((group) => ({
            ...group,
            order: groupIds.indexOf(group.id) + 1 || group.order
          }))
        });
      },
      archiveGroup: (groupId) => {
        const state = get();
        set({ groups: state.groups.map((group) => (group.id === groupId ? { ...group, archived: true } : group)) });
      },
      runDailyReset: (today) => set(applyDailyReset(get(), today)),
      search: (query) => {
        const state = get();
        const normalized = query.trim().toLowerCase();
        if (!normalized) return [];
        return [...state.tasks, ...state.habits, ...state.groups].filter((item) => {
          const searchable = JSON.stringify(item).toLowerCase();
          return searchable.includes(normalized);
        });
      }
    }),
    {
      name: "momentum-local-store",
      version: 1,
      partialize: (state) => ({
        groups: state.groups,
        tasks: state.tasks,
        habits: state.habits,
        achievements: state.achievements,
        history: state.history,
        xp: state.xp,
        level: state.level,
        activeDate: state.activeDate,
        lastResetDate: state.lastResetDate
      })
    }
  )
);

export function useDashboardMetrics() {
  return useMomentumStore((state) => dashboardMetrics(state));
}
