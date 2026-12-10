// Bornes de la Bourse du cuivre par rapport au prix initial du produit
const MIN_PRICE_RATIO = 0.5; // -50 % minimum (plancher)
const MAX_PRICE_RATIO = 2.0; // +100 % maximum (plafond)

// Limite de variation sur un seul changement de stock (-25 % à +25 %)
const MAX_STOCK_STEP_RATE = 0.25;
const RESTOCK_FROM_ZERO_RATE = -0.1; // -10 % lors d'un réapprovisionnement depuis 0
const LOW_STOCK_THRESHOLD = 5;
const LOW_STOCK_BONUS_RATE = 0.05; // +5 % de tension si le stock devient critique

// Variation sur les likes / unlikes (+2 % / -2 %, anti-spam 30 s par utilisateur/produit)
const LIKE_STEP_RATE = 0.02;
const LIKE_COOLDOWN_MS = 30 * 1000;
const lastLikeFluctuationAt = new Map<string, number>();

/**
 * Borne un prix calculé entre 50 % et 200 % du prix initial (minimum absolu : 1).
 */
export function clampPriceToInitial(nextPrice: number, initialPrice?: number): number {
  const rounded = Math.round(nextPrice);
  if (!initialPrice || initialPrice <= 0) {
    return Math.max(1, rounded);
  }

  const minPrice = Math.max(1, Math.round(initialPrice * MIN_PRICE_RATIO));
  const maxPrice = Math.max(minPrice, Math.round(initialPrice * MAX_PRICE_RATIO));
  return Math.min(maxPrice, Math.max(minPrice, rounded));
}

/**
 * Calcule le nouveau prix suite à une variation de stock (achat ou réapprovisionnement).
 * - Stock en baisse  -> le prix monte (rareté)
 * - Stock en hausse  -> le prix baisse (abondance)
 */
export function calculateStockPriceVariation(
  price: number,
  stockBefore: number,
  stockAfter: number,
  initialPrice?: number,
): number {
  if (stockAfter === stockBefore) {
    return clampPriceToInitial(price, initialPrice);
  }

  let rate = 0;

  if (stockBefore <= 0 && stockAfter > 0) {
    // Cas particulier : retour en stock après rupture (évite une division ou multiplication par 0)
    rate = RESTOCK_FROM_ZERO_RATE;
  } else if (stockBefore > 0) {
    // Positif si le stock baisse, négatif si le stock augmente
    const rawRatio = (stockBefore - stockAfter) / stockBefore;
    rate = Math.max(-MAX_STOCK_STEP_RATE, Math.min(MAX_STOCK_STEP_RATE, rawRatio * MAX_STOCK_STEP_RATE));
  }

  // Tension supplémentaire si le stock passe sous le seuil critique
  if (stockAfter < stockBefore && stockAfter <= LOW_STOCK_THRESHOLD) {
    rate = Math.min(MAX_STOCK_STEP_RATE, rate + LOW_STOCK_BONUS_RATE);
  }

  const adjustedPrice = price * (1 + rate);
  return clampPriceToInitial(adjustedPrice, initialPrice && initialPrice > 0 ? initialPrice : price);
}

/**
 * Vérifie si un utilisateur peut déclencher une variation de prix sur un like
 * (anti-spam : max 1 fluctuation toutes les 30 s par couple utilisateur + produit).
 */
export function canFluctuateOnLike(userId: number, productId: number): boolean {
  const key = `${userId}:${productId}`;
  const now = Date.now();
  const previous = lastLikeFluctuationAt.get(key);

  if (previous !== undefined && now - previous < LIKE_COOLDOWN_MS) {
    return false;
  }

  lastLikeFluctuationAt.set(key, now);
  return true;
}

/**
 * Calcule le nouveau prix suite à un like (+2 %) ou un unlike (-2 %),
 * toujours borné par rapport au prix initial.
 */
export function calculateLikePriceVariation(
  price: number,
  liked: boolean,
  initialPrice?: number,
): number {
  const delta = Math.max(1, Math.round(price * LIKE_STEP_RATE));
  const rawNextPrice = liked ? price + delta : price - delta;
  return clampPriceToInitial(rawNextPrice, initialPrice && initialPrice > 0 ? initialPrice : price);
}