# Deployment — Stop the Bullying API (free tier)

Status (2026-12-03): the API is verified working locally and is fully
deployment-ready, but it is **not yet public**. Every free host requires an
account in Wesley's name, and creating accounts/credentials for him is the
one step that cannot be done for him. The steps below are the whole job —
about 10 minutes, no credit card.

## Recommended host: Render (free)

Why Render: free Node web service + free Postgres in one place, no credit
card required, and this project ships a `render.yaml` Blueprint so Render
configures everything (database, secrets, start command) automatically.

Free-tier limits to know: the web service sleeps after 15 minutes idle
(first request takes ~1 minute to wake), 750 free instance hours/month,
and the free Postgres (1 GB) **expires 30 days after creation** (14-day
grace period, then deleted). Perfect for testing with Mel; not permanent.

### The steps (Wesley)

1. **Put the project in a GitHub repo** (free GitHub account if needed):
   create an empty private repo, then push this folder
   (`stop-the-bullying-mvp`). `.env` is git-ignored, so no secrets go up.
2. **Create a free Render account** at render.com (sign up with GitHub).
3. In Render: **New + → Blueprint** → connect the repo from step 1 →
   **Apply**. Render reads `render.yaml` and creates:
   - web service `stop-the-bullying-api` (builds from `server/`,
     auto-applies the database schema on start)
   - free Postgres `stop-the-bullying-db`, wired in as `DATABASE_URL`
   - a generated `JWT_SECRET`
4. When the deploy finishes, the API is at
   `https://stop-the-bullying-api.onrender.com`
   Check `https://stop-the-bullying-api.onrender.com/health` → `{"ok":true}`.
5. **Point the phone app at it:** copy `mobile/.env.example` to
   `mobile/.env`, uncomment the `EXPO_PUBLIC_API_URL` line with the URL
   from step 4, and restart Expo.

### Alternatives (if Render doesn't suit)

- **Database elsewhere + Render for the API:** Neon or Supabase free
  Postgres don't expire like Render's (Neon scales to zero; Supabase
  pauses after ~1 week idle). Create the database there, run
  `server/sql/schema.sql` in its SQL console, and set `DATABASE_URL`
  (plus `DATABASE_SSL=true`) on the Render service instead.
- Koyeb's free service requires a card with a pre-authorization hold, and
  Fly.io has no free tier for new accounts — neither fits "all free, no
  card".

## Local verification (2026-12-03)

Re-verified from scratch on this machine: fresh PostgreSQL, schema applied,
API started in production mode — `GET /health` → `{"ok":true}`, register
(tester@stop-the-bullying.test) → 201, token issued, `GET /profiles` with
the token → 200, `GET /me` → 200. `npm run db:init` (used by the hosted
start command) ran twice against a fresh database, exit 0 both times.
