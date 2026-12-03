import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { Role } from "../config/roles.js";
import { logSecurity, SECURITY_INCIDENTS } from "../lib/logger.js";

export interface AuthUser {
    id: number;
    role: Role;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
        interface Locals {
            user?: AuthUser;
        }
    }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
    const cookieToken = (req.cookies as Record<string, string> | undefined)?.token;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : undefined;

    const token = cookieToken ?? bearerToken;
    if (!token) {
        void logSecurity(req, SECURITY_INCIDENTS.NON_AUTHENTIFIE, "aucun token fourni");
        res.status(401).json({ error: "Non connecté" });
        return;
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser & { purpose?: string };
        // Un jeton temporaire 2FA (purpose) ne vaut pas une session
        if (payload.purpose) throw new Error("jeton 2FA temporaire");
        const user: AuthUser = { id: payload.id, role: payload.role };

        res.locals.user = user;
        req.user = user;
        next();
    } catch (error) {
        const reason = error instanceof jwt.TokenExpiredError ? "token expiré" : "token invalide";
        void logSecurity(req, SECURITY_INCIDENTS.SESSION_INVALIDE, reason);
        res.status(401).json({ error: "Session invalide ou expirée" });
    }
}

export function optionalAuth(req: Request, res: Response, next: NextFunction): void {
    const cookieToken = (req.cookies as Record<string, string> | undefined)?.token;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : undefined;
    const token = cookieToken ?? bearerToken;

    if (token) {
        try {
            const payload = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser & { purpose?: string };
            if (payload.purpose) throw new Error("jeton 2FA temporaire");
            const user: AuthUser = { id: payload.id, role: payload.role };
            res.locals.user = user;
            req.user = user;
        } catch {
            res.clearCookie("token");
        }
    }
    next();
}

export const authenticate = requireAuth;