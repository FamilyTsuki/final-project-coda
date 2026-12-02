import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { ROLES } from "../config/roles.js";

//récupérer les messages
export const getMessages = async (_req: Request, res: Response): Promise<void> => {
    const messages = await prisma.colonie__messages_chat.findMany({
        include: {
            comptes__users: {
                select: { id: true, pseudo: true, role: true },
            },
        },
        orderBy: { date_envoie: "asc" },
        take: 100,
    });
    res.json(messages);
}