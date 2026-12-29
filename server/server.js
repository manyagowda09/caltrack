import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import mealRoutes from "./routes/mealRoutes.js";
import mealItemRoutes from "./routes/mealItemRoutes.js";
import foodRoutes from "./routes/foodRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import weightRoutes from "./routes/weightRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();

app.use(helmet());

// CLIENT_ORIGIN restricts CORS to the deployed frontend in production;
// left unset (any origin) in local dev so the Vite dev server just works.
const corsOptions = process.env.CLIENT_ORIGIN
  ? { origin: process.env.CLIENT_ORIGIN.split(",").map((s) => s.trim()) }
  : {};
app.use(cors(corsOptions));

app.use(express.json());

if (process.env.NODE_ENV !== "test") {
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/meals", mealRoutes);
app.use("/api/meal-items", mealItemRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/weight", weightRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

// Guarded so importing this module (e.g. from tests) doesn't also bind a
// port — only running `node server.js` directly starts the listener.
if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`CalTrack API listening on http://localhost:${PORT}`);
  });
}

export default app;
