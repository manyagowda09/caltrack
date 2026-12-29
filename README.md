# CalTrack

A full-stack nutrition and calorie tracker with three modes (Everyday,
Strength, Athlete) sharing one calculation engine, generic + curated
Indian regional foods, and real meal logging.

- **`client/`** — React + Vite + Tailwind frontend ([client/README.md](client/README.md))
- **`server/`** — Express + Prisma + PostgreSQL API, JWT auth ([server/README.md](server/README.md))

## Quick start

```bash
docker compose up -d                 # local Postgres

cd server && npm install && cp .env.example .env
npx prisma migrate dev && npx prisma db seed && npm run dev   # http://localhost:4000

cd client && npm install && cp .env.example .env
npm run dev                          # http://localhost:5173
```

Demo login: `demo@caltrack.app` / `caltrack-demo`.

Full local setup and cloud deployment (Neon + Render + Vercel) steps
are in **[DEPLOYMENT.md](DEPLOYMENT.md)**.

## Build status

All phases of the original spec are built:

1. **Frontend prototype** — onboarding, mode selection, dashboard, meal logging UI
2. **Calculation engine** — BMI, BMR (Mifflin–St Jeor), TDEE, calorie & macro targets
3. **Backend + database** — Express, Prisma, PostgreSQL schema/migrations
4. **Authentication** — bcrypt + JWT register/login, protected routes
5. **Real food data** — USDA FoodData Central integration with local-first search and caching
6. **Meal logging** — persisted to Postgres, find-or-create meal rows, serving-unit snapshots
7. **Dashboards + history** — 7-day calorie trend, weight tracking chart, day-by-day breakdown
8. **Quality + deployment** — automated tests, security middleware, deployment configs

`server/test/` has 16 automated tests covering auth, meal logging, and
food search/USDA fallback — run them with `npm test` inside `server/`.

## What's intentionally out of scope for v1

- **Saved/recent foods** are session-only (frontend state, no backend
  table) — a deliberate scope trim, not an oversight.
- **Editing** height/weight/goals after onboarding isn't wired up yet;
  re-running onboarding updates them.
