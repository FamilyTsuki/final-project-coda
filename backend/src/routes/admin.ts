import { Router } from "express"
import { authenticate } from "../middlewares/auth.js"
import { requirePermission } from "../middlewares/authorize.js"
import {
    getAllUsers,
    updateUserRole,
    getAccessLogs,
    getSecurityLogs,
    getAdminActionLogs,
} from "../controllers/admin.js"

const router = Router();

router.use(authenticate);

router.get("/users", requirePermission("users:manage"), getAllUsers);
router.patch("/users/:id/role", requirePermission("users:manage"), updateUserRole);
router.get("/logs", requirePermission("logs:read"), getAccessLogs);
router.get("/logs/securite", requirePermission("logs:read"), getSecurityLogs);
router.get("/logs/actions", requirePermission("logs:read"), getAdminActionLogs);

export default router;
