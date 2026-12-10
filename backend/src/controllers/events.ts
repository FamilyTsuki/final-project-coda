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

// ============================================================================
// GESTION DES ÉVÉNEMENTS (ADMIN UNIQUEMENT)
// ============================================================================

// POST /api/events — Créer un événement critique sur le calendrier
export const createEvent = async (req: Request, res: Response): Promise<void> => {
    const body = (req.body ?? {}) as {
        titre?: unknown;
        type_evenement?: unknown;
        date_debut?: unknown;
        date_fin?: unknown;
    };

    const titre = typeof body.titre === "string" ? body.titre.trim() : "";
    if (titre.length < 2 || titre.length > 100) {
        res.status(400).json({ error: "Le titre doit contenir entre 2 et 100 caractères" });
        return;
    }

    const typeEvenement = typeof body.type_evenement === "string" ? body.type_evenement.trim() : "";
    if (!VALID_EVENT_TYPES.has(typeEvenement)) {
        res.status(400).json({
            error: `Type d'événement invalide (${[...VALID_EVENT_TYPES].join(", ")}).`,
        });
        return;
    }

    const dateDebut = typeof body.date_debut === "string" ? new Date(body.date_debut) : null;
    if (!dateDebut || Number.isNaN(dateDebut.getTime())) {
        res.status(400).json({ error: "Date de début invalide (format ISO attendu)" });
        return;
    }

    let dateFin: Date | null = null;
    if (body.date_fin !== undefined && body.date_fin !== null && body.date_fin !== "") {
        if (typeof body.date_fin !== "string") {
            res.status(400).json({ error: "Date de fin invalide" });
            return;
        }
        const parsedFin = new Date(body.date_fin);
        if (Number.isNaN(parsedFin.getTime()) || parsedFin < dateDebut) {
            res.status(400).json({ error: "La date de fin doit être postérieure à la date de début" });
            return;
        }
        dateFin = parsedFin;
    }

    const created = await prisma.colonie__evenements.create({
        data: {
            createur_id: req.user!.id,
            titre,
            type_evenement: typeEvenement,
            date_debut: dateDebut,
            date_fin: dateFin,
        },
    });

    await logAdminAction(req, {
        action: ADMIN_ACTIONS.CREATION,
        entite: LOG_ENTITIES.EVENEMENT,
        entiteId: created.id,
        details: { titre: created.titre, type_evenement: created.type_evenement },
    });
    await logJournal(`Éphéméride planifiée (${typeEvenement}) : « ${created.titre} ».`, req.user?.id);
    res.status(201).json(formatEvent(created));
};

// PUT /api/events/:id — Modifier un événement
export const updateEvent = async (req: Request, res: Response): Promise<void> => {
    const id = parsePositiveId(req.params.id);
    if (!id) {
        res.status(400).json({ error: "ID d'évenement invalide" });
        return;
    }

    const existing = await prisma.colonie__evenements.findUnique({ where: { id } });
    if (!existing) {
        res.status(404).json({ error: "Evenement introuvable" });
        return;
    }

    const body = (req.body ?? {}) as {
        titre?: unknown;
        type_evenement?: unknown;
        date_debut?: unknown;
        date_fin?: unknown;
    };

    const data: {
        titre?: string;
        type_evenement?: string;
        date_debut?: Date;
        date_fin?: Date | null;
    } = {};

    if (body.titre !== undefined) {
        if (typeof body.titre !== "string" || body.titre.trim().length < 2 || body.titre.trim().length > 100) {
            res.status(400).json({ error: "Titre invalide (2 à 100 caractère)" });
            return;
        }
        data.titre = body.titre.trim();
    }

    if (body.type_evenement !== undefined) {
        if (typeof body.type_evenement !== "string" || !VALID_EVENT_TYPES.has(body.type_evenement)) {
            res.status(400).json({ error: "Type d'événement invalide" });
            return;
        }
        data.type_evenement = body.type_evenement;
    }

    if (body.date_debut !== undefined) {
        const parsed = typeof body.date_debut === "string" ? new Date(body.date_debut) : null;
        if (!parsed || Number.isNaN(parsed.getTime())) {
            res.status(400).json({ error: "Date de début invalide" });
            return;
        }
        data.date_debut = parsed;
    }

    if (body.date_fin !== undefined) {
        if (body.date_fin === null || body.date_fin === "") {
            data.date_fin = null;
        } else {
            const parsed = typeof body.date_fin === "string" ? new Date(body.date_fin) : null;
            if (!parsed || Number.isNaN(parsed.getTime())) {
                res.status(400).json({ error: "Date de fin invalide" });
                return;
            }
            data.date_fin = parsed;
        }
    }

    const updated = await prisma.colonie__evenements.update({ where: { id }, data });

    await logAdminAction(req, {
        action: ADMIN_ACTIONS.MODIFICATION,
        entite: LOG_ENTITIES.EVENEMENT,
        entiteId: id,
        details: { titre: updated.titre, type_evenement: updated.type_evenement },
    });
    res.json(formatEvent(updated));
};

// DELETE /api/events/:id — Supprimer un événement
export const deleteEvent = async (req: Request, res: Response): Promise<void> => {
    const id = parsePositiveId(req.params.id);
    if (!id) {
        res.status(400).json({ error: "ID d'événement invalide" });
        return;
    }

    const existing = await prisma.colonie__evenements.findUnique({ where: { id } });
    if (!existing) {
        res.status(404).json({ error: "Evenement introuvable" });
        return;
    }

    await prisma.colonie__evenements.delete({ where: { id } });

    await logAdminAction(req, {
        action: ADMIN_ACTIONS.SUPPRESSION,
        entite: LOG_ENTITIES.EVENEMENT,
        entiteId: id,
        details: { titre: existing.titre, type_evenement: existing.type_evenement },
    });

    res.status(204).send();
};