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