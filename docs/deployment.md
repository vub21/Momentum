# Deployment Guide

## 1. Install

Run `npm install`, then copy `.env.example` to `.env.local` and fill Supabase keys.

## 2. Supabase

Create a Supabase project, run `supabase/migrations/001_initial_schema.sql`, enable Email, Google, and Apple auth providers, and create a private storage bucket for task attachments.

## 3. Scheduler

Configure Supabase cron or an external cron to call:

```bash
curl -X POST "$NEXT_PUBLIC_APP_URL/api/daily-reset" \
  -H "x-reset-secret: $DAILY_RESET_SECRET"
```

## 4. Deploy

Deploy to Vercel with the environment variables from `.env.example`. The service worker is registered in production and the manifest enables installable PWA behavior.

## 5. Testing Strategy

- Unit test engines in `lib/engines/` for recurrence, streaks, analytics, and reset snapshots.
- Component test task and habit completion flows with React Testing Library.
- Add Playwright mobile viewport tests for iPhone 15 Pro dashboard, quick add, bottom navigation, and dark mode.
- Add Supabase integration tests for RLS policies using authenticated test users.
