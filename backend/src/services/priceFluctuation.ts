import { prisma } from "../lib/prisma.js";
import { logPriceChange } from "../lib/logger.js";
import { clampPriceToInitial } from "../controllers/pricevariation.js";

const VIEW_COOLDOWN_MS = 15 * 1000;
const VIEW_MIN_RATE = -0.04;
const VIEW_MAX_RATE = 0.05;

const lastFluctuationAt = new Map<number, number>();

export function randomRate(minRate: number, maxRate: number): number {
  return minRate + Math.random() * (maxRate - minRate);
}

export function applyRate(price: number, rate: number, initialPrice?: number): number {
  const rawNextPrice = price * (1 + rate);
  return clampPriceToInitial(rawNextPrice, initialPrice && initialPrice > 0 ? initialPrice : price);
}

export async function fluctuateOnView(productId: number): Promise<number | null> {
  const product = await prisma.boutique__produits.findUnique({
    where: { id: productId },
    select: { prix: true, prix_initial: true, stock: true },
  });
  if (!product) {
    return null;
  }

  const now = Date.now();
  const previous = lastFluctuationAt.get(productId);
  if (previous !== undefined && now - previous < VIEW_COOLDOWN_MS) {
    return product.prix;
  }
  lastFluctuationAt.set(productId, now);

  const nextPrice = applyRate(
    product.prix,
    randomRate(VIEW_MIN_RATE, VIEW_MAX_RATE),
    product.prix_initial,
  );
  if (nextPrice === product.prix) {
    return product.prix;
  }

  await prisma.boutique__produits.update({
    where: { id: productId },
    data: { prix: nextPrice },
  });
  await logPriceChange({
    produitId: productId,
    ancienPrix: product.prix,
    nouveauPrix: nextPrice,
    ancienStock: product.stock,
    nouveauStock: product.stock,
    userId: null,
  });
  return nextPrice;
}
