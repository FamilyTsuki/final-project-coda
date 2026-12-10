import { Router } from "express";
import {
  cancelOrder,
  createOrder,
  createPaymentIntent,
  getOrder,
  getOrderHistory,
  getOrderInvoice,
  payOrder,
} from "../controllers/order.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/authorize.js";

const router = Router();

router.use(authenticate);

router.post("/", requirePermission("orders:create"), createOrder);
router.get("/:orderId", requirePermission("orders:readOwn"), getOrder);
router.post("/:orderId/payment-intent", requirePermission("orders:create"), createPaymentIntent);
router.post("/:orderId/pay", requirePermission("orders:create"), payOrder);
router.post("/:orderId/cancel", requirePermission("orders:create"), cancelOrder);
router.get("/:orderId/invoice", requirePermission("orders:readOwn"), getOrderInvoice);
router.get("/:orderId/history", requirePermission("orders:readOwn"), getOrderHistory);

export default router;
