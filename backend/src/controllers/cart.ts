import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { logJournal, logOrderStatus, logPriceChange } from "../lib/logger.js";
import { formatIsoDate, isPromoExpired } from "../lib/promo.js";
import { calculateStockPriceVariation } from "./pricevariation.js";

class HttpError extends Error {
  status: number;
  details?: Record<string, unknown>;

  constructor(status: number, message: string, details?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function parsePositiveInt(raw: unknown): number | null {
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? value : null;
}

function parseNonNegativeInt(raw: unknown): number | null {
  const value = Number(raw);
  return Number.isInteger(value) && value >= 0 ? value : null;
}

async function buildUserCart(userId: number) {
  const rows = await prisma.boutique__panier.findMany({
    where: { user_id: userId },
    include: { boutique__produits: true },
    orderBy: { produit_id: "asc" },
  });

  const items = rows.map((row) => {
    const product = row.boutique__produits;
    return {
      produit_id: row.produit_id,
      quantite: row.quantite,
      nom: product.nom,
      description: product.description,
      prix: product.prix,
      stock: product.stock,
      sous_total: product.prix * row.quantite,
      stock_insuffisant: row.quantite > product.stock,
    };
  });

  const total = items.reduce((sum, item) => sum + item.sous_total, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantite, 0);

  return { items, total, totalItems };
}

// GET /api/cart
export const getCart = async (req: Request, res: Response): Promise<void> => {
  const cart = await buildUserCart(req.user!.id);
  res.json(cart);
};

// POST /api/cart/items
export const addCartItem = async (req: Request, res: Response): Promise<void> => {
  const body = (req.body ?? {}) as { produit_id?: unknown; quantite?: unknown };
  const productId = parsePositiveInt(body.produit_id);
  const quantite = body.quantite === undefined ? 1 : parsePositiveInt(body.quantite);

  if (!productId || !quantite) {
    res.status(400).json({ error: "Identifiant produit ou quantité invalide" });
    return;
  }

  const product = await prisma.boutique__produits.findUnique({
    where: { id: productId },
    select: { id: true, stock: true },
  });
  if (!product) {
    res.status(404).json({ error: "Produit introuvable" });
    return;
  }

  if (product.stock <= 0) {
    res.status(409).json({ error: "Produit en rupture de stock", stock: 0 });
    return;
  }

  const userId = req.user!.id;
  const existing = await prisma.boutique__panier.findUnique({
    where: { user_id_produit_id: { user_id: userId, produit_id: productId } },
  });

  const newQuantite = (existing?.quantite ?? 0) + quantite;
  if (newQuantite > product.stock) {
    res.status(409).json({
      error: `Stock insuffisant : seulement ${product.stock} exemplaire(s) disponible(s)`,
      stock: product.stock,
      quantiteActuelle: existing?.quantite ?? 0,
    });
    return;
  }

  await prisma.boutique__panier.upsert({
    where: { user_id_produit_id: { user_id: userId, produit_id: productId } },
    update: { quantite: newQuantite },
    create: { user_id: userId, produit_id: productId, quantite: newQuantite },
  });

  const cart = await buildUserCart(userId);
  res.json(cart);
};

// PUT /api/cart/items/:productId
export const updateCartItem = async (req: Request, res: Response): Promise<void> => {
  const productId = parsePositiveInt(req.params.productId);
  const body = (req.body ?? {}) as { quantite?: unknown };
  const quantite = parseNonNegativeInt(body.quantite);

  if (!productId || quantite === null) {
    res.status(400).json({ error: "Identifiant produit ou quantité invalide" });
    return;
  }

  const userId = req.user!.id;

  if (quantite === 0) {
    await prisma.boutique__panier.deleteMany({
      where: { user_id: userId, produit_id: productId },
    });
    const cart = await buildUserCart(userId);
    res.json(cart);
    return;
  }

  const product = await prisma.boutique__produits.findUnique({
    where: { id: productId },
    select: { id: true, stock: true },
  });
  if (!product) {
    res.status(404).json({ error: "Produit introuvable" });
    return;
  }

  if (product.stock <= 0) {
    res.status(409).json({ error: "Produit en rupture de stock", stock: 0 });
    return;
  }

  if (quantite > product.stock) {
    res.status(409).json({
      error: `Stock insuffisant : seulement ${product.stock} exemplaire(s) disponible(s)`,
      stock: product.stock,
    });
    return;
  }

  await prisma.boutique__panier.upsert({
    where: { user_id_produit_id: { user_id: userId, produit_id: productId } },
    update: { quantite },
    create: { user_id: userId, produit_id: productId, quantite },
  });

  const cart = await buildUserCart(userId);
  res.json(cart);
};

// DELETE /api/cart/items/:productId
export const removeCartItem = async (req: Request, res: Response): Promise<void> => {
  const productId = parsePositiveInt(req.params.productId);
  if (!productId) {
    res.status(400).json({ error: "Identifiant produit invalide" });
    return;
  }

  const userId = req.user!.id;
  await prisma.boutique__panier.deleteMany({
    where: { user_id: userId, produit_id: productId },
  });

  const cart = await buildUserCart(userId);
  res.json(cart);
};

// DELETE /api/cart
export const clearCart = async (req: Request, res: Response): Promise<void> => {
  await prisma.boutique__panier.deleteMany({
    where: { user_id: req.user!.id },
  });

  res.json({ items: [], total: 0, totalItems: 0 });
};

// POST /api/cart/merge
export const mergeCart = async (req: Request, res: Response): Promise<void> => {
  const body = (req.body ?? {}) as { items?: unknown };
  if (!Array.isArray(body.items)) {
    res.status(400).json({ error: "Format du panier invalide" });
    return;
  }

  const userId = req.user!.id;
  const entries = body.items as Array<{ produit_id?: unknown; quantite?: unknown }>;

  await prisma.$transaction(async (tx) => {
    for (const entry of entries) {
      const productId = parsePositiveInt(entry?.produit_id);
      const quantite = parsePositiveInt(entry?.quantite);
      if (!productId || !quantite) continue;

      const product = await tx.boutique__produits.findUnique({
        where: { id: productId },
        select: { id: true, stock: true },
      });
      if (!product || product.stock <= 0) continue;

      const existing = await tx.boutique__panier.findUnique({
        where: { user_id_produit_id: { user_id: userId, produit_id: productId } },
      });

      const mergedQuantite = Math.min((existing?.quantite ?? 0) + quantite, product.stock);
      if (mergedQuantite <= 0) continue;

      await tx.boutique__panier.upsert({
        where: { user_id_produit_id: { user_id: userId, produit_id: productId } },
        update: { quantite: mergedQuantite },
        create: { user_id: userId, produit_id: productId, quantite: mergedQuantite },
      });
    }
  });

  const cart = await buildUserCart(userId);
  res.json(cart);
};

// GET /api/cart/promo/:code
export const checkPromoCode = async (req: Request, res: Response): Promise<void> => {
  const rawCode = typeof req.params.code === "string" ? req.params.code : "";
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    res.status(400).json({ error: "Code promo requis" });
    return;
  }

  const promo = await prisma.boutique__code_promos.findUnique({ where: { code } });
  if (!promo || !promo.actif || isPromoExpired(promo.date_expiration)) {
    res.status(404).json({ error: "Code promo invalide ou expiré" });
    return;
  }

  res.json({
    code: promo.code,
    pourcentage: promo.pourcentage,
    date_expiration: formatIsoDate(promo.date_expiration),
  });
};

// POST /api/cart/checkout
export const checkoutCart = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.id;
  const body = (req.body ?? {}) as { code_promo?: unknown };
  const promoCode = typeof body.code_promo === "string" ? body.code_promo.trim().toUpperCase() : "";

  try {
    const result = await prisma.$transaction(async (tx) => {
      const cartItems = await tx.boutique__panier.findMany({
        where: { user_id: userId },
        include: { boutique__produits: true },
        orderBy: { produit_id: "asc" },
      });

      if (cartItems.length === 0) {
        throw new HttpError(400, "Votre panier est vide");
      }

      const priceChanges: Array<{
        produitId: number;
        ancienPrix: number;
        nouveauPrix: number;
        ancienStock: number;
        nouveauStock: number;
      }> = [];

      let promo: { id: number; code: string; pourcentage: number } | null = null;
      if (promoCode) {
        const foundPromo = await tx.boutique__code_promos.findUnique({
          where: { code: promoCode },
        });
        if (!foundPromo || !foundPromo.actif || isPromoExpired(foundPromo.date_expiration)) {
          throw new HttpError(400, "Code promo invalide ou expiré");
        }
        promo = {
          id: foundPromo.id,
          code: foundPromo.code,
          pourcentage: foundPromo.pourcentage,
        };
      }

      for (const item of cartItems) {
        const previousProduct = item.boutique__produits;
        const newStock = previousProduct.stock - item.quantite;
        const newPrice = calculateStockPriceVariation(
          previousProduct.prix,
          previousProduct.stock,
          newStock,
          previousProduct.prix_initial,
        );
        const updated = await tx.boutique__produits.updateMany({
          where: { id: item.produit_id, stock: { gte: item.quantite } },
          data: {
            stock: { decrement: item.quantite },
            prix: newPrice,
            stock_veille: newStock,
          },
        });

        if (updated.count === 0) {
          const fresh = await tx.boutique__produits.findUnique({
            where: { id: item.produit_id },
            select: { stock: true },
          });
          throw new HttpError(
            409,
            `Stock insuffisant pour « ${item.boutique__produits.nom} » (disponible : ${fresh?.stock ?? 0}, demandé : ${item.quantite})`,
          );
        }

        priceChanges.push({
          produitId: item.produit_id,
          ancienPrix: previousProduct.prix,
          nouveauPrix: newPrice,
          ancienStock: previousProduct.stock,
          nouveauStock: newStock,
        });
      }

      const subtotal = cartItems.reduce(
        (sum, item) => sum + item.boutique__produits.prix * item.quantite,
        0,
      );
      const discount = promo ? Math.round((subtotal * promo.pourcentage) / 100) : 0;
      const total = Math.max(0, subtotal - discount);
      const totalItems = cartItems.reduce((sum, item) => sum + item.quantite, 0);

      const commande = await tx.boutique__commandes.create({
        data: {
          user_id: userId,
          code_promo_id: promo?.id ?? null,
          statut: "en_attente",
          total,
          boutique__lignes_commande: {
            create: cartItems.map((item) => ({
              produit_id: item.produit_id,
              quantite: item.quantite,
              prix_unitaire: item.boutique__produits.prix,
            })),
          },
        },
        include: {
          boutique__code_promos: {
            select: { code: true, pourcentage: true },
          },
          boutique__lignes_commande: {
            include: {
              boutique__produits: {
                select: { nom: true },
              },
            },
          },
        },
      });

      await tx.boutique__panier.deleteMany({
        where: { user_id: userId },
      });

      return { commande, totalItems, priceChanges };
    });

    for (const change of result.priceChanges) {
      await logPriceChange({ ...change, userId, logUnchanged: true });
    }

    await logOrderStatus({
      commandeId: result.commande.id,
      ancienStatut: null,
      nouveauStatut: result.commande.statut,
      userId,
    });
    await logJournal(
      `Une commande de ${result.totalItems} article(s) a été passée au comptoir.`,
      userId,
    );

    res.status(201).json({
      message: "Commande validée",
      commande: result.commande,
      cart: { items: [], total: 0, totalItems: 0 },
    });
  } catch (error) {
    if (error instanceof HttpError) {
      res.status(error.status).json({ error: error.message, ...(error.details ?? {}) });
      return;
    }
    throw error;
  }
};
