import { Router } from "express";
import { sendContact, setMessageOuvert } from "../controllers/contact.js";
import { requirePermission } from "../middlewares/authorize.js";
import { authenticate } from "../middlewares/auth.js";
import { getMessages } from "../controllers/journal.js";
import { contactLimiter } from "../middlewares/rateLimit.js";

const router = Router();

router.post("/", contactLimiter, sendContact);   // publique : tout le monde peut écrire
router.get("/", authenticate, requirePermission("reception:read"), getMessages); // lecture réservée aux admins
router.patch("/:id", authenticate, requirePermission("reception:read"), setMessageOuvert); // marquer traité / rouvrir

export default router;