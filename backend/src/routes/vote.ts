import {Router} from "express";
import { listSujets, getSujet, createSujet, castVote, closeSujet, deleteSujet} from "../controllers/vote.js"
import { authenticate, optionalAuth } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/authorize.js";

const router = Router();


router.get("/", optionalAuth, listSujets);
router.get("/:id", optionalAuth, getSujet);
router.post("/", authenticate, requirePermission("votes:manage"), createSujet);
router.post("/:id/ballots", authenticate, requirePermission("votes:create"), castVote);
router.patch("/:id/close", authenticate,requirePermission("votes:manage"), closeSujet);
router.delete("/:id",authenticate, requirePermission("votes:manage"), deleteSujet);








export default router;
