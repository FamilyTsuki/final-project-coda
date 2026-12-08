import { Router } from "express";
import { authenticate } from "../middlewares/auth.js";
import { requirePermission } from "../middlewares/authorize.js";
import {
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAccessLogs,
  getSecurityLogs,
  getAdminActionLogs,
  getAllDiscounts,
  createDiscount,
  updateDiscount,
  deleteDiscount,
  getPriceHistoryLogs,
  getOrderStatusLogs,
  getAdminOrders,
  updateAdminOrderStatus,
  getAdminOrderInvoice,
} from "../controllers/admin.js";

const router = Router();

router.use(authenticate);

router.get("/users", requirePermission("users:manage"), getAllUsers);
router.patch("/users/:id/role", requirePermission("users:manage"), updateUserRole);
router.delete("/users/:id", requirePermission("users:manage"), deleteUser);
router.get("/logs", requirePermission("logs:read"), getAccessLogs);
router.get("/logs/securite", requirePermission("logs:read"), getSecurityLogs);
router.get("/logs/actions", requirePermission("logs:read"), getAdminActionLogs);
router.get("/discounts", requirePermission("promos:manage"), getAllDiscounts);
router.post("/discounts", requirePermission("promos:manage"), createDiscount);
router.patch("/discounts/:id", requirePermission("promos:manage"), updateDiscount);
router.delete("/discounts/:id", requirePermission("promos:manage"), deleteDiscount);
router.get("/logs/prix", requirePermission("logs:read"), getPriceHistoryLogs);
router.get("/logs/commandes", requirePermission("logs:read"), getOrderStatusLogs);
router.get("/orders", requirePermission("orders:readAll"), getAdminOrders);
router.get("/orders/:id/invoice", requirePermission("orders:readAll"), getAdminOrderInvoice);
router.patch("/orders/:id", requirePermission("orders:readAll"), updateAdminOrderStatus);

export default router;
