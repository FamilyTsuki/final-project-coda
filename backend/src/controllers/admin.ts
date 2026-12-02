import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { ROLES, type Role } from "../config/roles.js";
import { error } from "node:console";

const VALID_ROLES = Object.values(ROLES) as string[];

//lister les citoyens
export const getAllUsers = async (_req: Request, res: Response): Promise<void> => {
    const users = await prisma.comptes__users.findMany({
        select: { id: true, pseudo: true, email: true, role: true, date_creation: true },
        orderBy: { id: "asc" },
    });
    res.json(users);
};

//changer le rôle 
export const updateUserRole = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const { role } = req.body as { role?: string };

    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: "ID utilisateur invalide" });
        return;
    }
    if (!role || !VALID_ROLES.includes(role)) {
        res.status(400).json({ error: `Rôle invalide. Valeurs acceptées : ${VALID_ROLES.join(", ")}` });
        return;
    }

    const updated = await prisma.comptes__users.update({
        where: { id },
        data: { role: role as Role },
        select: { id: true, pseudo: true, email: true, role: true },
    });
    res.json(updated);
};

//Consulte les logs
export const getAccessLogs = async (_req: Request, res: Response): Promise<void> => {
    const logs = await prisma.comptes__logs_acces.findMany({
        include: { comptes__users: { select: { id: true, pseudo: true, email: true } } },
        orderBy: { date_action: "desc" },
        take: 100,
    });
    res.json(logs);
}