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
