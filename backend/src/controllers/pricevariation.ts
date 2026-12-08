export function calculateStockPriceVariation(
  price: number,
  stockBefore: number,
  stockAfter: number,
): number {
  const difference = stockBefore / Math.max(stockAfter, 1);
  const adjustedPrice = price * difference;
  return Math.max(1, Math.trunc(adjustedPrice));
}