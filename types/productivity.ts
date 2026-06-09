export type Priority = "critical" | "high" | "medium" | "low";
export type TaskStatus = "pending" | "in_progress" | "completed" | "archived";
export type RecurrenceType = "none" | "daily" | "weekdays" | "weekly" | "monthly" | "custom";
export type HabitFrequency = "daily" | "weekly" | "custom";
export type PlannerSlot = "morning" | "afternoon" | "evening";

export type RecurrenceRule = {
  type: RecurrenceType;
  interval?: number;
  daysOfWeek?: number[];
  dayOfMonth?: number;
};

export type WorkspaceGroup = {
  id: string;
  name: string;
  icon: string;
  color: string;
  order: number;
  archived: boolean;
  createdAt: string;
};

export type Subtask = {
  id: string;
  title: string;
  completed: boolean;
};

export type Task = {
  id: string;
  groupId: string;
  title: string;
  description?: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string;
  dueTime?: string;
  recurrence: RecurrenceRule;
  tags: string[];
  notes?: string;
  attachments: string[];
  subtasks: Subtask[];
  plannerSlot?: PlannerSlot;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  syncState: "synced" | "pending" | "conflict";
};

export type Habit = {
  id: string;
  groupId: string;
  name: string;
  frequency: HabitFrequency;
  targetPerPeriod: number;
  reminderTime?: string;
  color: string;
  currentStreak: number;
  longestStreak: number;
  recoveryStreak: number;
  completions: Record<string, boolean>;
};

export type Achievement = {
  id: string;
  name: string;
  description: string;
  unlockedAt?: string;
  progress: number;
  target: number;
};

export type DailySnapshot = {
  date: string;
  completedTasks: number;
  completedHabits: number;
  completionRate: number;
  productivityScore: number;
};

export type AppState = {
  groups: WorkspaceGroup[];
  tasks: Task[];
  habits: Habit[];
  achievements: Achievement[];
  history: DailySnapshot[];
  xp: number;
  level: number;
  activeDate: string;
  lastResetDate: string;
};
