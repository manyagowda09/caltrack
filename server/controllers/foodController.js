import prisma from "../utils/prismaClient.js";
import { searchUsdaFoods } from "../services/foodApi.js";

// GET /api/foods/search?q=...       -> local DB match, USDA fallback if empty
// GET /api/foods/search?source=...  -> browse one source (e.g. "regional", "seed")
export async function searchFoods(req, res, next) {
  try {
    const q = (req.query.q || "").trim();
    const source = (req.query.source || "").trim();

    if (source && !q) {
      const foods = await prisma.food.findMany({
        where: { source },
        take: 50,
        orderBy: { name: "asc" },
      });
      return res.json(foods);
    }

    if (!q) return res.json([]);

    // 1. Local table first — curated regional dishes and anything already
    // cached from a previous USDA lookup live here.
    const localResults = await prisma.food.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { cuisine: { contains: q, mode: "insensitive" } },
          { category: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 25,
      orderBy: { name: "asc" },
    });

    if (localResults.length > 0) {
      return res.json(localResults);
    }

    // 2. Fall back to USDA FoodData Central for anything not yet in our
    // table, and cache each result so the next identical search is local.
    try {
      const usdaResults = await searchUsdaFoods(q);

      const cached = await Promise.all(
        usdaResults.map((food) =>
          prisma.food.create({ data: food }).catch(() => null)
        )
      );

      return res.json(cached.filter(Boolean));
    } catch (usdaErr) {
      // Missing API key or a USDA outage shouldn't break search — just
      // return an empty result set instead of a 500.
      console.error("USDA lookup failed:", usdaErr.message);
      return res.json([]);
    }
  } catch (err) {
    next(err);
  }
}
