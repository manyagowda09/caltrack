import { test, mock } from "node:test";
import assert from "node:assert";

// In-memory fake standing in for Prisma, so we can exercise the *real*
// server.js / routes / controllers / middleware without needing the
// query-engine binary this sandbox can't download.
const usersById = new Map();
const usersByEmail = new Map();
const profilesByUserId = new Map();
let nextId = 1;

const fakePrisma = {
  user: {
    findUnique: async ({ where }) => {
      if (where.email) return usersByEmail.get(where.email) || null;
      if (where.id) return usersById.get(where.id) || null;
      return null;
    },
    create: async ({ data }) => {
      const user = { id: nextId++, createdAt: new Date(), ...data };
      usersById.set(user.id, user);
      usersByEmail.set(user.email, user);
      return user;
    },
  },
  profile: {
    findUnique: async ({ where }) => profilesByUserId.get(where.userId) || null,
    upsert: async ({ where, update, create }) => {
      const existing = profilesByUserId.get(where.userId);
      const next = existing ? { ...existing, ...update } : { userId: where.userId, ...create };
      profilesByUserId.set(where.userId, next);
      return next;
    },
  },
};

mock.module("../utils/prismaClient.js", {
  defaultExport: fakePrisma,
});

process.env.JWT_SECRET = "test-secret";
process.env.NODE_ENV = "test";

const { default: app } = await import("../server.js");

function listen(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });
}

async function json(server, path, opts = {}) {
  const port = server.address().port;
  const res = await fetch(`http://localhost:${port}${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
  });
  const body = await res.json().catch(() => null);
  return { status: res.status, body };
}

test("health check", async (t) => {
  const server = await listen(app);
  t.after(() => server.close());
  const { status, body } = await json(server, "/health");
  assert.equal(status, 200);
  assert.equal(body.status, "ok");
  server.close();
});

test("register -> returns user + token, no passwordHash leaked", async (t) => {
  const server = await listen(app);
  t.after(() => server.close());
  const { status, body } = await json(server, "/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Ada", email: "ada@example.com", password: "correcthorsebattery" }),
  });
  assert.equal(status, 201);
  assert.ok(body.token);
  assert.equal(body.user.email, "ada@example.com");
  assert.equal(body.user.passwordHash, undefined);
  server.close();
});

test("register with duplicate email -> 409", async (t) => {
  const server = await listen(app);
  t.after(() => server.close());
  await json(server, "/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Bob", email: "dupe@example.com", password: "correcthorsebattery" }),
  });
  const { status, body } = await json(server, "/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Bob2", email: "dupe@example.com", password: "correcthorsebattery" }),
  });
  assert.equal(status, 409);
  assert.match(body.error, /already exists/);
  server.close();
});

test("login with correct password -> 200 + token; wrong password -> 401", async (t) => {
  const server = await listen(app);
  t.after(() => server.close());
  await json(server, "/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Cleo", email: "cleo@example.com", password: "correcthorsebattery" }),
  });

  const good = await json(server, "/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: "cleo@example.com", password: "correcthorsebattery" }),
  });
  assert.equal(good.status, 200);
  assert.ok(good.body.token);

  const bad = await json(server, "/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: "cleo@example.com", password: "wrongpassword" }),
  });
  assert.equal(bad.status, 401);
  server.close();
});

test("protected route rejects missing/invalid token, accepts valid token", async (t) => {
  const server = await listen(app);
  t.after(() => server.close());

  const noAuth = await json(server, "/api/users/me");
  assert.equal(noAuth.status, 401);

  const badToken = await json(server, "/api/users/me", {
    headers: { Authorization: "Bearer garbage" },
  });
  assert.equal(badToken.status, 401);

  const reg = await json(server, "/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Dana", email: "dana@example.com", password: "correcthorsebattery" }),
  });

  const me = await json(server, "/api/users/me", {
    headers: { Authorization: `Bearer ${reg.body.token}` },
  });
  assert.equal(me.status, 200);
  assert.equal(me.body.email, "dana@example.com");
  assert.equal(me.body.passwordHash, undefined);

  server.close();
});

test("profile upsert computes dailyCalorieTarget and is retrievable", async (t) => {
  const server = await listen(app);
  t.after(() => server.close());
  const reg = await json(server, "/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Eve", email: "eve@example.com", password: "correcthorsebattery" }),
  });
  const auth = { Authorization: `Bearer ${reg.body.token}` };

  const put = await json(server, "/api/profiles", {
    method: "PUT",
    headers: auth,
    body: JSON.stringify({
      age: 28,
      sex: "female",
      height: 165,
      weight: 60,
      goal: "maintain",
      activityLevel: "moderate",
    }),
  });
  assert.equal(put.status, 200);
  assert.ok(put.body.dailyCalorieTarget > 0);

  const get = await json(server, "/api/profiles", { headers: auth });
  assert.equal(get.status, 200);
  assert.equal(get.body.dailyCalorieTarget, put.body.dailyCalorieTarget);

  server.close();
});
