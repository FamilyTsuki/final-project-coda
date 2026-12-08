import { Router } from "express";
import { optionalAuth } from "../middlewares/auth.js";
import { receiveBeaconLog } from "../controllers/beacon.js";

const router = Router();

router.post("/beacon", optionalAuth, receiveBeaconLog);

export default router; 