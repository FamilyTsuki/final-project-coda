import { prisma } from "../lib/prisma.js";
import { logPriceChange } from "../lib/logger.js";

export function calculateStockPriceVariation(
  price: number,
  stockYesterday: number,
  stockToday: number,
): number {
  const difference = stockYesterday - stockToday;
  let percentage = 0;

  if (difference > 0) {
    const soldRatio = difference / Math.max(stockYesterday, 1);
    percentage = 5 + Math.min(10, Math.ceil(soldRatio * 10));
  } else if (difference < 0) {
    const restockRatio = -difference / Math.max(stockYesterday, 1);
    percentage = -(5 + Math.min(10, Math.ceil(restockRatio * 10)));
  }

  if (stockToday <= 5) percentage = Math.max(percentage, 10);
  if (stockToday >= 30) percentage = Math.min(percentage, -10);

  const adjustedPrice = price * (1 + percentage / 100);
  return Math.max(1, Math.round(adjustedPrice / 100) * 100);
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

    if (newPrice !== product.prix) {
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
      });
    } else {
      await prisma.boutique__produits.update({
        where: { id: product.id },
        data: { stock_veille: product.stock },
      });
    }
  }
}