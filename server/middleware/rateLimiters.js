import rateLimit from "express-rate-limit";

// Auth endpoints are the highest-value target for brute-forcing — cap
// attempts per IP without affecting normal use (a real user won't hit
// 20 register/login attempts in 15 minutes).
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Please try again in a few minutes." },
});
