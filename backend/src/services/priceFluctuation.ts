import { prisma } from "../lib/prisma.js";
import { logPriceChange } from "../lib/logger.js";

const VIEW_COOLDOWN_MS = 15 * 1000;
const VIEW_MIN_RATE = -0.04;
const VIEW_MAX_RATE = 0.05;

const lastFluctuationAt = new Map<number, number>();

export function randomRate(minRate: number, maxRate: number): number {
  return minRate + Math.random() * (maxRate - minRate);
}

export function applyRate(price: number, rate: number): number {
  const nextPrice = Math.round(price * (1 + rate));
  if (nextPrice < 1) {
    return 1;
  }
  return nextPrice;
}

export async function fluctuateOnView(productId: number): Promise<number | null> {
  const product = await prisma.boutique__produits.findUnique({
    where: { id: productId },
    select: { prix: true, stock: true },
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

  const nextPrice = applyRate(product.prix, randomRate(VIEW_MIN_RATE, VIEW_MAX_RATE));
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
