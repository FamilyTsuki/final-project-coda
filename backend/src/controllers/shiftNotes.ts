import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const VALID_EVENT_TYPES = new Set(["matin", "soir"]);
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseIsoDay(raw: unknown): Date | null {
    if (typeof raw !== "string" || !ISO_DATE_PATTERN.test(raw.trim())) return null;
    const parsed = new Date(`${raw.trim()}T00:00:00.000Z`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatIsoDay(date: Date): string {
    return date.toISOString().slice(0, 10);
}

// ============================================================================
// LECTURE DES NOTES DE QUART DU CITOYEN CONNECTÉ
// ============================================================================

// GET /api/shift-notes?date=YYYY-MM-DD — Récupère les notes du citoyen pour une date
export const getShiftNotes = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const dateParam = req.query.date;

    const where: { user_id: number; jour?: Date } = { user_id: userId };

    if (dateParam !== undefined && dateParam !== "") {
        const parsedDay = parseIsoDay(dateParam);
        if (!parsedDay) {
            res.status(400).json({ error: "Format de date invalide (attendu : AAAA-MM-JJ)" });
            return;
        }
        where.jour = parsedDay;
    }

    const rows = await prisma.colonie__notes_quart.findMany({
        where,
        include: { comptes__users: { select: { pseudo: true } } },
        orderBy: [{ jour: "desc" }, { quart: "asc" }],
    });

    res.json(
        rows.map((row) => ({
            id: row.id,
            jour: formatIsoDay(row.jour),
            quart: row.quart,
            contenu: row.contenu,
            auteur: row.comptes__users.pseudo,
            date_modification: row.date_modification.toISOString(),
        })),
    );
};