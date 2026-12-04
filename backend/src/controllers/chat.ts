import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { ROLES } from "../config/roles.js";
import { logSecurity, SECURITY_INCIDENTS } from "../lib/logger.js";
import { logAdminAction, ADMIN_ACTIONS, LOG_ENTITIES } from "../lib/logger.js";

// récupérer les messages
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
};

// envoyer un message
export const sendMessage = async (req: Request, res: Response): Promise<void> => {
    const { contenu } = (req.body ?? {}) as { contenu?: string };

    if (typeof contenu !== "string" || contenu.trim().length === 0) {
        res.status(400).json({ error: "Le message ne peut pas être vide" });
        return;
    }

    if (contenu.trim().length > 255) {
        res.status(400).json({ error: "Le message ne doit pas dépasser 255 caractères" });
        return;
    }

    const message = await prisma.colonie__messages_chat.create({
        data: {
            auteur_id: req.user!.id,
            contenu: contenu.trim(),
        },
        include: {
            comptes__users: {
                select: { id: true, pseudo: true, role: true },
            },
        },
    });
    res.status(201).json(message);
};

// Supprimer un message
export const deleteMessage = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: "ID de message invalide" });
        return;
    }
    const existing = await prisma.colonie__messages_chat.findUnique({ where: { id } });
    if (!existing) {
        res.status(404).json({ error: "Message introuvable" });
        return;
    }

    if (req.user!.role !== ROLES.ADMIN && existing.auteur_id !== req.user!.id) {
        void logSecurity(
            req,
            SECURITY_INCIDENTS.ACCES_REFUSE,
            `tentative de suppression du message #${id} d'un autre citoyen`,
        );
        res.status(403).json({ error: "Vous ne pouvez supprimer que vos propres messages" });
        return;
    }

    await prisma.colonie__messages_chat.delete({ where: { id } });

    if (req.user!.role === ROLES.ADMIN && existing.auteur_id !== req.user!.id) {
        await logAdminAction(req, {
            action: ADMIN_ACTIONS.SUPPRESSION,
            entite: LOG_ENTITIES.MESSAGE_CHAT,
            entiteId: id,
            details: {
                auteur_id: existing.auteur_id,
                extrait: existing.contenu.slice(0, 80),
            },
        });
    }

    res.status(204).send();
};
