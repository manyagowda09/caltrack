import { test, mock } from "node:test";
import assert from "node:assert";

const foodsById = new Map();
let nextFoodId = 1;

const fakePrisma = {
  food: {
    findMany: async ({ where }) => {
      const all = [...foodsById.values()];
      if (where.source) return all.filter((f) => f.source === where.source);
      const q = where.OR[0].name.contains.toLowerCase();
      return all.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.cuisine?.toLowerCase().includes(q) ||
          f.category?.toLowerCase().includes(q)
      );
    },
    create: async ({ data }) => {
      const food = { id: nextFoodId++, createdAt: new Date(), ...data };
      foodsById.set(food.id, food);
      return food;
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
async function get(server, path) {
  const port = server.address().port;
  const res = await fetch(`http://localhost:${port}${path}`);
  return { status: res.status, body: await res.json() };
}

test("empty query returns []", async (t) => {
  const server = await listen(app);
  t.after(() => server.close());
  const { status, body } = await get(server, "/api/foods/search?q=");
  assert.equal(status, 200);
  assert.deepEqual(body, []);
  server.close();
});

test("finds a local (seeded) food before ever calling USDA", async (t) => {
  foodsById.set(nextFoodId, { id: nextFoodId, name: "Idli", cuisine: "South Indian", category: "Breakfast", source: "regional", calories: 78, protein: 2.6, carbohydrates: 16, fat: 0.3 });
  nextFoodId++;

  const originalFetch = globalThis.fetch;
  let usdaCalled = false;
  const fetchMock = mock.method(globalThis, "fetch", async (url, ...rest) => {
    if (String(url).includes("api.nal.usda.gov")) {
      usdaCalled = true;
      throw new Error("USDA should not be called when a local match exists");
    }
    return originalFetch(url, ...rest);
  });

  const server = await listen(app);
  t.after(() => server.close());
  const { status, body } = await get(server, "/api/foods/search?q=idli");
  assert.equal(status, 200);
  assert.equal(body.length, 1);
  assert.equal(body[0].name, "Idli");
  assert.equal(usdaCalled, false);

  fetchMock.mock.restore();
  server.close();
});

test("falls back to USDA and caches the result when no local match exists", async (t) => {
  process.env.USDA_API_KEY = "test-key";
  const originalFetch = globalThis.fetch;
  let usdaCallCount = 0;

  const fetchMock = mock.method(globalThis, "fetch", async (url, ...rest) => {
    if (String(url).includes("api.nal.usda.gov")) {
      usdaCallCount++;
      return {
        ok: true,
        json: async () => ({
          foods: [
            {
              description: "Quinoa, cooked",
              foodCategory: "Grains",
              foodNutrients: [
                { nutrientName: "Energy", value: 120 },
                { nutrientName: "Protein", value: 4.4 },
                { nutrientName: "Carbohydrate, by difference", value: 21.3 },
                { nutrientName: "Total lipid (fat)", value: 1.9 },
              ],
            },
          ],
        }),
      };
    }
    return originalFetch(url, ...rest);
  });

  const server = await listen(app);
  t.after(() => server.close());
  const { status, body } = await get(server, "/api/foods/search?q=quinoa");
  assert.equal(status, 200);
  assert.equal(body.length, 1);
  assert.equal(body[0].name, "Quinoa, cooked");
  assert.equal(body[0].source, "usda");
  assert.equal(usdaCallCount, 1);

  // Second identical search should now be served from the local cache,
  // with no second USDA call.
  const second = await get(server, "/api/foods/search?q=quinoa");
  assert.equal(second.body.length, 1);
  assert.equal(usdaCallCount, 1);

  fetchMock.mock.restore();
  delete process.env.USDA_API_KEY;
  server.close();
});

test("degrades gracefully (200, []) when USDA_API_KEY is missing", async (t) => {
  delete process.env.USDA_API_KEY;
  const server = await listen(app);
  t.after(() => server.close());
  const { status, body } = await get(server, "/api/foods/search?q=nonexistentfoodxyz");
  assert.equal(status, 200);
  assert.deepEqual(body, []);
  server.close();
});

test("degrades gracefully (200, []) when USDA errors", async (t) => {
  process.env.USDA_API_KEY = "test-key";
  const originalFetch = globalThis.fetch;
  const fetchMock = mock.method(globalThis, "fetch", async (url, ...rest) => {
    if (String(url).includes("api.nal.usda.gov")) return { ok: false, status: 500 };
    return originalFetch(url, ...rest);
  });

  const server = await listen(app);
  t.after(() => server.close());
  const { status, body } = await get(server, "/api/foods/search?q=anothermissingfood");
  assert.equal(status, 200);
  assert.deepEqual(body, []);

  fetchMock.mock.restore();
  delete process.env.USDA_API_KEY;
  server.close();
});

test("source browse (e.g. regional) returns without needing a query", async (t) => {
  const server = await listen(app);
  t.after(() => server.close());
  const { status, body } = await get(server, "/api/foods/search?source=regional");
  assert.equal(status, 200);
  assert.ok(body.every((f) => f.source === "regional"));
  server.close();
});
