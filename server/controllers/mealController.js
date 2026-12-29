import prisma from "../utils/prismaClient.js";

const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snacks"];

export async function createMeal(req, res, next) {
  try {
    const { date, mealType } = req.body;

    if (!date || !MEAL_TYPES.includes(mealType)) {
      return res.status(400).json({
        error: `date and a valid mealType (${MEAL_TYPES.join(", ")}) are required.`,
      });
    }

    // Idempotent by design (see schema's userId/date/mealType unique
    // constraint) — calling this twice for the same day/type is a no-op,
    // not a duplicate-row error.
    const meal = await prisma.meal.upsert({
      where: { userId_date_mealType: { userId: req.userId, date: new Date(date), mealType } },
      update: {},
      create: { userId: req.userId, date: new Date(date), mealType },
    });

    res.status(201).json(meal);
  } catch (err) {
    next(err);
  }
}

export async function listMeals(req, res, next) {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ error: "date query param (YYYY-MM-DD) is required." });

    const meals = await prisma.meal.findMany({
      where: { userId: req.userId, date: new Date(date) },
      include: { items: true },
      orderBy: { id: "asc" },
    });

    res.json(meals);
  } catch (err) {
    next(err);
  }
}

export async function deleteMeal(req, res, next) {
  try {
    const id = Number(req.params.id);
    const meal = await prisma.meal.findUnique({ where: { id } });

    if (!meal || meal.userId !== req.userId) {
      return res.status(404).json({ error: "Meal not found." });
    }

    await prisma.meal.delete({ where: { id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

// --- Meal items ---
// Quantity/macros/serving unit are snapshotted at log time (see schema
// comment), so a later edit to the `foods` row never silently rewrites
// past history.

export async function addMealItem(req, res, next) {
  try {
    const { date, mealType, foodId, quantity } = req.body;
    let mealId = req.body.mealId ? Number(req.body.mealId) : null;

    if (!quantity) {
      return res.status(400).json({ error: "quantity is required." });
    }

    // Callers can either target an existing meal by id, or by date+mealType
    // — in which case we find-or-create it (see the schema's unique
    // constraint, which is exactly what makes this safe to call repeatedly).
    if (mealId) {
      const meal = await prisma.meal.findUnique({ where: { id: mealId } });
      if (!meal || meal.userId !== req.userId) {
        return res.status(404).json({ error: "Meal not found." });
      }
    } else {
      if (!date || !MEAL_TYPES.includes(mealType)) {
        return res.status(400).json({
          error: `Provide mealId, or date + a valid mealType (${MEAL_TYPES.join(", ")}).`,
        });
      }
      const meal = await prisma.meal.upsert({
        where: { userId_date_mealType: { userId: req.userId, date: new Date(date), mealType } },
        update: {},
        create: { userId: req.userId, date: new Date(date), mealType },
      });
      mealId = meal.id;
    }

    let foodName = req.body.foodName;
    let servingUnit = req.body.servingUnit || null;
    let macros = {
      calories: req.body.calories,
      protein: req.body.protein,
      carbohydrates: req.body.carbohydrates,
      fat: req.body.fat,
    };

    // If a real food row is referenced, scale its stored macros by quantity
    // instead of trusting client-supplied numbers.
    if (foodId) {
      const food = await prisma.food.findUnique({ where: { id: Number(foodId) } });
      if (!food) return res.status(404).json({ error: "Food not found." });

      foodName = food.name;
      servingUnit = food.servingUnit || servingUnit;
      macros = {
        calories: food.calories * quantity,
        protein: food.protein * quantity,
        carbohydrates: food.carbohydrates * quantity,
        fat: food.fat * quantity,
      };
    }

    if (!foodName || macros.calories == null) {
      return res.status(400).json({
        error: "Provide foodId, or foodName + calories/protein/carbohydrates/fat directly.",
      });
    }

    const item = await prisma.mealItem.create({
      data: {
        mealId,
        foodId: foodId ? Number(foodId) : null,
        foodName,
        servingUnit,
        quantity,
        ...macros,
      },
    });

    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
}

export async function deleteMealItem(req, res, next) {
  try {
    const id = Number(req.params.id);
    const item = await prisma.mealItem.findUnique({ where: { id }, include: { meal: true } });

    if (!item || item.meal.userId !== req.userId) {
      return res.status(404).json({ error: "Meal item not found." });
    }

    await prisma.mealItem.delete({ where: { id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
