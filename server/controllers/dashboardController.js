import prisma from "../utils/prismaClient.js";

export async function getDashboard(req, res, next) {
  try {
    
const dateStr = req.query.date;

const date = dateStr
  ? new Date(`${dateStr}T00:00:00.000Z`)
  : new Date();

date.setUTCHours(0, 0, 0, 0);


    console.log("Dashboard userId:", req.userId);
    console.log("Dashboard date:", date.toISOString());

    const [profile, meals] = await Promise.all([
      prisma.profile.findUnique({ where: { userId: req.userId } }),
      prisma.meal.findMany({
        where: { userId: req.userId, date },
        include: { items: true },
      }),
    ]);

    const items = meals.flatMap((m) => m.items);
    const totals = items.reduce(
      (acc, i) => ({
        calories: acc.calories + i.calories,
        protein: acc.protein + i.protein,
        carbohydrates: acc.carbohydrates + i.carbohydrates,
        fat: acc.fat + i.fat,
      }),
      { calories: 0, protein: 0, carbohydrates: 0, fat: 0 }
    );

    res.json({
      date: date.toISOString().slice(0, 10),
      calorieTarget: profile?.dailyCalorieTarget ?? null,
      totals,
      meals,
    });
  } catch (err) {
    next(err);
  }
}
