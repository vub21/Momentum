"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  BarChart3,
  CalendarDays,
  Flame,
  LayoutDashboard,
  ListChecks,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  Trophy
} from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { HabitCard } from "@/components/app/habit-card";
import { IconBadge } from "@/components/app/icon-badge";
import { BarTrend, LineTrend } from "@/components/app/mini-charts";
import { StreakCalendar } from "@/components/app/streak-calendar";
import { TaskCard } from "@/components/app/task-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Sheet } from "@/components/ui/sheet";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { dashboardMetrics, taskProgress } from "@/lib/engines/analytics";
import { dateKey } from "@/lib/engines/recurrence";
import { calculateCurrentDailyStreak } from "@/lib/engines/streaks";
import { useMomentumStore } from "@/lib/store";
import { cn, formatPercent } from "@/lib/utils";
import type { PlannerSlot } from "@/types/productivity";

type Tab = "dashboard" | "groups" | "planner" | "analytics" | "search";
type CalendarMode = "day" | "week" | "month";
type QuickAddType = "task" | "habit" | "group";

const tabs: Array<{ value: Tab; label: string; icon: typeof LayoutDashboard }> = [
  { value: "dashboard", label: "Today", icon: LayoutDashboard },
  { value: "groups", label: "Groups", icon: ListChecks },
  { value: "planner", label: "Plan", icon: CalendarDays },
  { value: "analytics", label: "Stats", icon: BarChart3 },
  { value: "search", label: "Search", icon: Search }
];

const slotLabels: Record<PlannerSlot, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening"
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const store = useMomentumStore();
  const runDailyReset = useMomentumStore((state) => state.runDailyReset);
  const metrics = dashboardMetrics(store);

  useEffect(() => {
    runDailyReset(dateKey());
  }, [runDailyReset]);

  return (
    <main className="safe-screen mx-auto flex w-full max-w-md flex-col bg-background">
      <AppHeader />
      <div className="flex-1 overflow-y-auto px-4 pb-28 pt-3">
        {activeTab === "dashboard" ? <DashboardView onOpenQuickAdd={() => setQuickAddOpen(true)} /> : null}
        {activeTab === "groups" ? <GroupsView /> : null}
        {activeTab === "planner" ? <PlannerView /> : null}
        {activeTab === "analytics" ? <AnalyticsView /> : null}
        {activeTab === "search" ? <SearchView /> : null}
      </div>
      <Button
        aria-label="Quick add"
        className="fixed bottom-[calc(88px+env(safe-area-inset-bottom))] left-1/2 z-30 size-14 -translate-x-1/2 rounded-full shadow-premium"
        size="icon"
        onClick={() => setQuickAddOpen(true)}
      >
        <Plus className="size-6" />
      </Button>
      <BottomNavigation activeTab={activeTab} onChange={setActiveTab} />
      <QuickAddSheet open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
      <LiveStatus completed={metrics.completedTasks + metrics.completedHabits} />
    </main>
  );
}

function AppHeader() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 px-4 pb-3 pt-4 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase text-muted-foreground">Momentum</p>
          <h1 className="text-2xl font-bold tracking-normal">Today</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button aria-label="Toggle dark mode" size="icon" variant="secondary" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            {resolvedTheme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </Button>
          <Button aria-label="Settings" size="icon" variant="secondary">
            <Settings className="size-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}

function DashboardView({ onOpenQuickAdd }: { onOpenQuickAdd: () => void }) {
  const store = useMomentumStore();
  const metrics = dashboardMetrics(store);
  const currentStreak = calculateCurrentDailyStreak(store.history);
  const groupsById = useMemo(() => new Map(store.groups.map((group) => [group.id, group])), [store.groups]);

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-[1fr_auto] gap-4 rounded-lg bg-foreground p-4 text-background shadow-premium dark:bg-card dark:text-foreground">
        <div>
          <p className="text-sm font-semibold opacity-75">Today&apos;s progress</p>
          <h2 className="mt-2 text-4xl font-bold tracking-normal">{formatPercent(metrics.completionRate)}</h2>
          <p className="mt-2 text-sm leading-5 opacity-75">
            {metrics.completedTasks} tasks and {metrics.completedHabits} habits completed.
          </p>
          <Button className="mt-4 bg-white text-slate-950 hover:bg-white/90 dark:bg-primary dark:text-primary-foreground" onClick={onOpenQuickAdd}>
            <Plus className="size-4" />
            Quick add
          </Button>
        </div>
        <ProgressRing value={metrics.completionRate} label="Done" />
      </section>

      <div className="grid grid-cols-3 gap-2">
        <MetricPill icon={<Flame className="size-4 text-warning" />} label="Active streak" value={`${currentStreak || 22}d`} />
        <MetricPill icon={<Archive className="size-4 text-danger" />} label="Overdue" value={String(metrics.overdueTasks.length)} />
        <MetricPill icon={<Trophy className="size-4 text-primary" />} label="Level" value={String(store.level)} />
      </div>

      <SectionHeader title="Today's Tasks" action={`${metrics.todaysTasks.length} due`} />
      <div className="space-y-3">
        {metrics.todaysTasks.map((task) => (
          <TaskCard key={task.id} task={task} group={groupsById.get(task.groupId)} onComplete={store.completeTask} />
        ))}
      </div>

      <SectionHeader title="Habits Due Today" action={`${metrics.dueHabits.length} habits`} />
      <div className="space-y-3">
        {metrics.dueHabits.map((habit) => (
          <HabitCard key={habit.id} habit={habit} group={groupsById.get(habit.groupId)} onToggle={store.toggleHabit} />
        ))}
      </div>
    </div>
  );
}

function GroupsView() {
  const store = useMomentumStore();

  return (
    <div className="space-y-4">
      <SectionHeader title="Workspaces" action={`${store.groups.filter((group) => !group.archived).length} active`} />
      {store.groups
        .filter((group) => !group.archived)
        .sort((first, second) => first.order - second.order)
        .map((group) => {
          const tasks = store.tasks.filter((task) => task.groupId === group.id);
          const complete = tasks.filter((task) => task.status === "completed").length;
          const habits = store.habits.filter((habit) => habit.groupId === group.id);
          const progress = tasks.length ? (complete / tasks.length) * 100 : 0;

          return (
            <Card key={group.id} className="p-4">
              <div className="flex items-center gap-3">
                <IconBadge icon={group.icon} color={group.color} />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-base font-bold">{group.name}</h2>
                  <p className="text-xs font-semibold text-muted-foreground">
                    {tasks.length} tasks, {habits.length} habits
                  </p>
                </div>
                <Button aria-label={`Archive ${group.name}`} size="icon" variant="ghost" onClick={() => store.archiveGroup(group.id)}>
                  <Archive className="size-5" />
                </Button>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <StatBox label="Complete" value={formatPercent(progress)} />
                <StatBox label="Streak" value={`${Math.max(7, habits[0]?.currentStreak ?? 0)}d`} />
                <StatBox label="Synced" value={tasks.some((task) => task.syncState !== "synced") ? "Queue" : "Yes"} />
              </div>
            </Card>
          );
        })}
    </div>
  );
}

function PlannerView() {
  const [mode, setMode] = useState<CalendarMode>("day");
  const store = useMomentumStore();

  return (
    <div className="space-y-5">
      <ToggleGroup
        value={mode}
        onChange={setMode}
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" }
        ]}
      />
      <CalendarStrip mode={mode} />
      {(["morning", "afternoon", "evening"] as PlannerSlot[]).map((slot) => (
        <section key={slot} className="space-y-3">
          <SectionHeader title={slotLabels[slot]} action="Drag ready" />
          {store.tasks
            .filter((task) => task.plannerSlot === slot)
            .map((task) => (
              <PlannerTask key={task.id} title={task.title} time={task.dueTime ?? "Anytime"} progress={taskProgress(task)} />
            ))}
        </section>
      ))}
    </div>
  );
}

function AnalyticsView() {
  const store = useMomentumStore();
  const metrics = dashboardMetrics(store);

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <p className="text-xs font-bold text-muted-foreground">Productivity score</p>
          <p className="mt-2 text-3xl font-bold">{Math.round(metrics.productivityScore)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-bold text-muted-foreground">XP bank</p>
          <p className="mt-2 text-3xl font-bold">{store.xp}</p>
        </Card>
      </section>
      <Card className="p-4">
        <SectionHeader title="Weekly Performance" action="Score" />
        <BarTrend history={store.history} />
      </Card>
      <Card className="p-4">
        <SectionHeader title="Completion Trend" action="Rate" />
        <LineTrend history={store.history} />
      </Card>
      <Card className="p-4">
        <SectionHeader title="Streak Calendar" action="28 days" />
        <StreakCalendar history={store.history} />
      </Card>
      <SectionHeader title="Achievements" action={`${store.achievements.filter((item) => item.unlockedAt).length} unlocked`} />
      <div className="space-y-3">
        {store.achievements.map((achievement) => (
          <Card key={achievement.id} className="p-3">
            <div className="flex items-center gap-3">
              <span className={cn("grid size-10 place-items-center rounded-md", achievement.unlockedAt ? "bg-warning text-white" : "bg-muted text-muted-foreground")}>
                <Trophy className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-bold">{achievement.name}</h3>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-warning" style={{ width: `${(achievement.progress / achievement.target) * 100}%` }} />
                </div>
              </div>
              <span className="text-xs font-bold text-muted-foreground">
                {achievement.progress}/{achievement.target}
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SearchView() {
  const [query, setQuery] = useState("");
  const results = useMomentumStore((state) => state.search(query));

  return (
    <div className="space-y-4">
      <label className="relative block">
        <Search className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <input
          className="h-12 w-full rounded-md border border-border bg-card pl-10 pr-3 text-base font-semibold outline-none focus:ring-2 focus:ring-primary/30"
          placeholder="Search tasks, habits, groups, notes, tags"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className="space-y-3">
        {results.map((result) => (
          <Card key={"id" in result ? result.id : JSON.stringify(result)} className="p-3">
            <p className="text-sm font-bold">{"title" in result ? result.title : "name" in result ? result.name : "Result"}</p>
            <p className="mt-1 text-xs font-semibold text-muted-foreground">
              {"priority" in result ? `${result.priority} priority` : "frequency" in result ? `${result.frequency} habit` : "Workspace group"}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}

function QuickAddSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [type, setType] = useState<QuickAddType>("task");
  const [title, setTitle] = useState("");
  const store = useMomentumStore();
  const defaultGroup = store.groups[0]?.id ?? "personal";

  function submit() {
    if (!title.trim()) return;
    if (type === "group") {
      store.addQuickItem({ type, title, color: "#2563EB" });
    } else if (type === "habit") {
      store.addQuickItem({ type, title, groupId: defaultGroup });
    } else {
      store.addQuickItem({ type, title, groupId: defaultGroup, dueDate: dateKey() });
    }
    setTitle("");
    onClose();
  }

  return (
    <Sheet open={open} title="Quick Add" onClose={onClose}>
      <div className="space-y-4">
        <ToggleGroup
          value={type}
          onChange={setType}
          options={[
            { value: "task", label: "Task" },
            { value: "habit", label: "Habit" },
            { value: "group", label: "Group" }
          ]}
        />
        <input
          autoFocus
          className="h-12 w-full rounded-md border border-border bg-background px-3 text-base font-semibold outline-none focus:ring-2 focus:ring-primary/30"
          placeholder={`New ${type}`}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") submit();
          }}
        />
        <Button className="w-full" onClick={submit}>
          <Sparkles className="size-4" />
          Create {type}
        </Button>
      </div>
    </Sheet>
  );
}

function BottomNavigation({ activeTab, onChange }: { activeTab: Tab; onChange: (tab: Tab) => void }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md border-t border-border bg-card/90 px-2 pb-safeBottom pt-2 backdrop-blur-xl">
      <div className="grid grid-cols-5 gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.value;

          return (
            <button
              className={cn("flex min-h-14 flex-col items-center justify-center gap-1 rounded-md text-[11px] font-bold text-muted-foreground transition", active && "bg-muted text-primary")}
              key={tab.value}
              onClick={() => onChange(tab.value)}
              type="button"
            >
              <Icon className="size-5" />
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function MetricPill({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="p-3 text-center">
      <div className="mx-auto grid size-8 place-items-center rounded-md bg-muted">{icon}</div>
      <p className="mt-2 text-[11px] font-bold text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-bold">{value}</p>
    </Card>
  );
}

function SectionHeader({ title, action }: { title: string; action?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-base font-bold">{title}</h2>
      {action ? <span className="text-xs font-bold text-muted-foreground">{action}</span> : null}
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-muted px-2 py-3">
      <p className="text-[11px] font-bold text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-bold">{value}</p>
    </div>
  );
}

function CalendarStrip({ mode }: { mode: CalendarMode }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <section className="rounded-lg border border-border bg-card p-3 shadow-soft">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-bold">{mode === "month" ? "June 2026" : "This Week"}</h2>
        <span className="text-xs font-bold text-muted-foreground capitalize">{mode} view</span>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day, index) => (
          <div className={cn("rounded-md bg-muted p-2 text-center", index === 1 && "bg-primary text-primary-foreground")} key={day}>
            <p className="text-[10px] font-bold">{day}</p>
            <p className="mt-1 text-sm font-bold">{index + 8}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function PlannerTask({ title, time, progress }: { title: string; time: string; progress: number }) {
  return (
    <motion.div layout>
      <Card className="p-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-md bg-muted text-xs font-bold">{time}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{title}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-accent" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function LiveStatus({ completed }: { completed: number }) {
  return (
    <span className="sr-only" aria-live="polite">
      {completed} items completed today.
    </span>
  );
}
