import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

export type JournalCategory = "commerce" | "bourse" | "chaudiere" | "alerte" | "colonie";

const CATEGORY_KEYWORDS: { category: JournalCategory; keywords: string[] }[] = [
  { category: "alerte", keywords: ["alerte", "soufre", "pic"] },
  { category: "bourse", keywords: ["bourse", "prix", "tarif"] },
  { category: "chaudiere", keywords: ["chaudi", "pression", "maintenance"] },
  { category: "commerce", keywords: ["commande", "comptoir", "stock", "produit"] },
];

const DEFAULT_CATEGORY: JournalCategory = "colonie";

const VALID_CATEGORIES: JournalCategory[] = ["commerce", "bourse", "chaudiere", "alerte", "colonie"];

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

function isValidCategory(value: unknown): value is JournalCategory {
  return typeof value === "string" && VALID_CATEGORIES.includes(value as JournalCategory);
}

const MAX_MESSAGE_LENGTH = 255;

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

const JOURNAL_LIMIT = 50;
const BATCH_SIZE = 200;

type JournalEntry = {
  id: number;
  message: string;
  date_action: string;
  categorie: JournalCategory;
};

async function findJournalEntries(categoryFilter: JournalCategory | null): Promise<JournalEntry[]> {
  const entries: JournalEntry[] = [];
  let lastId: number | undefined;

  while (entries.length < JOURNAL_LIMIT) {
    const rows = await prisma.colonie__journal.findMany({
      orderBy: [{ date_action: "desc" }, { id: "desc" }],
      take: categoryFilter ? BATCH_SIZE : JOURNAL_LIMIT,
      ...(lastId !== undefined && { cursor: { id: lastId }, skip: 1 }),
      select: { id: true, message: true, date_action: true },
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
      });

      if (entries.length === JOURNAL_LIMIT) {
        break;
      }
    }

    const reachedEnd = rows.length < (categoryFilter ? BATCH_SIZE : JOURNAL_LIMIT);
    if (!categoryFilter || reachedEnd) {
      break;
    }

    lastId = rows[rows.length - 1].id;
  }

  return entries;
}

export async function getJournal(req: Request, res: Response): Promise<void> {
  const requestedCategory = req.query.categorie;
  const categoryFilter = isValidCategory(requestedCategory) ? requestedCategory : null;

  const entries = await findJournalEntries(categoryFilter);

  res.json(entries);
}

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const ACTIVE_USER_WINDOW_MS = 15 * MINUTE_MS;

export async function getJournalStats(_req: Request, res: Response): Promise<void> {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const twentyFourHoursAgo = new Date(now.getTime() - 24 * HOUR_MS);
  const activeSince = new Date(now.getTime() - ACTIVE_USER_WINDOW_MS);

  const [recentLogins, ordersToday, journalLast24h, shiftNotesCount] = await Promise.all([
    prisma.comptes__logs_acces.findMany({
      where: {
        succes: true,
        user_id: { not: null },
        date_action: { gte: activeSince },
      },
      distinct: ["user_id"],
      select: { user_id: true },
    }),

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
    citoyens_connectes: recentLogins.length,
    transactions_jour: ordersToday,
    alertes_24h: alertsLast24h,
    notes_quart: shiftNotesCount,
  });
}
