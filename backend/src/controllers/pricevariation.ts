import { prisma } from "../lib/prisma.js";
import { logPriceChange } from "../lib/logger.js";

export function calculateStockPriceVariation(
  price: number,
  stockYesterday: number,
  stockToday: number,
): number {
  const difference = stockYesterday / Math.max(stockToday, 1);
  const adjustedPrice = price * difference;
  return Math.max(1, Math.trunc(adjustedPrice));
}

export async function varyProductPrices(): Promise<void> {
  const products = await prisma.boutique__produits.findMany({
    select: { id: true, prix: true, stock: true, stock_veille: true },
  });

  for (const product of products) {
    const newPrice = calculateStockPriceVariation(
      product.prix,
      product.stock_veille,
      product.stock,
    );

    await prisma.boutique__produits.update({
      where: { id: product.id },
      data: {
        prix: newPrice,
        stock_veille: product.stock,
      },
    });

    await logPriceChange({
      produitId: product.id,
      ancienPrix: product.prix,
      nouveauPrix: newPrice,
      ancienStock: product.stock_veille,
      nouveauStock: product.stock,
      logUnchanged: true,
    });
  }
}