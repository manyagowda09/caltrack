// PHASE 5 — USDA FoodData Central integration.
// Credentials stay server-side only: USDA_API_KEY lives in server/.env
// and is never sent to the client or committed to source control.

const USDA_BASE = "https://api.nal.usda.gov/fdc/v1";

function findNutrient(nutrients, name) {
  const hit = (nutrients || []).find((n) => n.nutrientName === name);
  return hit ? Math.round(hit.value * 10) / 10 : 0;
}

function mapUsdaFood(food) {
  const nutrients = food.foodNutrients || [];
  return {
    name: food.description,
    category: food.foodCategory || "Generic",
    cuisine: "Generic",
    servingSize: 100,
    servingUnit: "g",
    calories: findNutrient(nutrients, "Energy"),
    protein: findNutrient(nutrients, "Protein"),
    carbohydrates: findNutrient(nutrients, "Carbohydrate, by difference"),
    fat: findNutrient(nutrients, "Total lipid (fat)"),
    source: "usda",
  };
}

export async function searchUsdaFoods(query) {
  const apiKey = process.env.USDA_API_KEY;
  if (!apiKey) {
    throw new Error("USDA_API_KEY is not configured — food search will fall back to local data only.");
  }

  const url =
    `${USDA_BASE}/foods/search?api_key=${encodeURIComponent(apiKey)}` +
    `&query=${encodeURIComponent(query)}&pageSize=10&dataType=Foundation,SR%20Legacy`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`USDA FoodData Central request failed (${res.status}).`);
  }

  const data = await res.json();
  return (data.foods || [])
    .map(mapUsdaFood)
    .filter((f) => f.name && f.calories > 0);
}
