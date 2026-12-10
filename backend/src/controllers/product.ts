import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import {
  logAdminAction,
  logJournal,
  logPriceChange,
  ADMIN_ACTIONS,
  LOG_ENTITIES,
} from "../lib/logger.js";
import {
  calculateLikePriceVariation,
  calculateStockPriceVariation,
  canFluctuateOnLike,
} from "./pricevariation.js";
import { removeProductImage } from "./productImage.js";
import { fluctuateOnView } from "../services/priceFluctuation.js";

interface ProductBody {
  nom: string;
  description?: string;
  prix: number;
  stock?: number;
  id_categorie?: number | null;
}

// Helper pour éviter de répéter la vérification d'ID dans chaque fonction
const parseId = (raw: string | string[] | undefined): number | null => {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// GET /api/products
export const getProducts = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const products = await prisma.boutique__produits.findMany({
    include: {
      _count: { select: { boutique__like: true } },
      boutique__like: userId ? { where: { user_id: userId }, select: { user_id: true } } : false,
      boutique__historique_prix: {
        take: 1,
        orderBy: [{ date_changement: "desc" }, { id: "desc" }],
        select: { ancien_prix: true, nouveau_prix: true },
      },
    },
    orderBy: [{ boutique__like: { _count: "desc" } }, { id: "asc" }],
  });

  const formatted = products.map(({ _count, boutique__like, boutique__historique_prix, ...product }) => {
    const latestPriceChange = boutique__historique_prix[0];
    const priceDifference = latestPriceChange
      ? latestPriceChange.nouveau_prix - latestPriceChange.ancien_prix
      : 0;
    let priceTrend = "stable";
    let priceChangePercent = 0;
    if (latestPriceChange && latestPriceChange.ancien_prix > 0) {
      const changeRate = priceDifference / latestPriceChange.ancien_prix;
      priceChangePercent = Math.round(changeRate * 1000) / 10;
      if (changeRate > 0.005) {
        priceTrend = "up";
      }
      if (changeRate < -0.005) {
        priceTrend = "down";
      }
    }

    return {
      ...product,
      likesCount: _count.boutique__like,
      likedByMe: Array.isArray(boutique__like) && boutique__like.length > 0,
      priceTrend,
      priceChangePercent,
    };
  });
  res.json(formatted);
};

// GET /api/products/:productID
export const getProduct = async (req: Request, res: Response): Promise<void> => {
  const id = parseId(req.params.productID);
  if (!id) {
    res.status(400).json({ message: "ID invalide" });
    return;
  }

  const product = await prisma.boutique__produits.findUnique({ where: { id } });
  if (!product) {
    res.status(404).json({ message: "Produit introuvable" });
    return;
  }

  res.json(product);
};

// POST /api/products
export const createProduct = async (req: Request, res: Response): Promise<void> => {
  const { nom, description, prix, stock = 0, id_categorie = null } = req.body as ProductBody;
  if (!nom || prix == null || prix < 0) {
    res.status(400).json({ message: 'Champs "nom" et "prix" requis' });
    return;
  }

  const product = await prisma.boutique__produits.create({
    data: {
      nom,
      description,
      prix,
      prix_initial: prix,
      stock,
      stock_veille: stock,
      id_categorie,
    },
  });

  await logAdminAction(req, {
    action: ADMIN_ACTIONS.CREATION,
    entite: LOG_ENTITIES.PRODUIT,
    entiteId: product.id,
    details: { nom, prix, stock, id_categorie },
  });
  await logJournal(`Nouvel arrivage au comptoir : « ${product.nom} ».`, req.user?.id);

  res.status(201).json(product);
};

// PUT /api/products/:productID
export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  const id = parseId(req.params.productID);
  if (!id) {
    res.status(400).json({ message: "ID invalide" });
    return;
  }

  const result = await prisma.$transaction(async (tx) => {
    const before = await tx.boutique__produits.findUnique({ where: { id } });
    if (!before) return null;

    const body = (req.body ?? {}) as Partial<ProductBody>;
    const priceEditedByAdmin = body.prix !== undefined && body.prix !== before.prix;

    let product = await tx.boutique__produits.update({
      where: { id },
      data: {
        ...body,
        ...(priceEditedByAdmin ? { prix_initial: body.prix } : {}),
      },
    });

    if (product.stock !== before.stock && !priceEditedByAdmin) {
      product = await tx.boutique__produits.update({
        where: { id },
        data: {
          prix: calculateStockPriceVariation(
            product.prix,
            before.stock,
            product.stock,
            product.prix_initial,
          ),
          stock_veille: product.stock,
        },
      });
    } else if (product.stock !== before.stock) {
      product = await tx.boutique__produits.update({
        where: { id },
        data: { stock_veille: product.stock },
      });
    }

    return { before, product };
  });

  if (!result) {
    res.status(404).json({ message: "Produit introuvable" });
    return;
  }

  const { before, product } = result;

  // Liste uniquement les champs réellement modifiés
  const changes: Record<string, { avant: unknown; apres: unknown }> = {};
  for (const key of Object.keys(product) as (keyof typeof product)[]) {
    if (before[key] !== product[key]) changes[key] = { avant: before[key], apres: product[key] };
  }

  if (Object.keys(changes).length > 0) {
    await logAdminAction(req, {
      action: ADMIN_ACTIONS.MODIFICATION,
      entite: LOG_ENTITIES.PRODUIT,
      entiteId: id,
      details: changes,
    });
  }
  await logPriceChange({
    produitId: id,
    ancienPrix: before.prix,
    nouveauPrix: product.prix,
    ancienStock: before.stock,
    nouveauStock: product.stock,
    userId: req.user?.id,
    logUnchanged: before.stock !== product.stock,
  });

  res.json(product);
};

// DELETE /api/products/:productID
export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  const id = parseId(req.params.productID);
  if (!id) {
    res.status(400).json({ message: "ID invalide" });
    return;
  }

  const product = await prisma.boutique__produits.findUnique({ where: { id } });
  if (!product) {
    res.status(404).json({ message: "Produit introuvable" });
    return;
  }

  await prisma.boutique__produits.delete({ where: { id } });
  await removeProductImage(id);

  await logAdminAction(req, {
    action: ADMIN_ACTIONS.SUPPRESSION,
    entite: LOG_ENTITIES.PRODUIT,
    entiteId: id,
    details: { nom: product.nom, prix: product.prix, stock: product.stock },
  });
  await logJournal(`Retrait du comptoir : « ${product.nom} » n'est plus disponible.`, req.user?.id);

  res.status(204).send();
};

// POST /api/products/:productID/like
export const toggleLikeProduct = async (req: Request, res: Response): Promise<void> => {
  const produitId = parseId(req.params.productID);
  if (!produitId) {
    res.status(400).json({ message: 'ID invalide' });
    return;
  }

  const userId = req.user!.id

  //vérification (existe)
  const product = await prisma.boutique__produits.findUnique({ where: { id: produitId } });
  if (!product) {
    res.status(404).json({ message: "Produit introuvable" });
    return;
  }

  //vérification dans la boutique
  const existingLike = await prisma.boutique__like.findUnique({
    where: {
      user_id_produit_id: { user_id: userId, produit_id: produitId },
    },
  });
  let liked: boolean;

  //déjà liké 
  if (existingLike) {
    await prisma.boutique__like.delete({
      where: {
        user_id_produit_id: { user_id: userId, produit_id: produitId },
      },
    });
    liked = false;
    //non liké
  } else {
    await prisma.boutique__like.create({
      data: { user_id: userId, produit_id: produitId },
    });
    liked = true;
  }

  //compter le total
  const likesCount = await prisma.boutique__like.count({
    where: { produit_id: produitId },
  });

  // Variation de prix liée à la popularité (like = +2 %, unlike = -2 %, borné au prix initial)
  let currentPrice = product.prix;
  if (canFluctuateOnLike(userId, produitId)) {
    const nextPrice = calculateLikePriceVariation(product.prix, liked, product.prix_initial);
    if (nextPrice !== product.prix) {
      await prisma.boutique__produits.update({
        where: { id: produitId },
        data: { prix: nextPrice },
      });
      await logPriceChange({
        produitId,
        ancienPrix: product.prix,
        nouveauPrix: nextPrice,
        ancienStock: product.stock,
        nouveauStock: product.stock,
        userId,
      });
      currentPrice = nextPrice;
    }
  }

  if (liked && [5, 10, 20].includes(likesCount)) {
    await logJournal(
      `Pression populaire : « ${product.nom} » atteint ${likesCount} votes au Comptoir !`,
      userId,
    );
  }

  res.status(liked ? 201 : 200).json({
    user_id: userId,
    produit_id: produitId,
    liked,
    likesCount,
    prix: currentPrice,
  });
};

// POST /api/products/:productID/view
export const viewProduct = async (req: Request, res: Response): Promise<void> => {
  const id = parseId(req.params.productID);
  if (!id) {
    res.status(400).json({ message: "ID invalide" });
    return;
  }

  const price = await fluctuateOnView(id);
  if (price === null) {
    res.status(404).json({ message: "Produit introuvable" });
    return;
  }
  res.json({ prix: price });
};

// GET /api/products/:productID/price-history
export const getProductPriceHistory = async (req: Request, res: Response): Promise<void> => {
  const id = parseId(req.params.productID);
  if (!id) {
    res.status(400).json({ message: "ID invalide" });
    return;
  }

  const history = await prisma.boutique__historique_prix.findMany({
    where: { produit_id: id },
    orderBy: { date_changement: "desc" },
    take: 30,
    select: { id: true, produit_id: true, ancien_prix: true, nouveau_prix: true, date_changement: true },
  });
  res.json(history);
};
