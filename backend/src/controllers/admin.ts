import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { ROLES, type Role } from "../config/roles.js";
import { logAdminAction, ADMIN_ACTIONS, LOG_ENTITIES } from "../lib/logger.js";
import { formatIsoDate, parseIsoDate, todayIsoDate } from "../lib/promo.js";

const VALID_ROLES = Object.values(ROLES) as string[];
const LOGS_LIMIT = 100;
const userSummary = {
  select: { id: true, pseudo: true, email: true },
} as const;

// ============================================================================
// UTILISATEURS
// ============================================================================

// GET /api/admin/users — Lister tous les citoyens
export const getAllUsers = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const users = await prisma.comptes__users.findMany({
    select: {
      id: true,
      pseudo: true,
      email: true,
      role: true,
      date_creation: true,
    },
    orderBy: { id: "asc" },
  });
  res.json(users);
};

// PATCH /api/admin/users/:id/role — Changer le rôle d'un citoyen
export const updateUserRole = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = Number(req.params.id);
  const { role } = req.body as { role?: string };

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "ID utilisateur invalide" });
    return;
  }
  if (!role || !VALID_ROLES.includes(role)) {
    res
      .status(400)
      .json({
        error: `Rôle invalide. Valeurs acceptées : ${VALID_ROLES.join(", ")}`,
      });
    return;
  }

  const before = await prisma.comptes__users.findUnique({
    where: { id },
    select: { role: true },
  });
  if (!before) {
    res.status(404).json({ error: "Utilisateur introuvable" });
    return;
  }

  const updated = await prisma.comptes__users.update({
    where: { id },
    data: { role: role as Role },
    select: { id: true, pseudo: true, email: true, role: true },
  });

  if (before.role !== updated.role) {
    await logAdminAction(req, {
      action: ADMIN_ACTIONS.CHANGEMENT_ROLE,
      entite: LOG_ENTITIES.UTILISATEUR,
      entiteId: id,
      details: {
        pseudo: updated.pseudo,
        avant: before.role,
        apres: updated.role,
      },
    });
  }

  res.json(updated);
};

// DELETE /api/admin/users/:id — Supprimer un citoyen
export const deleteUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "ID utilisateur invalide" });
    return;
  }

  if (req.user?.id === id) {
    res
      .status(400)
      .json({ error: "Vous ne pouvez pas supprimer votre propre compte." });
    return;
  }

  const target = await prisma.comptes__users.findUnique({
    where: { id },
    select: { id: true, pseudo: true, email: true, role: true },
  });
  if (!target) {
    res.status(404).json({ error: "Utilisateur introuvable" });
    return;
  }

  // Toutes les FK vers comptes__users sont en CASCADE ou SET NULL sauf boutique__commandes (RESTRICT).
  // Les lignes et historiques de commande cascadent depuis boutique__commandes.
  await prisma.$transaction(async (tx) => {
    await tx.boutique__commandes.deleteMany({ where: { user_id: id } });
    await tx.comptes__users.delete({ where: { id } });
  });

  await logAdminAction(req, {
    action: ADMIN_ACTIONS.SUPPRESSION,
    entite: LOG_ENTITIES.UTILISATEUR,
    entiteId: id,
    details: {
      pseudo: target.pseudo,
      email: target.email,
      role: target.role,
    },
  });

  res.status(204).send();
};

// ============================================================================
// LOGS (ACCÈS, SÉCURITÉ, AUDIT BACK-OFFICE)
// ============================================================================

// GET /api/admin/logs — Consulter les logs d'accès (connexions, inscriptions, 2FA, déconnexions)
export const getAccessLogs = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { succes, action, limit } = req.query;

  const take = Math.min(Math.max(Number(limit) || LOGS_LIMIT, 1), 200);
  const where: { succes?: boolean; action?: string } = {};

  if (succes === "true" || succes === "false") {
    where.succes = succes === "true";
  }
  if (typeof action === "string" && action.trim()) {
    where.action = action.trim();
  }

  const logs = await prisma.comptes__logs_acces.findMany({
    where,
    include: { comptes__users: userSummary },
    orderBy: { date_action: "desc" },
    take,
  });
  res.json(logs);
};

// GET /api/admin/logs/securite — Consulter les incidents de sécurité (401 / 403)
export const getSecurityLogs = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { type_incident } = req.query;
  const where =
    typeof type_incident === "string" && type_incident.trim()
      ? { type_incident: type_incident.trim() }
      : undefined;

  const logs = await prisma.comptes__logs_securite.findMany({
    where,
    include: { comptes__users: userSummary },
    orderBy: { date_incident: "desc" },
    take: LOGS_LIMIT,
  });
  res.json(logs);
};

// GET /api/admin/logs/actions — Consulter l'audit des actions du back-office
export const getAdminActionLogs = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { entite, action } = req.query;
  const where: { entite?: string; action?: string } = {};

  if (typeof entite === "string" && entite.trim()) where.entite = entite.trim();
  if (typeof action === "string" && action.trim()) where.action = action.trim();

  const logs = await prisma.comptes__logs_actions.findMany({
    where,
    include: { comptes__users: userSummary },
    orderBy: { date_action: "desc" },
    take: LOGS_LIMIT,
  });
  res.json(logs);
};

// ============================================================================
// CODES PROMO
// ============================================================================

const CODE_PATTERN = /^[A-Z0-9-]{3,50}$/;

function formatDiscount(row: {
  id: number;
  code: string;
  pourcentage: number;
  date_expiration: Date | null;
  actif: boolean;
}) {
  return {
    id: row.id,
    code: row.code,
    pourcentage: row.pourcentage,
    date_expiration: formatIsoDate(row.date_expiration),
    actif: row.actif,
  };
}

// GET /api/admin/discounts — Lister tous les codes promo
export const getAllDiscounts = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const rows = await prisma.boutique__code_promos.findMany({
    orderBy: { id: "desc" },
  });
  res.json(rows.map(formatDiscount));
};

// POST /api/admin/discounts — Créer un nouveau code promo
export const createDiscount = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const body = (req.body ?? {}) as {
    code?: unknown;
    pourcentage?: unknown;
    valeur?: unknown;
    date_expiration?: unknown;
  };
  const code =
    typeof body.code === "string" ? body.code.trim().toUpperCase() : "";

  if (!CODE_PATTERN.test(code)) {
    res.status(400).json({
      error: "Code invalide : 3 à 50 caractères (lettres, chiffres, tirets).",
    });
    return;
  }

  const rawPct = body.pourcentage ?? body.valeur;
  const pourcentage = Number(rawPct);
  if (!Number.isInteger(pourcentage) || pourcentage < 1 || pourcentage > 100) {
    res
      .status(400)
      .json({ error: "Le pourcentage doit être un entier entre 1 et 100." });
    return;
  }

  let expirationDate: Date | null = null;
  if (
    body.date_expiration !== undefined &&
    body.date_expiration !== null &&
    body.date_expiration !== ""
  ) {
    if (typeof body.date_expiration !== "string") {
      res.status(400).json({
        error: "Date d'expiration invalide (format attendu : AAAA-MM-JJ).",
      });
      return;
    }
    const rawDate = body.date_expiration.trim();
    const parsedDate = parseIsoDate(rawDate);
    if (!parsedDate) {
      res.status(400).json({
        error: "Date d'expiration invalide (format attendu : AAAA-MM-JJ).",
      });
      return;
    }
    if (rawDate < todayIsoDate()) {
      res.status(400).json({
        error: "La date d'expiration ne peut pas être dans le passé.",
      });
      return;
    }
    expirationDate = parsedDate;
  }

  const existing = await prisma.boutique__code_promos.findUnique({
    where: { code },
  });
  if (existing) {
    res.status(409).json({ error: "Ce code promo existe déjà." });
    return;
  }

  const created = await prisma.boutique__code_promos.create({
    data: { code, pourcentage, date_expiration: expirationDate, actif: true },
  });

  await logAdminAction(req, {
    action: ADMIN_ACTIONS.CREATION,
    entite: LOG_ENTITIES.CODE_PROMO,
    entiteId: created.id,
    details: {
      code: created.code,
      pourcentage: created.pourcentage,
      date_expiration: formatIsoDate(created.date_expiration),
    },
  });

  res.status(201).json(formatDiscount(created));
};

// PATCH /api/admin/discounts/:id — Activer / désactiver un code promo
export const updateDiscount = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "ID de code promo invalide" });
    return;
  }

  const { actif } = (req.body ?? {}) as { actif?: unknown };
  if (typeof actif !== "boolean") {
    res
      .status(400)
      .json({ error: "Le champ 'actif' (booléen) est requis" });
    return;
  }

  const before = await prisma.boutique__code_promos.findUnique({
    where: { id },
  });
  if (!before) {
    res.status(404).json({ error: "Code promo introuvable" });
    return;
  }

  const updated = await prisma.boutique__code_promos.update({
    where: { id },
    data: { actif },
  });

  if (before.actif !== updated.actif) {
    await logAdminAction(req, {
      action: ADMIN_ACTIONS.MODIFICATION,
      entite: LOG_ENTITIES.CODE_PROMO,
      entiteId: id,
      details: {
        code: updated.code,
        avant: before.actif,
        apres: updated.actif,
      },
    });
  }
  res.json(formatDiscount(updated));
};

// DELETE /api/admin/discounts/:id — Supprimer un code promo
export const deleteDiscount = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "ID de code promo invalide" });
    return;
  }

  const target = await prisma.boutique__code_promos.findUnique({
    where: { id },
  });
  if (!target) {
    res.status(404).json({ error: "Code promo introuvable" });
    return;
  }

  // La FK boutique__commandes.code_promo_id est en ON DELETE RESTRICT : on la détache
  // avant suppression pour conserver les commandes historiques et leur total figé.
  await prisma.$transaction(async (tx) => {
    await tx.boutique__commandes.updateMany({
      where: { code_promo_id: id },
      data: { code_promo_id: null },
    });
    await tx.boutique__code_promos.delete({ where: { id } });
  });

  await logAdminAction(req, {
    action: ADMIN_ACTIONS.SUPPRESSION,
    entite: LOG_ENTITIES.CODE_PROMO,
    entiteId: id,
    details: {
      code: target.code,
      pourcentage: target.pourcentage,
      date_expiration: formatIsoDate(target.date_expiration),
    },
  });

  res.status(204).send();
};

// ============================================================================
// LOGS BOURSE DU CUIVRE & COMMANDES
// ============================================================================

// GET /api/admin/logs/prix — Consulter l'historique global des variations de prix
export const getPriceHistoryLogs = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const logs = await prisma.boutique__historique_prix.findMany({
    include: {
      boutique__produits: { select: { id: true, nom: true } },
      comptes__users: userSummary,
    },
    orderBy: { date_changement: "desc" },
    take: LOGS_LIMIT,
  });
  res.json(logs);
};

// GET /api/admin/logs/commandes — Consulter l'historique global des statuts de commandes
export const getOrderStatusLogs = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const logs = await prisma.boutique__historique_commandes.findMany({
    include: {
      comptes__users: userSummary,
      boutique__commandes: { select: { id: true, total: true, statut: true } },
    },
    orderBy: { date_changement: "desc" },
    take: LOGS_LIMIT,
  });
  res.json(logs);
}; 