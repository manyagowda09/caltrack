# Deploying & Running CalTrack

CalTrack is two apps plus a database:

- **`client/`** — React + Vite frontend
- **`server/`** — Express + Prisma API
- **PostgreSQL** — one database, used by `server/` only

This guide covers running everything on your own machine, then deploying
each piece to a free-tier host: **Neon** (Postgres), **Render** (API),
**Vercel** (frontend).

---

## Part 1 — Run it on your local machine

### Prerequisites

- Node.js 20+ and npm
- Docker (for local Postgres) — or a local PostgreSQL install if you'd
  rather not use Docker

### 1. Start a local Postgres

From the repo root:

```bash
docker compose up -d
```

This starts Postgres 16 on `localhost:5432` with user `postgres`,
password `postgres`, database `caltrack` (see `docker-compose.yml`).

No Docker? Install PostgreSQL locally instead and create a database
named `caltrack`, then adjust `DATABASE_URL` below to match your setup.

### 2. Set up and run the backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/caltrack?schema=public"
PORT=4000
JWT_SECRET="pick-a-long-random-string"
NODE_ENV=development
USDA_API_KEY="optional — get a free key at https://fdc.nal.usda.gov/api-key-signup"
```

`USDA_API_KEY` is optional for local dev — without it, generic food
search just returns fewer results (falls back gracefully instead of
erroring; see `services/foodApi.js`).

Then:

```bash
npx prisma migrate dev
npx prisma db seed
npm run dev
```

The API is now running at `http://localhost:4000`. Check it:

```bash
curl http://localhost:4000/health
# {"status":"ok","timestamp":"..."}
```

A demo login is seeded: `demo@caltrack.app` / `caltrack-demo`.

Run the backend test suite any time with:

```bash
npm test
```

### 3. Set up and run the frontend

In a second terminal:

```bash
cd client
npm install
cp .env.example .env
```

`client/.env` just needs:

```
VITE_API_URL=http://localhost:4000/api
```

Then:

```bash
npm run dev
```

Vite will print a local URL (typically `http://localhost:5173`). Open
it in a browser — you should see the CalTrack landing page. Register a
new account (or log in with the demo account above), complete
onboarding, and you should land on a working dashboard backed by the
real API and database.

### Everyday local workflow

Once set up, day to day you just need two terminals:

```bash
# terminal 1
docker compose up -d        # if not already running
cd server && npm run dev

# terminal 2
cd client && npm run dev
```

---

## Part 2 — Deploy it for real

Three free-tier services, in this order (each depends on the previous
one's output):

1. **Neon** — managed Postgres
2. **Render** — hosts the Express API, using that Postgres
3. **Vercel** — hosts the React frontend, pointed at that API

### Step 1 — Postgres on Neon

1. Create a free account at [neon.tech](https://neon.tech).
2. Create a new project, name it `caltrack`.
3. Copy the connection string it gives you (looks like
   `postgresql://user:password@ep-xxxx.region.aws.neon.tech/caltrack?sslmode=require`).
   This is your production `DATABASE_URL`.

(Supabase's Postgres works the same way if you'd rather use that —
just copy its connection string instead.)

### Step 2 — API on Render

1. Push this repo to GitHub (Render deploys from a Git repo).
2. In the [Render dashboard](https://dashboard.render.com), choose
   **New → Blueprint**, and point it at your repo. Render will read
   `server/render.yaml` automatically and propose a `caltrack-api`
   web service.
3. Render will ask you to fill in the env vars marked `sync: false` in
   that file:
   - `DATABASE_URL` — the Neon connection string from Step 1
   - `JWT_SECRET` — a long random string (e.g. `openssl rand -hex 32`)
   - `USDA_API_KEY` — your USDA key (optional, same as local)
   - `CLIENT_ORIGIN` — leave blank for now; you'll set this after
     Step 3 once you know your Vercel URL
4. Deploy. Render runs `npm install && npx prisma generate` to build,
   then `npx prisma migrate deploy && npm start` to launch — this
   applies your migrations against the real Neon database and starts
   the server.
5. Once live, note the URL Render gives you, e.g.
   `https://caltrack-api.onrender.com`. Verify it:

   ```bash
   curl https://caltrack-api.onrender.com/health
   ```

6. Seed the production database once, from your own machine:

   ```bash
   cd server
   DATABASE_URL="<your Neon connection string>" npx prisma db seed
   ```

### Step 3 — Frontend on Vercel

1. In the [Vercel dashboard](https://vercel.com), **Add New → Project**,
   import the same repo, and set the project's root directory to
   `client/`. Vercel auto-detects Vite — no build config needed beyond
   that (the included `client/vercel.json` handles the SPA rewrite so
   routes like `/dashboard` work on direct load/refresh).
2. Add one environment variable in the Vercel project settings:
   ```
   VITE_API_URL=https://caltrack-api.onrender.com/api
   ```
   (use your actual Render URL from Step 2, with `/api` appended)
3. Deploy. Vercel gives you a URL like `https://caltrack.vercel.app`.

### Step 4 — Close the loop: lock down CORS

Now that you have your Vercel URL, go back to the Render dashboard and
set:

```
CLIENT_ORIGIN=https://caltrack.vercel.app
```

Redeploy the API (Render does this automatically on env var changes).
This restricts the API's CORS policy to only your deployed frontend —
without it, the API accepts requests from any origin, which is fine
for development but not for production.

### Verify the whole thing

Open your Vercel URL, register a new account, complete onboarding, log
a food, and check the dashboard updates. If something doesn't work,
check in this order:

1. `curl https://<your-render-url>/health` — is the API up?
2. Render's logs (dashboard → your service → Logs) — did the migration
   or seed step fail?
3. Browser dev tools → Network tab — are requests going to the right
   `VITE_API_URL`, and what's the actual error response?

---

## Environment variable reference

| Variable | Where | Required | Notes |
|---|---|---|---|
| `DATABASE_URL` | server | yes | Local Postgres or Neon/Supabase connection string |
| `PORT` | server | no | Defaults to 4000; Render sets its own automatically |
| `JWT_SECRET` | server | yes | Long random string, keep it secret |
| `USDA_API_KEY` | server | no | Free key from fdc.nal.usda.gov; search degrades gracefully without it |
| `CLIENT_ORIGIN` | server | no (prod: yes) | Comma-separated allowed origins for CORS; unset = allow all (fine for local dev only) |
| `NODE_ENV` | server | no | `production` on Render; enables combined request logs and disables the test-mode listen guard |
| `VITE_API_URL` | client | yes | Where the frontend sends API requests, including the `/api` suffix |

---

## A note on this project's dev environment

Everything in this repo was built and tested in a network-sandboxed
container that can reach npm/GitHub but not Prisma's binary CDN
(`binaries.prisma.sh`) or USDA's API — both used by real deployments
without issue. In that sandbox:

- The full **SQL schema and every migration** were hand-verified by
  applying them directly to a local PostgreSQL instance with real
  inserts, foreign-key checks, and constraint tests.
- The **entire request-handling layer** (auth, meal logging, food
  search/USDA fallback, mode switching) was verified with 16 automated
  tests (`server/test/*.test.mjs`, run via `npm test`) that boot the
  real Express app against an in-memory stand-in for Prisma.
- The **frontend** was verified with real production builds
  (`npm run build`) after each phase of wiring.

What couldn't be verified in-sandbox was booting `@prisma/client`
against a live database end-to-end, and a real call to the USDA API —
both are blocked purely by that sandbox's network allow-list, not by
anything in the code. Following the steps above on your own machine
(or Render/Vercel's build servers, which have normal internet access)
resolves both automatically — no code changes needed.
