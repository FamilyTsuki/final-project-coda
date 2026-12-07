import type { Request, Response } from "express";
import { logAccess, logSecurity, logAdminAction, logPriceChange, logOrderStatus, logJournal, SECURITY_INCIDENTS, type AdminAction, type LogEntity, type SecurityIncident, } from "../lib/logger.js";
import { ROLES } from "../config/roles.js";

type beaconCategory =
    | "auth"
    | "securite"
    | "audit"
    | "bourse"
    | "commande"
    | "journal";

interface beaconBody {
    category?: beaconCategory;
    payload?: Record<string, unknown>;
}

// POST /api/logs/beacon - Récepteur universel pour navigator.sendBeacon()
export const receiveBeaconLog = async (req: Request, res: Response): Promise<void> => {
    const { category, payload = {} } = (req.body ?? {}) as beaconBody;
    const user = req.user;
    const isStaff = user?.role === ROLES.ADMIN || user?.role === ROLES.EDITEUR;

    switch (category) {
        case "auth": {
            const action = typeof payload.action === "string" ? payload.action : "evenement_client";
            const details = typeof payload.details === "string" ? payload.details : undefined;
            await logAccess(req, action, user?.id ?? null, {
                succes: typeof payload.succes === "boolean" ? payload.succes : true,
                details,
            });
            break;
        }

    }
}