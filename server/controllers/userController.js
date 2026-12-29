import prisma from "../utils/prismaClient.js";

const VALID_MODES = ["everyday", "strength", "athlete"];

function toPublicUser(user) {
  const { passwordHash, ...publicUser } = user;
  return publicUser;
}

export async function getCurrentUser(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: { profile: true },
    });

    if (!user) return res.status(404).json({ error: "User not found." });

    res.json(toPublicUser(user));
  } catch (err) {
    next(err);
  }
}

// Currently only supports changing `mode` — the everyday/strength/athlete
// switch a user can make any time from their profile page.
export async function updateCurrentUser(req, res, next) {
  try {
    const { mode } = req.body;

    if (mode && !VALID_MODES.includes(mode)) {
      return res.status(400).json({ error: `mode must be one of: ${VALID_MODES.join(", ")}.` });
    }

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: { ...(mode ? { mode } : {}) },
    });

    res.json(toPublicUser(user));
  } catch (err) {
    next(err);
  }
}
