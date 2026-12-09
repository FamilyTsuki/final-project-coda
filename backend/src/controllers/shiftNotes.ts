import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const VALID_SHIFTS = new Set(["matin", "soir"]);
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

// ============================================================================
// CONSIGNATION D'UNE NOTE DE QUART
// ============================================================================

// POST /api/shift-notes — Crée ou met à jour la note du quart pour ce jour
export const saveShiftNote = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const body = (req.body ?? {}) as { jour?: unknown; quart?: unknown; contenu?: unknown };

    const jour = parseIsoDay(body.jour);
    if (!jour) {
        res.status(400).json({ error: "Date invalide (format attendu : AAAA-MM-JJ)" });
        return;
    }

    const quart = typeof body.quart === "string" ? body.quart.trim().toLowerCase() : "";
    if (!VALID_SHIFTS.has(quart)) {
        res.status(400).json({ error: "Le quart doit être strictement 'matin' ou 'soir'" });
        return;
    }

    const contenu = typeof body.contenu === "string" ? body.contenu.trim() : "";
    if (contenu.length === 0 || contenu.length > 2000) {
        res.status(400).json({ error: "La note doit contenir entre 1 et 2000 caractère " });
        return;
    }

    const saved = await prisma.colonie__notes_quart.upsert({
        where: {
            user_id_jour_quart: { user_id: userId, jour, quart },
        },
        update: { contenu },
        create: { user_id: userId, jour, quart, contenu },
        include: { comptes__users: { select: { pseudo: true } } },
    });

    res.status(200).json({
        id: saved.id,
        jour: formatIsoDay(saved.jour),
        quart: saved.quart,
        contenu: saved.contenu,
        auteur: saved.comptes__users.pseudo,
        date_modification: saved.date_modification.toISOString(),
    });
};