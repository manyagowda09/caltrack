import { Router } from "express";
import { createMeal, listMeals, deleteMeal } from "../controllers/mealController.js";
import { requireUser } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireUser);

router.post("/", createMeal);
router.get("/", listMeals);
router.delete("/:id", deleteMeal);

export default router;
