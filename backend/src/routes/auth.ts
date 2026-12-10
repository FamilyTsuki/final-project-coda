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
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/verify-2fa", verify2FA); // pas de requireAuth : le cookie pending_2fa sert de preuve
router.post("/resend-2fa", resend2FA);
router.post("/logout", logout);
router.get("/me", requireAuth, me);
router.delete("/me", requireAuth, deleteAccount);

export default router;