import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { ROLES, type Role } from "../config/roles.js";

export interface AuthUser {
    id: number;
    role: Role;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}

export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer")) {
        res.status(401).json({ error: "Authentification requise" });
        return;
    }

    const token = authHeader.slice(7);

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser;
        req.user = { id: payload.id, role: payload.role };
        next();
    } catch {
        res.status(401).json({ error: "Token invalide ou expiré" });
    }
};