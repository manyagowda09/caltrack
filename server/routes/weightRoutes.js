import { Router } from "express";
import { logWeight, getWeightHistory } from "../controllers/weightController.js";
import { requireUser } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireUser);
router.post("/", logWeight);
router.get("/history", getWeightHistory);

export default router;
