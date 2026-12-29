import { Router } from "express";
import { getDashboard } from "../controllers/dashboardController.js";
import { requireUser } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", requireUser, getDashboard);

export default router;
