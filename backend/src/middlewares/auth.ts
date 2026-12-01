import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { Role } from "../config/roles.js";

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
        res.status(401).json({ error: "Non connecté" });
        return;
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser;
        const user: AuthUser = { id: payload.id, role: payload.role };

        res.locals.user = user;
        req.user = user;
        next();
    } catch {
        res.status(401).json({ error: "Session invalide ou expirée" });
    }
}

export const authenticate = requireAuth;