# Momentum Architecture

Momentum is a mobile-first Next.js 15 PWA with a local-first client store and Supabase as the production backend.

## Folder Structure

- `app/` contains the App Router screens, auth callback, and API routes.
- `components/app/` contains product components such as task cards, habit cards, charts, and workspace badges.
- `components/ui/` contains reusable ShadCN-style primitives.
- `lib/engines/` contains recurrence, reset, streak, and analytics logic.
- `lib/supabase/` contains browser and server Supabase clients.
- `supabase/migrations/` contains PostgreSQL schema, RLS, indexes, and scheduler functions.
- `public/` contains PWA manifest, service worker, and install icon.

## API Architecture

- `POST /api/tasks` validates and creates authenticated tasks.
- `GET /api/search?q=` searches tasks, habits, and groups for the active user.
- `POST /api/daily-reset` runs the midnight reset RPC using `x-reset-secret`.
- `GET /auth/callback` exchanges Supabase OAuth codes for sessions.

## Offline and Sync

The app persists a complete working set in `localStorage` via Zustand. Mutations mark records as `pending`; a production sync worker can replay those changes to Supabase when `navigator.onLine` returns true. Conflicts should compare `updated_at`, keep the newest server-safe value, and surface unresolved records with `syncState: "conflict"`.

## Security

- Supabase RLS scopes every user-owned table by `auth.uid()`.
- API routes validate input with Zod and use a lightweight per-process rate limiter.
- Middleware protects authenticated API routes.
- CSP, frame, content-type, and referrer headers are configured in `next.config.ts`.

## Daily Reset

Client reset keeps the offline experience current. The production reset lives in `public.run_daily_reset()` and should be invoked by Supabase cron or an external scheduler at midnight per deployment timezone.
