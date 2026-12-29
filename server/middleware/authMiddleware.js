import jwt from "jsonwebtoken";

// Verifies a Bearer JWT (issued by authController on register/login) and
// attaches the decoded user id to req.userId. This replaces the Phase 3
// X-User-Id stand-in — every route that imports requireUser needed no
// changes, since the seam was designed for exactly this swap.

export function requireUser(req, res, next) {
  const header = req.header("Authorization") || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Missing or malformed Authorization header." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Session expired, please log in again." });
    }
    return res.status(401).json({ error: "Invalid token." });
  }
}
