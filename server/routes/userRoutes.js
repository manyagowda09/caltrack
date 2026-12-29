import { Router } from "express";
import { getCurrentUser, updateCurrentUser } from "../controllers/userController.js";
import { requireUser } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/me", requireUser, getCurrentUser);
router.patch("/me", requireUser, updateCurrentUser);

export default router;
