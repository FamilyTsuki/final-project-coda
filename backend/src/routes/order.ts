import { Router } from "express";
import { createOrder, getOrder, getOrderInvoice, payOrder } from "../controllers/order.js";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/authorize.js";

const router = Router();

router.use(authenticate);

router.post("/", requirePermission("orders:create"), createOrder);
router.get("/:orderId", requirePermission("orders:readOwn"), getOrder);
router.post("/:orderId/pay", requirePermission("orders:create"), payOrder);
router.get("/:orderId/invoice", requirePermission("orders:readOwn"), getOrderInvoice);

export default router;
