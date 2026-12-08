import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { getInventory, getInventoryHistory } from "../controllers/inventory.js";

const router = Router();

router.use(requireAuth);

router.get("/", getInventory);
router.get("/history", getInventoryHistory);

export default router;