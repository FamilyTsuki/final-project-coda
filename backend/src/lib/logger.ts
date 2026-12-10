import type { Request } from "express";
import { prisma } from "./prisma.js";

/**
 * Point central de journalisation de l'application.
 *
 * Chaque table de logs a sa fonction dédiée :
 *  - logAccess        -> comptes__logs_acces            (inscription, connexion, déconnexion, 2FA)
 *  - logSecurity      -> comptes__logs_securite         (401 / 403)
 *  - logAdminAction   -> comptes__logs_actions          (audit du back-office)
 *  - logPriceChange   -> boutique__historique_prix      (bourse du cuivre)
 *  - logOrderStatus   -> boutique__historique_commandes (suivi des commandes)
 *  - logJournal       -> colonie__journal               (journal public des survivants)
 *
 * Toutes les fonctions sont "sûres" : une erreur d'écriture de log est affichée
 * dans la console mais ne fait JAMAIS échouer l'action de l'utilisateur.
 *
 * @example
 * import { logAccess, ACCESS_ACTIONS } from "../lib/logger.js";
 * await logAccess(req, ACCESS_ACTIONS.CONNEXION, user.id);
 * await logAccess(req, ACCESS_ACTIONS.ECHEC_CONNEXION, null, { succes: false, details: "email inconnu" });
 */

// ---------------------------------------------------------------------------
// Constantes (évite les fautes de frappe et permet de filtrer les logs)
// ---------------------------------------------------------------------------

export const ACCESS_ACTIONS = {
  INSCRIPTION: "inscription",
  ECHEC_INSCRIPTION: "échec d'inscription",
  CONNEXION: "connexion",
  ECHEC_CONNEXION: "échec de connexion",
  DECONNEXION: "déconnexion",
  CODE_2FA_ENVOYE: "code 2FA envoyé",
  CODE_2FA_VALIDE: "code 2FA validé",
  CODE_2FA_INVALIDE: "code 2FA invalide",
  SUPPRESSION_COMPTE: "suppression de compte",
} as const;
export type AccessAction = (typeof ACCESS_ACTIONS)[keyof typeof ACCESS_ACTIONS];

export const SECURITY_INCIDENTS = {
  NON_AUTHENTIFIE: "NON_AUTHENTIFIE",
  SESSION_INVALIDE: "SESSION_INVALIDE",
  ACCES_REFUSE: "ACCES_REFUSE",
} as const;
export type SecurityIncident = (typeof SECURITY_INCIDENTS)[keyof typeof SECURITY_INCIDENTS];

export const ADMIN_ACTIONS = {
  CREATION: "CREATION",
  MODIFICATION: "MODIFICATION",
  SUPPRESSION: "SUPPRESSION",
  CHANGEMENT_ROLE: "CHANGEMENT_ROLE",
} as const;
export type AdminAction = (typeof ADMIN_ACTIONS)[keyof typeof ADMIN_ACTIONS];

export const LOG_ENTITIES = {
  PRODUIT: "produit",
  UTILISATEUR: "utilisateur",
  CODE_PROMO: "code_promo",
  COMMANDE: "commande",
  EVENEMENT: "evenement",
  MESSAGE_CHAT: "message_chat",
  SUJET_VOTE: "sujet_vote",
} as const;
export type LogEntity = (typeof LOG_ENTITIES)[keyof typeof LOG_ENTITIES];

// ---------------------------------------------------------------------------
// Utilitaires internes
// ---------------------------------------------------------------------------

/** Adresse IP réelle du client (gère les proxys et l'IPv6 locale). */
export function getClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  const rawIp =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim() ||
    req.socket.remoteAddress ||
    "inconnue";

  return rawIp === "::1" ? "127.0.0.1" : rawIp.replace(/^::ffff:/, "");
}

/** Coupe une chaîne à la taille de la colonne SQL pour éviter une erreur d'insertion. */
function truncate(value: string | null | undefined, max: number): string | null {
  if (value == null) return null;
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

/** Exécute l'écriture d'un log sans jamais propager d'erreur. */
async function safeLog(label: string, write: () => Promise<unknown>): Promise<void> {
  try {
    await write();
  } catch (error) {
    console.error(`[logger] Échec de l'enregistrement du log "${label}" :`, error);
  }
}

// ---------------------------------------------------------------------------
// Fonctions publiques
// ---------------------------------------------------------------------------

/** Authentification : inscription, connexion, déconnexion, 2FA (réussies ou non). */
export async function logAccess(
  req: Request,
  action: AccessAction | string,
  userId?: number | null,
  options: { succes?: boolean; details?: string } = {},
): Promise<void> {
  await safeLog("accès", () =>
    prisma.comptes__logs_acces.create({
      data: {
        user_id: userId ?? null, // null = email inconnu / visiteur
        action: truncate(action, 100)!,
        succes: options.succes ?? true,
        adress_ip: truncate(getClientIp(req), 255)!,
        user_agent: truncate(req.get("user-agent"), 255),
        details: truncate(options.details, 255),
      },
    }),
  );
}

/** Sécurité : tentative d'accès sans session, session invalide ou permission manquante. */
export async function logSecurity(
  req: Request,
  type: SecurityIncident,
  details?: string,
): Promise<void> {
  await safeLog("sécurité", () =>
    prisma.comptes__logs_securite.create({
      data: {
        user_id: req.user?.id ?? null,
        type_incident: type,
        methode: truncate(req.method, 10)!,
        route: truncate(req.originalUrl, 255)!,
        adress_ip: truncate(getClientIp(req), 255)!,
        details: truncate(details, 255),
      },
    }),
  );
}

/** Audit du back-office : qui a créé / modifié / supprimé quoi. */
export async function logAdminAction(
  req: Request,
  params: {
    action: AdminAction;
    entite: LogEntity;
    entiteId?: number | null;
    details?: Record<string, unknown>;
  },
): Promise<void> {
  await safeLog("action admin", () =>
    prisma.comptes__logs_actions.create({
      data: {
        user_id: req.user?.id ?? null,
        action: params.action,
        entite: params.entite,
        entite_id: params.entiteId ?? null,
        details: params.details ? JSON.stringify(params.details) : null,
        adress_ip: truncate(getClientIp(req), 255)!,
      },
    }),
  );
}

/** Bourse du cuivre : ignore les prix identiques sauf pour les changements de stock. */
export async function logPriceChange(params: {
  produitId: number;
  ancienPrix: number;
  nouveauPrix: number;
  ancienStock: number;
  nouveauStock: number;
  userId?: number | null; // null = variation automatique (système / visiteur)
  logUnchanged?: boolean;
}): Promise<void> {
  if (params.ancienPrix === params.nouveauPrix && !params.logUnchanged) return;

  await safeLog("historique prix", () =>
    prisma.boutique__historique_prix.create({
      data: {
        produit_id: params.produitId,
        ancien_prix: params.ancienPrix,
        nouveau_prix: params.nouveauPrix,
        ancien_stock: params.ancienStock,
        nouveau_stock: params.nouveauStock,
        user_id: params.userId ?? null,
      },
    }),
  );
}

/** Commandes : enregistre un changement de statut (ancienStatut = null à la création). */
export async function logOrderStatus(params: {
  commandeId: number;
  ancienStatut?: string | null;
  nouveauStatut: string;
  userId?: number | null;
}): Promise<void> {
  if (params.ancienStatut === params.nouveauStatut) return;

  await safeLog("historique commande", () =>
    prisma.boutique__historique_commandes.create({
      data: {
        commande_id: params.commandeId,
        ancien_statut: truncate(params.ancienStatut, 50),
        nouveau_statut: truncate(params.nouveauStatut, 50)!,
        user_id: params.userId ?? null,
      },
    }),
  );
}

/** Journal des survivants : message public et immersif (userId null = événement système). */
export async function logJournal(message: string, userId?: number | null): Promise<void> {
  await safeLog("journal", () =>
    prisma.colonie__journal.create({
      data: {
        message: truncate(message, 255)!,
        user_id: userId ?? null,
      },
    }),
  );
}
