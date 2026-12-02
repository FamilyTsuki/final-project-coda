import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/authorize.js";
import { getMessages, sendMessage, deleteMessage } from "../controllers/chat.js";

const router = Router();

router.use(requireAuth, requirePermission("chat:access"));

router.get("/messages", getMessages);
router.post("/messages", sendMessage);
router.delete("/messages/:id", deleteMessage);

export default router; 