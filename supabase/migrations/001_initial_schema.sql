create extension if not exists pgcrypto;

create type public.task_status as enum ('pending', 'in_progress', 'completed', 'archived');
create type public.priority_level as enum ('critical', 'high', 'medium', 'low');
create type public.habit_frequency as enum ('daily', 'weekly', 'custom');
create type public.notification_channel as enum ('push', 'browser', 'email');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  timezone text not null default 'America/Chicago',
  xp integer not null default 0,
  level integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (length(name) between 1 and 120),
  icon text not null default 'folder',
  color text not null default '#2563EB',
  sort_order integer not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  group_id uuid not null references public.groups(id) on delete cascade,
  parent_task_id uuid references public.tasks(id) on delete cascade,
  title text not null check (length(title) between 1 and 180),
  description text,
  priority public.priority_level not null default 'medium',
  status public.task_status not null default 'pending',
  due_date date,
  due_time time,
  recurrence_rule jsonb not null default '{"type":"none"}',
  tags text[] not null default '{}',
  notes text,
  progress integer not null default 0 check (progress between 0 and 100),
  planner_slot text check (planner_slot in ('morning', 'afternoon', 'evening')),
  completed_at timestamptz,
  archived_at timestamptz,
  source_task_id uuid references public.tasks(id) on delete set null,
  search_vector tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(notes, '')), 'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.task_attachments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  task_id uuid not null references public.tasks(id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  file_type text,
  file_size bigint,
  created_at timestamptz not null default now()
);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  group_id uuid not null references public.groups(id) on delete cascade,
  name text not null check (length(name) between 1 and 160),
  frequency public.habit_frequency not null default 'daily',
  frequency_rule jsonb not null default '{}',
  target_per_period integer not null default 1 check (target_per_period > 0),
  reminder_time time,
  color text not null default '#22C55E',
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  completed_on date not null,
  completed_at timestamptz not null default now(),
  metadata jsonb not null default '{}',
  unique (habit_id, completed_on)
);

create table public.streaks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  scope text not null check (scope in ('overall', 'group', 'habit')),
  scope_id uuid,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  recovery_streak integer not null default 0,
  last_completed_on date,
  updated_at timestamptz not null default now(),
  unique (user_id, scope, scope_id)
);

create table public.daily_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  snapshot_on date not null,
  completed_tasks integer not null default 0,
  completed_habits integer not null default 0,
  completion_rate numeric(5,2) not null default 0,
  productivity_score integer not null default 0,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now(),
  unique (user_id, snapshot_on)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete cascade,
  habit_id uuid references public.habits(id) on delete cascade,
  channel public.notification_channel not null default 'push',
  title text not null,
  body text,
  scheduled_for timestamptz not null,
  sent_at timestamptz,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text not null,
  target integer not null,
  xp_reward integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.user_achievements (
  user_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  progress integer not null default 0,
  unlocked_at timestamptz,
  primary key (user_id, achievement_id)
);

create index groups_user_sort_idx on public.groups (user_id, archived_at, sort_order);
create index tasks_user_due_status_idx on public.tasks (user_id, due_date, status);
create index tasks_group_status_idx on public.tasks (group_id, status);
create index tasks_tags_gin_idx on public.tasks using gin (tags);
create index tasks_search_idx on public.tasks using gin (search_vector);
create index habits_user_group_idx on public.habits (user_id, group_id, archived_at);
create index habit_completions_user_date_idx on public.habit_completions (user_id, completed_on desc);
create index daily_snapshots_user_date_idx on public.daily_snapshots (user_id, snapshot_on desc);
create index notifications_user_due_idx on public.notifications (user_id, scheduled_for) where sent_at is null;

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.tasks enable row level security;
alter table public.task_attachments enable row level security;
alter table public.habits enable row level security;
alter table public.habit_completions enable row level security;
alter table public.streaks enable row level security;
alter table public.daily_snapshots enable row level security;
alter table public.notifications enable row level security;
alter table public.user_achievements enable row level security;

create policy "profiles are self-owned" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "groups are self-owned" on public.groups for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tasks are self-owned" on public.tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "attachments are self-owned" on public.task_attachments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "habits are self-owned" on public.habits for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "habit completions are self-owned" on public.habit_completions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "streaks are self-owned" on public.streaks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "snapshots are self-owned" on public.daily_snapshots for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notifications are self-owned" on public.notifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user achievements are self-owned" on public.user_achievements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "achievements are readable" on public.achievements for select using (true);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.run_daily_reset()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.daily_snapshots (
    user_id,
    snapshot_on,
    completed_tasks,
    completed_habits,
    completion_rate,
    productivity_score,
    payload
  )
  select
    profiles.id,
    current_date - interval '1 day',
    coalesce(task_counts.completed_tasks, 0),
    coalesce(habit_counts.completed_habits, 0),
    case
      when coalesce(task_counts.total_tasks, 0) + coalesce(habit_counts.total_habits, 0) = 0 then 0
      else round(((coalesce(task_counts.completed_tasks, 0) + coalesce(habit_counts.completed_habits, 0))::numeric /
        (coalesce(task_counts.total_tasks, 0) + coalesce(habit_counts.total_habits, 0))) * 100, 2)
    end,
    least(100, coalesce(task_counts.completed_tasks, 0) * 8 + coalesce(habit_counts.completed_habits, 0) * 6),
    jsonb_build_object('source', 'daily_reset')
  from public.profiles
  left join lateral (
    select
      count(*) filter (where status = 'completed') as completed_tasks,
      count(*) as total_tasks
    from public.tasks
    where tasks.user_id = profiles.id
      and tasks.due_date = current_date - interval '1 day'
      and tasks.archived_at is null
  ) task_counts on true
  left join lateral (
    select
      count(*) filter (where completed_on = current_date - interval '1 day') as completed_habits,
      count(*) as total_habits
    from public.habits
    left join public.habit_completions on habit_completions.habit_id = habits.id
      and habit_completions.completed_on = current_date - interval '1 day'
    where habits.user_id = profiles.id
      and habits.archived_at is null
      and habits.frequency in ('daily', 'custom')
  ) habit_counts on true
  on conflict (user_id, snapshot_on) do update set
    completed_tasks = excluded.completed_tasks,
    completed_habits = excluded.completed_habits,
    completion_rate = excluded.completion_rate,
    productivity_score = excluded.productivity_score,
    payload = excluded.payload;
end;
$$;

insert into public.achievements (code, name, description, target, xp_reward) values
  ('first_7_day_streak', 'First 7 Day Streak', 'Complete daily essentials for 7 days.', 7, 150),
  ('first_100_tasks', 'First 100 Tasks Completed', 'Complete your first 100 tasks.', 100, 300),
  ('thirty_day_consistency', '30 Day Consistency', 'Keep a 30-day consistency streak.', 30, 500)
on conflict (code) do nothing;
