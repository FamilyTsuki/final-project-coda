import type { Request, Response } from "express";
import { Prisma } from "../../../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { ROLES, type Role } from "../config/roles.js";
import { logAdminAction, logJournal, logOrderStatus, ADMIN_ACTIONS, LOG_ENTITIES } from "../lib/logger.js";
import { formatIsoDate, parseIsoDate, todayIsoDate } from "../lib/promo.js";
import { stripe } from "../lib/stripe.js";
import {
  CANCELLED_JOURNAL_MESSAGE,
  formatInvoice,
  formatOrder,
  orderInclude,
  refundStripePaymentIfNeeded,
} from "./order.js";

const VALID_ROLES = Object.values(ROLES) as string[];
const LOGS_LIMIT = 100;
const userSummary = {
  select: { id: true, pseudo: true, email: true },
} as const;

// ============================================================================
// UTILISATEURS
// ============================================================================

// GET /api/admin/users — Lister tous les citoyens
export const getAllUsers = async (_req: Request, res: Response): Promise<void> => {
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
export const updateUserRole = async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params.id);
  const { role } = req.body as { role?: string };

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "ID utilisateur invalide" });
    return;
  }
  if (!role || !VALID_ROLES.includes(role)) {
    res.status(400).json({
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
export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "ID utilisateur invalide" });
    return;
  }

  if (req.user?.id === id) {
    res.status(400).json({ error: "Vous ne pouvez pas supprimer votre propre compte." });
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
export const getAccessLogs = async (req: Request, res: Response): Promise<void> => {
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
export const getSecurityLogs = async (req: Request, res: Response): Promise<void> => {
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
export const getAdminActionLogs = async (req: Request, res: Response): Promise<void> => {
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
export const getAllDiscounts = async (_req: Request, res: Response): Promise<void> => {
  const rows = await prisma.boutique__code_promos.findMany({
    orderBy: { id: "desc" },
  });
  res.json(rows.map(formatDiscount));
};

// POST /api/admin/discounts — Créer un nouveau code promo
export const createDiscount = async (req: Request, res: Response): Promise<void> => {
  const body = (req.body ?? {}) as {
    code?: unknown;
    pourcentage?: unknown;
    valeur?: unknown;
    date_expiration?: unknown;
  };
  const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";

  if (!CODE_PATTERN.test(code)) {
    res.status(400).json({
      error: "Code invalide : 3 à 50 caractères (lettres, chiffres, tirets).",
    });
    return;
  }

  const rawPct = body.pourcentage ?? body.valeur;
  const pourcentage = Number(rawPct);
  if (!Number.isInteger(pourcentage) || pourcentage < 1 || pourcentage > 100) {
    res.status(400).json({ error: "Le pourcentage doit être un entier entre 1 et 100." });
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
export const updateDiscount = async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "ID de code promo invalide" });
    return;
  }

  const { actif } = (req.body ?? {}) as { actif?: unknown };
  if (typeof actif !== "boolean") {
    res.status(400).json({ error: "Le champ 'actif' (booléen) est requis" });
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
export const deleteDiscount = async (req: Request, res: Response): Promise<void> => {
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
export const getPriceHistoryLogs = async (_req: Request, res: Response): Promise<void> => {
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
export const getOrderStatusLogs = async (_req: Request, res: Response): Promise<void> => {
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

// ============================================================================
// COMMANDES & FACTURES
// ============================================================================

const VALID_ORDER_STATUSES = new Set([
  "en_attente",
  "payee",
  "en_preparation",
  "expediee",
  "livree",
  "annulee",
]);
const PAID_ORDER_STATUSES = new Set(["payee", "en_preparation", "expediee", "livree"]);
const ORDERS_PAGE_SIZE = 20;
const MAX_INVOICE_RETRY = 3;

const adminOrderInclude = {
  comptes__users: { select: { pseudo: true, email: true } },
  boutique__lignes_commande: { select: { quantite: true } },
} as const;

type AdminOrderRow = NonNullable<
  Awaited<
    ReturnType<
      typeof prisma.boutique__commandes.findUnique<{
        where: { id: number };
        include: typeof adminOrderInclude;
      }>
    >
  >
>;

function formatAdminOrder(commande: AdminOrderRow) {
  return {
    id: commande.id,
    id_facture: commande.id_facture,
    date_commande: commande.date_commande.toISOString(),
    total: commande.total,
    statut: commande.statut,
    articles: commande.boutique__lignes_commande.reduce((sum, l) => sum + l.quantite, 0),
    paiement: commande.paiement,
    client: commande.comptes__users.pseudo,
    client_email: commande.comptes__users.email,
  };
}

async function assignStatusWithInvoice(id: number, statut: string): Promise<AdminOrderRow> {
  for (let attempt = 1; attempt <= MAX_INVOICE_RETRY; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const { _max } = await tx.boutique__commandes.aggregate({
          _max: { id_facture: true },
        });
        const nextInvoiceId = (_max.id_facture ?? 0) + 1;

        return tx.boutique__commandes.update({
          where: { id },
          data: { statut, id_facture: nextInvoiceId },
          include: adminOrderInclude,
        });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002" &&
        attempt < MAX_INVOICE_RETRY
      ) {
        continue;
      }
      throw error;
    }
  }

  throw new Error("Impossible d'attribuer un numéro de facture unique.");
}

/** Rembourse un PaymentIntent, ou confirme qu'un remboursement existe déjà. */
async function ensureStripeRefund(paymentIntentId: string): Promise<boolean> {
  if (await refundStripePaymentIfNeeded(paymentIntentId)) return true;
  try {
    const refunds = await stripe.refunds.list({ payment_intent: paymentIntentId, limit: 10 });
    return refunds.data.some((refund) => refund.status === "succeeded" || refund.status === "pending");
  } catch (error) {
    console.error(`[admin] Vérification du remboursement impossible pour ${paymentIntentId} :`, error);
    return false;
  }
}

class AdminOrderConflictError extends Error {}

/** B6 : commande payée -> annulée. Statut et remise en stock dans une seule transaction. */
async function cancelPaidOrder(id: number, fromStatut: string): Promise<AdminOrderRow> {
  return prisma.$transaction(async (tx) => {
    const locked = await tx.boutique__commandes.updateMany({
      where: { id, statut: fromStatut },
      data: { statut: "annulee" },
    });
    if (locked.count === 0) throw new AdminOrderConflictError();

    const lignes = await tx.boutique__lignes_commande.findMany({
      where: { commande_id: id },
      select: { produit_id: true, quantite: true },
    });
    for (const ligne of lignes) {
      await tx.boutique__produits.update({
        where: { id: ligne.produit_id },
        data: { stock: { increment: ligne.quantite } },
      });
    }

    return tx.boutique__commandes.findUniqueOrThrow({
      where: { id },
      include: adminOrderInclude,
    });
  });
}

// GET /api/admin/orders — Lister toutes les commandes (paginé, filtrable, recherchable)
export const getAdminOrders = async (req: Request, res: Response): Promise<void> => {
  const { statut, page, limit, search } = req.query;

  const where: Prisma.boutique__commandesWhereInput = {};
  if (typeof statut === "string" && statut.trim()) {
    const cleanStatut = statut.trim();
    if (!VALID_ORDER_STATUSES.has(cleanStatut)) {
      res.status(400).json({ error: "Statut de commande invalide." });
      return;
    }
    where.statut = cleanStatut;
  }

  if (typeof search === "string" && search.trim()) {
    const term = search.trim();
    const orClauses: Prisma.boutique__commandesWhereInput[] = [
      { comptes__users: { pseudo: { contains: term } } },
      { comptes__users: { email: { contains: term } } },
      { livraison_destinataire: { contains: term } },
    ];
    const refMatch = /^(?:(?:CV|F)-\d{4}-)?0*(\d+)$/i.exec(term);
    if (refMatch) {
      const numericId = Number(refMatch[1]);
      if (Number.isSafeInteger(numericId) && numericId > 0) {
        orClauses.push({ id: numericId }, { id_facture: numericId });
      }
    }
    where.OR = orClauses;
  }

  const requestedPage = Math.max(1, Math.floor(Number(page)) || 1);
  const pageSize = Math.min(Math.max(Math.floor(Number(limit)) || ORDERS_PAGE_SIZE, 1), 100);

  const total = await prisma.boutique__commandes.count({ where });
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(requestedPage, pages);

  const commandes = await prisma.boutique__commandes.findMany({
    where,
    include: adminOrderInclude,
    orderBy: [{ date_commande: "desc" }, { id: "desc" }],
    skip: (currentPage - 1) * pageSize,
    take: pageSize,
  });

  res.json({
    commandes: commandes.map(formatAdminOrder),
    page: currentPage,
    pages,
    total,
  });
};

// PATCH /api/admin/orders/:id — Changer le statut d'une commande
export const updateAdminOrderStatus = async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "ID de commande invalide" });
    return;
  }

  const { statut } = (req.body ?? {}) as { statut?: unknown };
  if (typeof statut !== "string" || !VALID_ORDER_STATUSES.has(statut)) {
    res.status(400).json({ error: "Statut de commande invalide" });
    return;
  }

  const before = await prisma.boutique__commandes.findUnique({
    where: { id },
    include: adminOrderInclude,
  });
  if (!before) {
    res.status(404).json({ error: "Commande introuvable" });
    return;
  }

  if (before.statut === statut) {
    res.json(formatAdminOrder(before));
    return;
  }

  // B6 : une commande annulée est définitive.
  if (before.statut === "annulee") {
    res.status(409).json({ error: "Une commande annulée est définitive." });
    return;
  }

  let updated: AdminOrderRow;
  if (statut === "annulee" && PAID_ORDER_STATUSES.has(before.statut)) {
    // Stripe d'abord : on n'annule jamais une commande débitée sans rendre l'argent.
    if (before.paiement === "carte" && before.stripePaymentIntentId) {
      const refunded = await ensureStripeRefund(before.stripePaymentIntentId);
      if (!refunded) {
        res
          .status(502)
          .json({ error: "Le remboursement Stripe a échoué : la commande n'a pas été annulée." });
        return;
      }
    }
    try {
      updated = await cancelPaidOrder(id, before.statut);
    } catch (error) {
      if (error instanceof AdminOrderConflictError) {
        res.status(409).json({ error: "La commande a changé de statut entre-temps. Rechargez." });
        return;
      }
      throw error;
    }
  } else {
    updated =
      before.id_facture === null && PAID_ORDER_STATUSES.has(statut)
        ? await assignStatusWithInvoice(id, statut)
        : await prisma.boutique__commandes.update({
            where: { id },
            data: { statut },
            include: adminOrderInclude,
          });
  }

  await logOrderStatus({
    commandeId: id,
    ancienStatut: before.statut,
    nouveauStatut: updated.statut,
    userId: req.user?.id ?? null,
  });
  if (updated.statut === "annulee") {
    await logJournal(CANCELLED_JOURNAL_MESSAGE, null);
  }
  await logAdminAction(req, {
    action: ADMIN_ACTIONS.MODIFICATION,
    entite: LOG_ENTITIES.COMMANDE,
    entiteId: id,
    details: {
      avant: before.statut,
      apres: updated.statut,
      id_facture: updated.id_facture,
    },
  });

  res.json(formatAdminOrder(updated));
};

// GET /api/admin/orders/:id/invoice — Consulter la facture complète d'une commande
export const getAdminOrderInvoice = async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "ID de commande invalide" });
    return;
  }

  const commande = await prisma.boutique__commandes.findUnique({
    where: { id },
    include: orderInclude,
  });
  if (!commande) {
    res.status(404).json({ error: "Commande introuvable" });
    return;
  }

  res.json(await formatInvoice(commande));
};
