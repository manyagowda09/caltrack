import prisma from "../utils/prismaClient.js";

export async function logWeight(req, res, next) {
  try {
    const { date, weight } = req.body;
    if (!date || !weight) {
      return res.status(400).json({ error: "date and weight are required." });
    }

    const entry = await prisma.weightLog.create({
      data: { userId: req.userId, date: new Date(date), weight },
    });

    res.status(201).json(entry);
  } catch (err) {
    next(err);
  }
}

export async function getWeightHistory(req, res, next) {
  try {
    const history = await prisma.weightLog.findMany({
      where: { userId: req.userId },
      orderBy: { date: "asc" },
    });

    res.json(history);
  } catch (err) {
    next(err);
  }
}
