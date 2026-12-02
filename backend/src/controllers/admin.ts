import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { ROLES, type Role } from "../config/roles.js";

const VALID_ROLES = Object.values(ROLES) as string[];

//lister les citoyens
export const getAllUsers = async (_req: Request, res: Response): Promise<void> => {
    const users = await prisma.comptes__users.findMany({
        select: { id: true, pseudo: true, email: true, role: true, date_creation: true },
        orderBy: { id: "asc" },
    });
    res.json(users);
}