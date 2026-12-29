# CalTrack Client

React + Vite + Tailwind frontend for CalTrack.

## Setup

```bash
cd client
npm install
cp .env.example .env   # VITE_API_URL, defaults to http://localhost:4000/api
npm run dev
```

## Auth (Phase 4)

Register/Login now hit the real backend (`src/services/api.js`,
`src/context/AuthContext.jsx`) and store a JWT in `localStorage`.
`ProtectedRoute` guards `/onboarding`, `/dashboard`, `/add-food`,
`/history` and `/profile` — visiting them while logged out redirects to
`/login`.

Demo login: `demo@caltrack.app` / `caltrack-demo` (from the server's seed
script).

## Still local-only (by design, for now)

Onboarding's profile form and meal logging (`src/context/AppContext.jsx`)
still live in in-memory React state, not the backend — that's intentional
scope for this phase. The backend already has working `/api/profiles` and
`/api/meals` endpoints from Phase 3; wiring the frontend to persist through
them is Phase 6 (meal logging) per the project's phased plan, so profile
edits and logged meals won't survive a page refresh yet.
