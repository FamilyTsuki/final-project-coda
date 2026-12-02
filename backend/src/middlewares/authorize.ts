import type { Request, Response, NextFunction } from "express";
import { ROLES, type Role } from "../config/roles.js";
import { hasPermission, type Permission } from "../config/permissions.js";

export const requirePermission = (permission: Permission) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        const role: Role = req.user?.role ?? ROLES.INVITE;

        if (!hasPermission(role, permission)) {
            res.status(403).json({
                error: `Accès refusé : permission "${permission}" requise.`,
            });
            return;
        }

        next();
    };
};
