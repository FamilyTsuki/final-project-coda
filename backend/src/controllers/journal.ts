import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

// ============================================================================
// CATÉGORISATION DES ENTRÉES DU JOURNAL
// ============================================================================

export type JournalCategory = "commerce" | "bourse" | "chaudiere" | "alerte" | "colonie";

const CATEGORY_KEYWORDS: { category: JournalCategory; keywords: string[] }[] = [
  { category: "alerte", keywords: ["alerte", "soufre", "pic"] },
  { category: "bourse", keywords: ["bourse", "prix", "tarif"] },
  { category: "chaudiere", keywords: ["chaudi", "pression", "maintenance"] },
  { category: "commerce", keywords: ["commande", "comptoir", "stock", "produit"] },
];

const DEFAULT_CATEGORY: JournalCategory = "colonie";

const VALID_CATEGORIES: JournalCategory[] = ["commerce", "bourse", "chaudiere", "alerte", "colonie"];

// Déduit la catégorie d'un message à partir de ses mots-clés
function inferCategory(message: string): JournalCategory {
  const text = message.toLowerCase();

  for (const { category, keywords } of CATEGORY_KEYWORDS) {
    const matches = keywords.some((keyword) => text.includes(keyword));
    if (matches) {
      return category;
    }
  }

  return DEFAULT_CATEGORY;
}

// Vérifie que la catégorie demandée en query appartient aux valeurs autorisées
function isValidCategory(value: unknown): value is JournalCategory {
  return typeof value === "string" && VALID_CATEGORIES.includes(value as JournalCategory);
}

// ============================================================================
// ÉCRITURE DANS LE JOURNAL
// ============================================================================

const MAX_MESSAGE_LENGTH = 255;

// Enregistre une nouvelle entrée dans colonie__journal (sans jamais faire échouer l'appelant)
export async function recordJournalEntry(message: string, userId?: number | null): Promise<void> {
  try {
    await prisma.colonie__journal.create({
      data: {
        message: message.slice(0, MAX_MESSAGE_LENGTH),
        user_id: userId ?? null,
      },
    });
  } catch (error) {
    console.error("Erreur écriture journal :", error);
  }
}

// ============================================================================
// LECTURE DU JOURNAL PUBLIC
// ============================================================================

const JOURNAL_LIMIT = 50;
const JOURNAL_MAX_LIMIT = 100;
const BATCH_SIZE = 200;

type JournalEntry = {
  id: number;
  message: string;
  date_action: string;
  categorie: JournalCategory;
  comptes__users: { id: number; pseudo: string; role: string } | null;
};

// Récupère les dernières entrées (avec filtrage par catégorie et limite configurable)
async function findJournalEntries(
  categoryFilter: JournalCategory | null,
  limit: number,
): Promise<JournalEntry[]> {
  const entries: JournalEntry[] = [];
  let lastId: number | undefined;

  while (entries.length < limit) {
    const rows = await prisma.colonie__journal.findMany({
      orderBy: [{ date_action: "desc" }, { id: "desc" }],
      take: categoryFilter ? BATCH_SIZE : limit,
      ...(lastId !== undefined && { cursor: { id: lastId }, skip: 1 }),
      select: {
        id: true,
        message: true,
        date_action: true,
        comptes__users: { select: { id: true, pseudo: true, role: true } },
      },
    });

    for (const row of rows) {
      const categorie = inferCategory(row.message);
      if (categoryFilter && categorie !== categoryFilter) {
        continue;
      }

      entries.push({
        id: row.id,
        message: row.message,
        date_action: row.date_action.toISOString(),
        categorie,
        comptes__users: row.comptes__users,
      });

      if (entries.length === limit) {
        break;
      }
    }

    const reachedEnd = rows.length < (categoryFilter ? BATCH_SIZE : limit);
    if (!categoryFilter || reachedEnd) {
      break;
    }

    lastId = rows[rows.length - 1].id;
  }

  return entries;
}

// GET /api/journal?categorie=...&limit=50 — Flux public des dernières actions de la colonie
export async function getJournal(req: Request, res: Response): Promise<void> {
  const requestedCategory = req.query.categorie;
  const categoryFilter = isValidCategory(requestedCategory) ? requestedCategory : null;
  const limit = Math.min(Math.max(Number(req.query.limit) || JOURNAL_LIMIT, 1), JOURNAL_MAX_LIMIT);

  const entries = await findJournalEntries(categoryFilter, limit);

  res.json(entries);
}

// ============================================================================
// STATISTIQUES DU JOURNAL
// ============================================================================

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

// GET /api/journal/stats — Compteurs publics (transactions du jour, alertes 24h, notes de quart)
export async function getJournalStats(_req: Request, res: Response): Promise<void> {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const twentyFourHoursAgo = new Date(now.getTime() - 24 * HOUR_MS);

  const [ordersToday, journalLast24h, shiftNotesCount] = await Promise.all([
    prisma.boutique__commandes.count({
      where: { date_commande: { gte: startOfToday } },
    }),

    prisma.colonie__journal.findMany({
      where: { date_action: { gte: twentyFourHoursAgo } },
      select: { message: true },
    }),

    prisma.colonie__notes_quart.count(),
  ]);

  const alertsLast24h = journalLast24h.filter(
    (row) => inferCategory(row.message) === "alerte",
  ).length;

  res.json({
    transactions_jour: ordersToday,
    alertes_24h: alertsLast24h,
    notes_quart: shiftNotesCount,
  });
}
