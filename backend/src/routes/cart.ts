import { Router } from "express";
import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeCart,
  checkPromoCode,
  checkoutCart,
} from "../controllers/cart.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/authorize.js";

const router = Router();

router.get("/", authenticate, requirePermission("cart:use"), getCart);
router.delete("/", authenticate, requirePermission("cart:use"), clearCart);
router.post("/merge", authenticate, requirePermission("cart:use"), mergeCart);
router.post("/items", authenticate, requirePermission("cart:use"), addCartItem);
router.put("/items/:productId", authenticate, requirePermission("cart:use"), updateCartItem);
router.delete("/items/:productId", authenticate, requirePermission("cart:use"), removeCartItem);
router.get("/promo/:code", authenticate, requirePermission("cart:use"), checkPromoCode);
router.post("/checkout", authenticate, requirePermission("orders:create"), checkoutCart);

export default router;
