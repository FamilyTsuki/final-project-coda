import type { Request, Response, NextFunction } from "express";
import { ROLES, type Role } from "../config/roles.js";
import { hasPermission, type Permission } from "../config/permissions.js";
import { logSecurity, SECURITY_INCIDENTS } from "../lib/logger.js";

export const requirePermission = (permission: Permission) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        const role: Role = req.user?.role ?? ROLES.INVITE;

        if (!hasPermission(role, permission)) {
            // Non bloquant : le log est écrit en arrière-plan
            void logSecurity(
                req,
                SECURITY_INCIDENTS.ACCES_REFUSE,
                `rôle "${role}" sans la permission "${permission}"`,
            );
            res.status(403).json({
                error: `Accès refusé : permission "${permission}" requise.`,
            });
            return;
        }

        next();
    };
};
