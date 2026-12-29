import { Router } from "express";
import { getProfile, upsertProfile } from "../controllers/profileController.js";
import { requireUser } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireUser);
router.get("/", getProfile);
router.put("/", upsertProfile);

export default router;
