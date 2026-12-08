import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { logAdminAction, logJournal, ADMIN_ACTIONS, LOG_ENTITIES, } from "../lib/logger.js";

const VALID_EVENT_TYPES = new Set([
    "ravitaillement",
    "maintenance",
    "couvre_feu",
    "conseil",
]);

const MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

function parsePositiveId(raw: string | string[] | undefined): number | null {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function formatEvent(row: {
    id: number;
    titre: string;
    type_evenement: string;
    date_debut: Date;
    date_fin: Date | null;
}) {
    return {
        id: row.id,
        titre: row.titre,
        type_evenement: row.type_evenement,
        date_debut: row.date_debut.toISOString(),
        date_fin: row.date_fin ? row.date_fin.toISOString() : null,
    };
}

// ============================================================================
// LECTURE DES ÉPHÉMÉRIDES (PUBLIC)
// ============================================================================

// GET /api/events?month=YYYY-MM — Liste les événements d'un mois
export const getEvents = async (req: Request, res: Response): Promise<void> => {
    const monthParam = req.query.month;
    let where: { date_debut?: { gte: Date; lt: Date } } | undefined;

    if (typeof monthParam === "string" && monthParam.trim() !== "") {
        const match = MONTH_PATTERN.exec(monthParam.trim());
        if (!match) {
            res.status(400).json({ error: "format de mois invalide (attendu : AAAA-MM)" });
            return;
        }
        const year = Number(match[1]);
        const monthIndex = Number(match[2]) - 1;
        const start = new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0));
        const end = new Date(Date.UTC(year, monthIndex + 1, 1, 0, 0, 0));
        where = { date_debut: { gte: start, lt: end } };
    }

    const rows = await prisma.colonie__evenements.findMany({
        where,
        orderBy: [{ date_debut: "asc" }, { id: "asc" }],
    });

    res.json(rows.map(formatEvent));
}; 