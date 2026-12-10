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
        // Enregistre un événement d'authentification / session côté client dans comptes__logs_acces
        case "auth": {
            const action = typeof payload.action === "string" ? payload.action : "evenement_client";
            const details = typeof payload.details === "string" ? payload.details : undefined;
            await logAccess(req, action, user?.id ?? null, {
                succes: typeof payload.succes === "boolean" ? payload.succes : true,
                details,
            });
            break;
        }

        // Enregistre un incident de sécurité signalé par le client dans comptes__logs_securite
        case "securite": {
            const type = (payload.type as SecurityIncident) || SECURITY_INCIDENTS.ACCES_REFUSE;
            const details = typeof payload.details === "string" ? payload.details : "signalement client";
            await logSecurity(req, type, details);
            break;
        }

        // Enregistre une action d'audit back-office dans comptes__logs_actions (réservé Éditeur / Admin)
        case "audit": {
            if (!isStaff) {
                res.status(403).end();
                return;
            }
            await logAdminAction(req, {
                action: (payload.action as AdminAction) || "MODIFICATION",
                entite: (payload.entite as LogEntity) || "produit",
                entiteId: typeof payload.entiteId === "number" ? payload.entiteId : null,
                details: typeof payload.details === "object" && payload.details !== null
                    ? (payload.details as Record<string, unknown>) : undefined,
            });
            break;
        }

        // Enregistre une variation de prix de la Bourse du cuivre dans boutique_historique_prix
        case "bourse": {
            if (!isStaff) {
                res.status(403).end();
                return;
            }
            if (
                typeof payload.produitId === "number" &&
                typeof payload.ancienPrix === "number" &&
                typeof payload.nouveauPrix === "number"
            ) {
                await logPriceChange({
                    produitId: payload.produitId,
                    ancienPrix: payload.ancienPrix,
                    nouveauPrix: payload.nouveauPrix,
                    ancienStock: typeof payload.ancienStock === "number" ? payload.ancienStock : 0,
                    nouveauStock: typeof payload.nouveauStock === "number" ? payload.nouveauStock : 0,
                    userId: user?.id ?? null,
                });
            }
            break;
        }

        // Enregistre un changement de statut de commande dans boutique__historique_commandes
        case "commande": {
            if (
                user &&
                typeof payload.commandeId === "number" &&
                typeof payload.nouveauStatut === "string"
            ) {
                await logOrderStatus({
                    commandeId: payload.commandeId,
                    ancienStatut: typeof payload.ancienStatut === "string" ? payload.ancienStatut : null,
                    nouveauStatut: payload.nouveauStatut,
                    userId: user.id,
                });
            }
            break;
        }

        // Enregistre un événement public dans le Journal des survivants (colonie__journal)
        case "journal": {
            if (typeof payload.message === "string" && payload.message.trim()) {
                await logJournal(payload.message.trim(), user?.id ?? null);
            }
            break;
        }
        default:
            res.status(400).json({ error: "Catégorie de log inconnue" });
            return;
    }
    res.status(204).end();
}; 