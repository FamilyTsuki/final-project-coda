import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/authorize.js";
import { getEvents, createEvent, updateEvent, deleteEvent } from "../controllers/events.js";

const router = Router();

router.get("/", getEvents);

router.post("/", requireAuth, requirePermission("calendar:manage"), createEvent);
router.put("/:id", requireAuth, requirePermission("calendar:manage"), updateEvent);
router.delete("/:id", requireAuth, requirePermission("calendar:manage"), deleteEvent);

export default router;