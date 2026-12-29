import { test, mock } from "node:test";
import assert from "node:assert";

const usersById = new Map();
const usersByEmail = new Map();
const mealsById = new Map();
const mealItemsById = new Map();
const foodsById = new Map();
let nextId = 1;

foodsById.set(1, { id: 1, name: "Idli", servingUnit: "pieces", calories: 78, protein: 2.6, carbohydrates: 16, fat: 0.3 });

const fakePrisma = {
  user: {
    findUnique: async ({ where }) => (where.email ? usersByEmail.get(where.email) : usersById.get(where.id)) || null,
    create: async ({ data }) => {
      const user = { id: nextId++, createdAt: new Date(), ...data };
      usersById.set(user.id, user);
      usersByEmail.set(user.email, user);
      return user;
    },
    update: async ({ where, data }) => {
      const user = { ...usersById.get(where.id), ...data };
      usersById.set(where.id, user);
      usersByEmail.set(user.email, user);
      return user;
    },
  },
  food: {
    findUnique: async ({ where }) => foodsById.get(where.id) || null,
  },
  meal: {
    findUnique: async ({ where }) => mealsById.get(where.id) || null,
    upsert: async ({ where, create }) => {
      const key = where.userId_date_mealType;
      const existing = [...mealsById.values()].find(
        (m) => m.userId === key.userId && +m.date === +key.date && m.mealType === key.mealType
      );
      if (existing) return existing;
      const meal = { id: nextId++, items: [], ...create };
      mealsById.set(meal.id, meal);
      return meal;
    },
  },
  mealItem: {
    create: async ({ data }) => {
      const item = { id: nextId++, ...data };
      mealItemsById.set(item.id, item);
      return item;
    },
    findUnique: async ({ where }) => {
      const item = mealItemsById.get(where.id);
      if (!item) return null;
      return { ...item, meal: mealsById.get(item.mealId) };
    },
    delete: async ({ where }) => {
      mealItemsById.delete(where.id);
    },
  },
};

mock.module("../utils/prismaClient.js", { defaultExport: fakePrisma });

process.env.JWT_SECRET = "test-secret";
process.env.NODE_ENV = "test";

const { default: app } = await import("../server.js");

function listen(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });
}
async function req(server, path, opts = {}) {
  const port = server.address().port;
  const res = await fetch(`http://localhost:${port}${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
  });
  const isJson = res.headers.get("content-type")?.includes("application/json");
  return { status: res.status, body: isJson ? await res.json() : null };
}

async function registerAndAuth(server, email) {
  const r = await req(server, "/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Test", email, password: "correcthorsebattery" }),
  });
  return { userId: r.body.user.id, auth: { Authorization: `Bearer ${r.body.token}` } };
}

test("PATCH /api/users/me updates mode", async (t) => {
  const server = await listen(app);
  t.after(() => server.close());

  const { auth } = await registerAndAuth(server, "mode@example.com");
  const res = await req(server, "/api/users/me", {
    method: "PATCH",
    headers: auth,
    body: JSON.stringify({ mode: "strength" }),
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.mode, "strength");
});

test("PATCH /api/users/me rejects an invalid mode", async (t) => {
  const server = await listen(app);
  t.after(() => server.close());

  const { auth } = await registerAndAuth(server, "badmode@example.com");
  const res = await req(server, "/api/users/me", {
    method: "PATCH",
    headers: auth,
    body: JSON.stringify({ mode: "olympic" }),
  });
  assert.equal(res.status, 400);
});

test("adding a meal item by date+mealType finds-or-creates the meal, scales macros, snapshots servingUnit", async (t) => {
  const server = await listen(app);
  t.after(() => server.close());

  const { auth } = await registerAndAuth(server, "meals@example.com");

  const first = await req(server, "/api/meal-items", {
    method: "POST",
    headers: auth,
    body: JSON.stringify({ date: "2026-09-06", mealType: "breakfast", foodId: 1, quantity: 2 }),
  });
  assert.equal(first.status, 201);
  assert.equal(first.body.foodName, "Idli");
  assert.equal(first.body.servingUnit, "pieces");
  assert.equal(first.body.calories, 156); // 78 * 2

  // Logging a second item to the same date+mealType must reuse the same
  // meal row, not create a second "breakfast" for that day.
  const second = await req(server, "/api/meal-items", {
    method: "POST",
    headers: auth,
    body: JSON.stringify({ date: "2026-09-06", mealType: "breakfast", foodId: 1, quantity: 1 }),
  });
  assert.equal(second.status, 201);
  assert.equal(first.body.mealId, second.body.mealId);
});

test("a user cannot delete another user's meal item", async (t) => {
  const server = await listen(app);
  t.after(() => server.close());

  const alice = await registerAndAuth(server, "alice@example.com");
  const bob = await registerAndAuth(server, "bob@example.com");

  const item = await req(server, "/api/meal-items", {
    method: "POST",
    headers: alice.auth,
    body: JSON.stringify({ date: "2026-09-06", mealType: "lunch", foodId: 1, quantity: 1 }),
  });

  const deleteAttempt = await req(server, `/api/meal-items/${item.body.id}`, {
    method: "DELETE",
    headers: bob.auth,
  });
  assert.equal(deleteAttempt.status, 404);

  const deleteByOwner = await req(server, `/api/meal-items/${item.body.id}`, {
    method: "DELETE",
    headers: alice.auth,
  });
  assert.equal(deleteByOwner.status, 204);
});
