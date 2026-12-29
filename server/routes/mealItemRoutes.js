import { Router } from "express";
import { addMealItem, deleteMealItem } from "../controllers/mealController.js";
import { requireUser } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireUser);
router.post("/", addMealItem);
router.delete("/:id", deleteMealItem);

export default router;
