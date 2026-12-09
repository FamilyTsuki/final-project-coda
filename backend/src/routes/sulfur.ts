import { Router } from "express";
import { requirePermission } from "../middlewares/authorize.js";
import { authenticate, optionalAuth } from "../middlewares/auth.js";
import {getCurrentSulfur, getSulfurHistory, simulateSpike} from "../controllers/sulfur.js";

const router = Router();

router.get("/current", optionalAuth, requirePermission("toxicity:read"), getCurrentSulfur);
router.get("/history", optionalAuth, requirePermission("toxicity:read"), getSulfurHistory);
//router.post("/spike", authenticate, requirePermission("toxicity:simulate"), simulateSpike);
router.post("/spike", authenticate, simulateSpike);
export default router;