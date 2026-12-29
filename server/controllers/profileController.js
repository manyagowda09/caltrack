import prisma from "../utils/prismaClient.js";
import { runCalculationPipeline } from "../utils/calculations.js";

export async function getProfile(req, res, next) {
  try {
    const profile = await prisma.profile.findUnique({ where: { userId: req.userId } });
    if (!profile) return res.status(404).json({ error: "No profile yet for this user." });
    res.json(profile);
  } catch (err) {
    next(err);
  }
}

export async function upsertProfile(req, res, next) {
  try {
    const { age, sex, height, weight, goal, activityLevel } = req.body;

    if (!age || !sex || !height || !weight || !goal || !activityLevel) {
      return res.status(400).json({
        error: "age, sex, height, weight, goal and activityLevel are all required.",
      });
    }

    const { dailyCalorieTarget } = runCalculationPipeline({ age, sex, height, weight, goal, activityLevel });

    const profile = await prisma.profile.upsert({
      where: { userId: req.userId },
      update: { age, sex, height, weight, goal, activityLevel, dailyCalorieTarget },
      create: { userId: req.userId, age, sex, height, weight, goal, activityLevel, dailyCalorieTarget },
    });

    res.json(profile);
  } catch (err) {
    next(err);
  }
}
