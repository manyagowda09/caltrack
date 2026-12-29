import { Router } from "express";
import { searchFoods } from "../controllers/foodController.js";

const router = Router();

// Food search is public read-only data, no auth required.
router.get("/search", searchFoods);

export default router;
