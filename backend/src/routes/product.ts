import { Router } from "express";
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleLikeProduct,
  getProductPriceHistory,
} from "../controllers/product.js";
import { authenticate, optionalAuth } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/authorize.js";

const router = Router();

//Invité
router.get("/", optionalAuth, getProducts);
router.get("/:productID", optionalAuth, getProduct);
router.get("/:productID/price-history", getProductPriceHistory);

//Utilisateur
router.post(
  "/:productID/like",
  authenticate,
  requirePermission("products:like"),
  toggleLikeProduct,
);

//Éditeur & Admin
router.post(
  "/",
  authenticate,
  requirePermission("products:manage"),
  createProduct,
);
router.put(
  "/:productID",
  authenticate,
  requirePermission("products:manage"),
  updateProduct,
);
router.delete(
  "/:productID",
  authenticate,
  requirePermission("products:manage"),
  deleteProduct,
);

export default router;
