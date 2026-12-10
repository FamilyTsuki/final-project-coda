import { Router } from "express";
import {
  register,
  login,
  logout,
  me,
  verify2FA,
  resend2FA,
  deleteAccount,
} from "../controllers/auth.js";
import { optionalAuth, requireAuth } from "../middlewares/auth.js";
import { authLimiter } from "../middlewares/rateLimit.js";

const router = Router();

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/verify-2fa", authLimiter, verify2FA); // pas de requireAuth : le cookie pending_2fa sert de preuve
router.post("/resend-2fa", authLimiter, resend2FA);
router.post("/logout", logout);
router.get("/me", optionalAuth, me);
router.delete("/me", requireAuth, deleteAccount);

export default router;