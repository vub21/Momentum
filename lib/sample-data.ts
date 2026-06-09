import type { AppState } from "@/types/productivity";
import { dateKey } from "@/lib/engines/recurrence";

const today = dateKey();

export const initialState: AppState = {
  activeDate: today,
  lastResetDate: today,
  xp: 1840,
  level: 8,
  groups: [
    {
      id: "hotel-work",
      name: "Hotel Work",
      icon: "building",
      color: "#2563EB",
      order: 1,
      archived: false,
      createdAt: new Date().toISOString()
    },
    {
      id: "personal",
      name: "Personal",
      icon: "sparkles",
      color: "#22C55E",
      order: 2,
      archived: false,
      createdAt: new Date().toISOString()
    },
    {
      id: "career",
      name: "Career",
      icon: "briefcase",
      color: "#0EA5E9",
      order: 3,
      archived: false,
      createdAt: new Date().toISOString()
    },
    {
      id: "finance",
      name: "Finance",
      icon: "wallet",
      color: "#F59E0B",
      order: 4,
      archived: false,
      createdAt: new Date().toISOString()
    }
  ],
  tasks: [
    {
      id: "task-revenue",
      groupId: "hotel-work",
      title: "Daily revenue check",
      description: "Review occupancy, ADR, RevPAR, and variance notes.",
      priority: "critical",
      status: "in_progress",
      dueDate: today,
      dueTime: "09:00",
      recurrence: { type: "daily" },
      tags: ["hotel", "finance"],
      notes: "Compare pickup against the prior 7-day trend.",
      attachments: [],
      plannerSlot: "morning",
      subtasks: [
        { id: "sub-1", title: "Audit revenue report", completed: true },
        { id: "sub-2", title: "Confirm variance notes", completed: false },
        { id: "sub-3", title: "Send summary", completed: false }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      syncState: "synced"
    },
    {
      id: "task-attendance",
      groupId: "hotel-work",
      title: "Staff attendance review",
      priority: "high",
      status: "pending",
      dueDate: today,
      dueTime: "10:30",
      recurrence: { type: "weekdays" },
      tags: ["ops"],
      attachments: [],
      plannerSlot: "morning",
      subtasks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      syncState: "synced"
    },
    {
      id: "task-grocery",
      groupId: "personal",
      title: "Grocery shopping",
      priority: "medium",
      status: "pending",
      dueDate: today,
      dueTime: "18:30",
      recurrence: { type: "weekly" },
      tags: ["home"],
      attachments: [],
      plannerSlot: "evening",
      subtasks: [
        { id: "sub-4", title: "Vegetables", completed: false },
        { id: "sub-5", title: "Coffee", completed: false }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      syncState: "pending"
    }
  ],
  habits: [
    {
      id: "habit-gym",
      groupId: "personal",
      name: "Exercise",
      frequency: "daily",
      targetPerPeriod: 1,
      reminderTime: "06:30",
      color: "#22C55E",
      currentStreak: 45,
      longestStreak: 62,
      recoveryStreak: 3,
      completions: { [today]: true }
    },
    {
      id: "habit-reading",
      groupId: "personal",
      name: "Read 20 pages",
      frequency: "daily",
      targetPerPeriod: 1,
      reminderTime: "21:00",
      color: "#0EA5E9",
      currentStreak: 18,
      longestStreak: 31,
      recoveryStreak: 2,
      completions: {}
    },
    {
      id: "habit-investments",
      groupId: "finance",
      name: "Review investments",
      frequency: "weekly",
      targetPerPeriod: 2,
      color: "#F59E0B",
      currentStreak: 12,
      longestStreak: 20,
      recoveryStreak: 1,
      completions: { [today]: false }
    }
  ],
  achievements: [
    {
      id: "first-7",
      name: "First 7 Day Streak",
      description: "Complete all daily essentials for 7 days.",
      progress: 7,
      target: 7,
      unlockedAt: new Date().toISOString()
    },
    {
      id: "hundred-tasks",
      name: "100 Tasks Completed",
      description: "Build momentum with one hundred completed tasks.",
      progress: 86,
      target: 100
    },
    {
      id: "consistency-30",
      name: "30 Day Consistency",
      description: "Reach a 30-day productivity streak.",
      progress: 22,
      target: 30
    }
  ],
  history: [
    { date: "2026-06-03", completedTasks: 7, completedHabits: 3, completionRate: 82, productivityScore: 84 },
    { date: "2026-06-04", completedTasks: 9, completedHabits: 4, completionRate: 96, productivityScore: 93 },
    { date: "2026-06-05", completedTasks: 5, completedHabits: 3, completionRate: 74, productivityScore: 79 },
    { date: "2026-06-06", completedTasks: 8, completedHabits: 4, completionRate: 91, productivityScore: 90 },
    { date: "2026-06-07", completedTasks: 6, completedHabits: 2, completionRate: 68, productivityScore: 72 },
    { date: "2026-06-08", completedTasks: 10, completedHabits: 4, completionRate: 100, productivityScore: 98 }
  ]
};
