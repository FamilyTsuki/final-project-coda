import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/authorize.js";
import { getShiftNotes, saveShiftNote } from "../controllers/shiftNotes.js";

const router = Router();

router.use(requireAuth, requirePermission("shifts:write"));

router.get("/", getShiftNotes);
router.post("/", saveShiftNote);

export default router; 