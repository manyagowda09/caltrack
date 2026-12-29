# CalTrack API (Phase 4)

Express + Prisma + PostgreSQL backend for CalTrack, with JWT + bcrypt auth.

## Setup

```bash
cd server
npm install
cp .env.example .env   # then fill in DATABASE_URL and JWT_SECRET
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

The server starts on `http://localhost:4000` (`PORT` in `.env`).

## Auth

Register or log in to get a JWT, then send it as `Authorization: Bearer <token>`
on any route that needs the current user.

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada","email":"ada@example.com","password":"correcthorsebattery"}'
```

The seed script also creates a demo login:

```
email: demo@caltrack.app
password: caltrack-demo
```

`middleware/authMiddleware.js`'s `requireUser` verifies the JWT and attaches
`req.userId` — this is what Phase 3's temporary `X-User-Id` header was a
placeholder for.

## Endpoints

| Method | Path                     | Auth | Notes |
|---|---|---|---|
| GET    | `/health`                | none | |
| POST   | `/api/auth/register`     | none | bcrypt-hashes password, returns `{ user, token }` |
| POST   | `/api/auth/login`        | none | returns `{ user, token }` |
| GET    | `/api/users/me`          | Bearer | |
| GET    | `/api/profiles`          | Bearer | |
| PUT    | `/api/profiles`          | Bearer | Upserts, computes `dailyCalorieTarget` |
| GET    | `/api/foods/search?q=`   | none | Searches the local `foods` table |
| POST   | `/api/meals`             | Bearer | `{ date, mealType }` |
| GET    | `/api/meals?date=`       | Bearer | |
| DELETE | `/api/meals/:id`         | Bearer | |
| POST   | `/api/meal-items`        | Bearer | `{ mealId, foodId, quantity }` or manual macros |
| DELETE | `/api/meal-items/:id`    | Bearer | |
| GET    | `/api/dashboard?date=`   | Bearer | Today's totals vs. target |
| POST   | `/api/weight`            | Bearer | `{ date, weight }` |
| GET    | `/api/weight/history`    | Bearer | |

## Tests

```bash
npm test
```

`test/auth.test.mjs` boots the real Express app (`server.js`) with an
in-memory fake standing in for Prisma, and exercises the actual routes,
controllers and JWT middleware: register, duplicate-email rejection,
login success/failure, protected-route rejection of missing/invalid
tokens, and profile upsert. It needs Node 22's `--experimental-test-module-mocks`
flag (already in the `test` script) and no live database — it's a fast
check of the request-handling logic, not a substitute for testing against
real Postgres.

## A note on this environment's build

This backend was scaffolded and its **database schema and SQL migration
were verified directly against a local PostgreSQL instance** — every
table, foreign key, and cascade rule was applied and exercised with real
inserts and a join query. The **auth flow (register/login/JWT/protected
routes) was verified by running the real Express app** against the
in-memory fake above. What could *not* be verified here is booting
`@prisma/client` against real Postgres end-to-end: generating the client
requires downloading a native query-engine binary from
`binaries.prisma.sh`, which this sandboxed dev container can't reach
(network egress is allow-listed to a fixed set of domains — confirmed
with a direct `403 Forbidden` from that host). On your own machine,
`npm install` → `npx prisma generate` → `npx prisma migrate dev` will
work normally with no changes needed.

