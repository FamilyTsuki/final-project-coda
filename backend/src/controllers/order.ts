import type { Request, Response } from "express";
import type { Stripe } from "stripe";
import { Prisma } from "../../../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { hasPermission } from "../config/permissions.js";
import {
  logJournal,
  logOrderStatus,
  logPriceChange,
  logSecurity,
  SECURITY_INCIDENTS,
} from "../lib/logger.js";
import { sendOrderConfirmationEmail } from "../emails/index.js";
import { isPromoExpired } from "../lib/promo.js";
import { stripe } from "../lib/stripe.js";
import { calculateStockPriceVariation } from "./pricevariation.js";
import { INVENTORY_MOTIFS } from "../services/inventory.js";

const COURIER_FEE = 5;
const VALID_SLOTS = new Set(["matin", "soir"]);
const VALID_PAYMENT_METHODS = new Set(["carte", "troc"]);
const MAX_INVOICE_RETRY = 3;
export const CANCELLED_JOURNAL_MESSAGE = "Une commande a été annulée au comptoir.";
const PAYMENT_FAILED_STATUS = "paiement_echoue";

type DeliverySlot = "matin" | "soir";
type PaymentMethod = "carte" | "troc";

interface DeliveryInfo {
  destinataire: string;
  secteur: string;
  adresse: string;
  creneau: DeliverySlot;
  instructions: string;
}

class OrderHttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const orderInclude = {
  boutique__code_promos: { select: { code: true, pourcentage: true } },
  comptes__users: { select: { pseudo: true, email: true } },
  boutique__lignes_commande: {
    include: { boutique__produits: { select: { nom: true } } },
    orderBy: { produit_id: "asc" as const },
  },
} as const;

export type LoadedOrder = NonNullable<
  Awaited<
    ReturnType<
      typeof prisma.boutique__commandes.findUnique<{
        where: { id: number };
        include: typeof orderInclude;
      }>
    >
  >
>;

function parseOrderId(raw: unknown): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function parsePaymentMethod(raw: unknown): PaymentMethod | null {
  if (raw === undefined || raw === null) return "carte";
  return typeof raw === "string" && VALID_PAYMENT_METHODS.has(raw) ? (raw as PaymentMethod) : null;
}

type TradeLine = { produit_id: number; quantite: number };

const MAX_TRADE_LINES = 50;

function parseTradeLines(raw: unknown): TradeLine[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_TRADE_LINES) {
    return null;
  }
  const quantityByProduct = new Map<number, number>();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") {
      return null;
    }
    const { produit_id: productId, quantite: quantity } = entry as { produit_id?: unknown; quantite?: unknown };
    if (!Number.isInteger(productId) || (productId as number) <= 0) {
      return null;
    }
    if (!Number.isInteger(quantity) || (quantity as number) < 0) {
      return null;
    }
    if (quantity === 0) {
      continue;
    }
    const previous = quantityByProduct.get(productId as number) ?? 0;
    quantityByProduct.set(productId as number, previous + (quantity as number));
  }
  if (quantityByProduct.size === 0) {
    return null;
  }
  return [...quantityByProduct].map(([productId, quantity]) => ({ produit_id: productId, quantite: quantity }));
}

function parseDelivery(raw: unknown): DeliveryInfo | null {
  if (!raw || typeof raw !== "object") return null;
  const input = raw as Record<string, unknown>;
  const destinataire = typeof input.destinataire === "string" ? input.destinataire.trim() : "";
  const secteur = typeof input.secteur === "string" ? input.secteur.trim() : "";
  const adresse = typeof input.adresse === "string" ? input.adresse.trim() : "";
  const creneau = typeof input.creneau === "string" ? input.creneau : "";
  const instructions = typeof input.instructions === "string" ? input.instructions.trim() : "";

  if (
    destinataire.length < 2 ||
    destinataire.length > 100 ||
    !secteur ||
    secteur.length > 100 ||
    adresse.length < 4 ||
    adresse.length > 255 ||
    !VALID_SLOTS.has(creneau) ||
    instructions.length > 255
  ) {
    return null;
  }

  return {
    destinataire,
    secteur,
    adresse,
    creneau: creneau as DeliverySlot,
    instructions,
  };
}

function extractDelivery(commande: LoadedOrder): DeliveryInfo | null {
  if (
    !commande.livraison_destinataire ||
    !commande.livraison_secteur ||
    !commande.livraison_adresse ||
    !commande.livraison_creneau ||
    !VALID_SLOTS.has(commande.livraison_creneau)
  ) {
    return null;
  }

  return {
    destinataire: commande.livraison_destinataire,
    secteur: commande.livraison_secteur,
    adresse: commande.livraison_adresse,
    creneau: commande.livraison_creneau as DeliverySlot,
    instructions: commande.livraison_instructions ?? "",
  };
}

export function formatOrder(commande: LoadedOrder) {
  const lignes = commande.boutique__lignes_commande.map((ligne) => ({
    produit_id: ligne.produit_id,
    nom: ligne.boutique__produits.nom,
    quantite: ligne.quantite,
    prix_unitaire: ligne.prix_unitaire,
  }));

  const sousTotal = lignes.reduce((sum, ligne) => sum + ligne.prix_unitaire * ligne.quantite, 0);
  const codePromo = commande.boutique__code_promos?.code ?? null;
  const pourcentageRemise = commande.boutique__code_promos?.pourcentage ?? null;
  const fraisLivraison = sousTotal > 0 ? COURIER_FEE : 0;
  const remise = pourcentageRemise
    ? Math.floor((sousTotal * pourcentageRemise) / 100)
    : Math.max(0, sousTotal + fraisLivraison - commande.total);
  const paiement =
    commande.paiement && VALID_PAYMENT_METHODS.has(commande.paiement)
      ? (commande.paiement as PaymentMethod)
      : null;

  return {
    id: commande.id,
    id_facture: commande.id_facture,
    statut: commande.statut,
    total: commande.total,
    date_commande: commande.date_commande.toISOString(),
    lignes,
    sous_total: sousTotal,
    remise,
    frais_livraison: fraisLivraison,
    code_promo: codePromo,
    pourcentage_remise: pourcentageRemise,
    paiement,
    livraison: extractDelivery(commande),
    client: {
      pseudo: commande.comptes__users.pseudo,
      email: commande.comptes__users.email,
    },
  };
}

// POST /api/orders
export const createOrder = async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.id;
  const body = (req.body ?? {}) as { livraison?: unknown; code_promo?: unknown };
  const livraison = parseDelivery(body.livraison);

  if (!livraison) {
    res.status(400).json({ error: "Informations de livraison invalides ou incomplètes." });
    return;
  }

  const promoCode = typeof body.code_promo === "string" ? body.code_promo.trim().toUpperCase() : "";

  try {
    const commande = await prisma.$transaction(async (tx) => {
      const cartItems = await tx.boutique__panier.findMany({
        where: { user_id: userId },
        include: { boutique__produits: true },
        orderBy: { produit_id: "asc" },
      });

      if (cartItems.length === 0) {
        throw new OrderHttpError(400, "Votre panier est vide.");
      }

      for (const item of cartItems) {
        if (item.quantite > item.boutique__produits.stock) {
          throw new OrderHttpError(
            409,
            `Stock insuffisant pour « ${item.boutique__produits.nom} » (disponible : ${item.boutique__produits.stock}, demandé : ${item.quantite}).`,
          );
        }
      }

      let promo: { id: number; pourcentage: number } | null = null;
      if (promoCode) {
        const foundPromo = await tx.boutique__code_promos.findUnique({
          where: { code: promoCode },
        });
        if (!foundPromo || !foundPromo.actif || isPromoExpired(foundPromo.date_expiration)) {
          throw new OrderHttpError(400, "Code promo invalide ou expiré");
        }
        promo = { id: foundPromo.id, pourcentage: foundPromo.pourcentage };
      }

      const sousTotal = cartItems.reduce(
        (sum, item) => sum + item.boutique__produits.prix * item.quantite,
        0,
      );
      const remise = promo ? Math.floor((sousTotal * promo.pourcentage) / 100) : 0;
      const frais = sousTotal > 0 ? COURIER_FEE : 0;
      const total = Math.max(0, sousTotal - remise) + frais;

      return tx.boutique__commandes.create({
        data: {
          user_id: userId,
          code_promo_id: promo?.id ?? null,
          statut: "en_attente",
          total,
          livraison_destinataire: livraison.destinataire,
          livraison_secteur: livraison.secteur,
          livraison_adresse: livraison.adresse,
          livraison_creneau: livraison.creneau,
          livraison_instructions: livraison.instructions || null,
          boutique__lignes_commande: {
            create: cartItems.map((item) => ({
              produit_id: item.produit_id,
              quantite: item.quantite,
              prix_unitaire: item.boutique__produits.prix,
            })),
          },
        },
        include: orderInclude,
      });
    });

    await logOrderStatus({
      commandeId: commande.id,
      ancienStatut: null,
      nouveauStatut: commande.statut,
      userId,
    });

    res.status(201).json(formatOrder(commande));
  } catch (error) {
    if (error instanceof OrderHttpError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    throw error;
  }
};

async function loadAuthorizedOrder(
  req: Request,
  res: Response,
  allowAdmin: boolean,
): Promise<LoadedOrder | null> {
  const orderId = parseOrderId(req.params.orderId);
  if (!orderId) {
    res.status(400).json({ error: "Identifiant de commande invalide." });
    return null;
  }

  const commande = await prisma.boutique__commandes.findUnique({
    where: { id: orderId },
    include: orderInclude,
  });
  if (!commande) {
    res.status(404).json({ error: "Commande introuvable." });
    return null;
  }

  const isOwner = commande.user_id === req.user!.id;
  const canReadAll = allowAdmin && hasPermission(req.user!.role, "orders:readAll");
  if (!isOwner && !canReadAll) {
    void logSecurity(
      req,
      SECURITY_INCIDENTS.ACCES_REFUSE,
      `accès non autorisé à la commande #${orderId}`,
    );
    res.status(403).json({ error: "Accès refusé à cette commande." });
    return null;
  }

  return commande;
}

// GET /api/orders/:orderId
export const getOrder = async (req: Request, res: Response): Promise<void> => {
  const commande = await loadAuthorizedOrder(req, res, true);
  if (!commande) return;
  res.json(formatOrder(commande));
};

function tradeDetailsPrefix(orderId: number): string {
  return `Troqué contre la commande n°${orderId} :`;
}

const TRADE_UNIT_PRICE_PATTERN = /\((\d+) jetons l'unité\)/;

export async function formatInvoice(commande: LoadedOrder) {
  const order = formatOrder(commande);
  if (order.paiement !== "troc") {
    return { ...order, troc: [] };
  }

  const movements = await prisma.comptes__historique_inventaire.findMany({
    where: {
      user_id: commande.user_id,
      motif: INVENTORY_MOTIFS.TROC,
      details: { startsWith: tradeDetailsPrefix(commande.id) },
    },
    include: { boutique__produits: { select: { nom: true } } },
    orderBy: { id: "asc" },
  });

  const troc = movements.map((movement) => {
    const priceMatch = TRADE_UNIT_PRICE_PATTERN.exec(movement.details ?? "");
    let unitPrice = 0;
    if (priceMatch) {
      unitPrice = Number(priceMatch[1]);
    }
    return {
      produit_id: movement.produit_id,
      nom: movement.boutique__produits?.nom ?? "Objet retiré du catalogue",
      quantite: -movement.delta,
      prix_unitaire: unitPrice,
    };
  });

  return { ...order, troc };
}

// GET /api/orders/:orderId/invoice
export const getOrderInvoice = async (req: Request, res: Response): Promise<void> => {
  const commande = await loadAuthorizedOrder(req, res, true);
  if (!commande) return;
  res.json(await formatInvoice(commande));
};

// GET /api/orders/:orderId/history
export const getOrderHistory = async (req: Request, res: Response): Promise<void> => {
  const commande = await loadAuthorizedOrder(req, res, true);
  if (!commande) return;

  const history = await prisma.boutique__historique_commandes.findMany({
    where: { commande_id: commande.id },
    include: {
      comptes__users: { select: { id: true, pseudo: true, role: true } },
    },
    orderBy: { date_changement: "asc" },
  });
  res.json(history);
};

interface OrderPriceChange {
  produitId: number;
  ancienPrix: number;
  nouveauPrix: number;
  ancienStock: number;
  nouveauStock: number;
}

async function giveTradedItems(
  tx: Prisma.TransactionClient,
  commande: LoadedOrder,
  tradeLines: TradeLine[],
): Promise<void> {
  const products = await tx.boutique__produits.findMany({
    where: { id: { in: tradeLines.map((line) => line.produit_id) } },
    select: { id: true, nom: true, prix: true },
  });
  const productById = new Map(products.map((product) => [product.id, product]));

  let tradedValue = 0;
  for (const line of tradeLines) {
    const product = productById.get(line.produit_id);
    if (!product) {
      throw new OrderHttpError(409, "Un objet proposé au troc n'existe plus.");
    }
    tradedValue += product.prix * line.quantite;
  }

  if (tradedValue < commande.total) {
    throw new OrderHttpError(
      400,
      `Valeur du troc insuffisante : ${tradedValue} jetons proposés pour ${commande.total} jetons à régler.`,
    );
  }

  for (const line of tradeLines) {
    const product = productById.get(line.produit_id)!;
    const removed = await tx.comptes__inventaire.updateMany({
      where: { user_id: commande.user_id, produit_id: line.produit_id, quantite: { gte: line.quantite } },
      data: { quantite: { decrement: line.quantite } },
    });
    if (removed.count === 0) {
      throw new OrderHttpError(409, `Vous ne possédez pas assez de « ${product.nom} » pour ce troc.`);
    }
    const remaining = await tx.comptes__inventaire.findUniqueOrThrow({
      where: { user_id_produit_id: { user_id: commande.user_id, produit_id: line.produit_id } },
      select: { quantite: true },
    });
    await tx.boutique__produits.update({
      where: { id: line.produit_id },
      data: { stock: { increment: line.quantite } },
    });
    await tx.comptes__historique_inventaire.create({
      data: {
        user_id: commande.user_id,
        produit_id: line.produit_id,
        delta: -line.quantite,
        quantite_apres: remaining.quantite,
        motif: INVENTORY_MOTIFS.TROC,
        details: `${tradeDetailsPrefix(commande.id)} ${line.quantite}× ${product.nom} (${product.prix} jetons l'unité)`,
      },
    });
  }
}

async function storePurchasedItems(tx: Prisma.TransactionClient, commande: LoadedOrder): Promise<void> {
  for (const ligne of commande.boutique__lignes_commande) {
    const stored = await tx.comptes__inventaire.upsert({
      where: { user_id_produit_id: { user_id: commande.user_id, produit_id: ligne.produit_id } },
      update: { quantite: { increment: ligne.quantite } },
      create: { user_id: commande.user_id, produit_id: ligne.produit_id, quantite: ligne.quantite },
    });
    await tx.comptes__historique_inventaire.create({
      data: {
        user_id: commande.user_id,
        produit_id: ligne.produit_id,
        delta: ligne.quantite,
        quantite_apres: stored.quantite,
        motif: INVENTORY_MOTIFS.ACHAT,
        details: `Commande n°${commande.id} : ${ligne.quantite}× ${ligne.boutique__produits.nom}`,
      },
    });
  }
}

async function finalizeOrderPayment(
  commande: LoadedOrder,
  userId: number,
  methode: PaymentMethod,
  tradeLines: TradeLine[] = [],
): Promise<{ paidOrder: LoadedOrder; priceChanges: OrderPriceChange[] }> {
  for (let attempt = 1; attempt <= MAX_INVOICE_RETRY; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const { _max } = await tx.boutique__commandes.aggregate({
          _max: { id_facture: true },
        });
        const nextInvoiceId = (_max.id_facture ?? 0) + 1;

        const locked = await tx.boutique__commandes.updateMany({
          where: { id: commande.id, statut: "en_attente" },
          data: {
            statut: "payee",
            id_facture: nextInvoiceId,
            paiement: methode,
          },
        });
        if (locked.count === 0) {
          throw new OrderHttpError(409, "Cette commande n'est plus en attente de paiement.");
        }

        if (methode === "troc") {
          await giveTradedItems(tx, commande, tradeLines);
        }

        const priceChanges: OrderPriceChange[] = [];

        for (const ligne of commande.boutique__lignes_commande) {
          const decremented = await tx.boutique__produits.updateMany({
            where: { id: ligne.produit_id, stock: { gte: ligne.quantite } },
            data: { stock: { decrement: ligne.quantite } },
          });
          if (decremented.count === 0) {
            const fresh = await tx.boutique__produits.findUnique({
              where: { id: ligne.produit_id },
              select: { stock: true },
            });
            throw new OrderHttpError(
              409,
              `Stock insuffisant pour « ${ligne.boutique__produits.nom} » (disponible : ${fresh?.stock ?? 0}, demandé : ${ligne.quantite}).`,
            );
          }

          // Recalcul du prix en fonction de la baisse de stock liée à l'achat
          const current = await tx.boutique__produits.findUnique({
            where: { id: ligne.produit_id },
            select: { prix: true, prix_initial: true, stock: true },
          });

          if (current) {
            const stockBefore = current.stock + ligne.quantite;
            const stockAfter = current.stock;
            const newPrice = calculateStockPriceVariation(
              current.prix,
              stockBefore,
              stockAfter,
              current.prix_initial,
            );

            await tx.boutique__produits.update({
              where: { id: ligne.produit_id },
              data: {
                prix: newPrice,
                stock_veille: stockAfter,
              },
            });

            priceChanges.push({
              produitId: ligne.produit_id,
              ancienPrix: current.prix,
              nouveauPrix: newPrice,
              ancienStock: stockBefore,
              nouveauStock: stockAfter,
            });
          }
        }

        await storePurchasedItems(tx, commande);

        // B7 : ne retirer du panier que les produits de la commande, pas ceux ajoutés entre-temps.
        await tx.boutique__panier.deleteMany({
          where: {
            user_id: userId,
            produit_id: { in: commande.boutique__lignes_commande.map((ligne) => ligne.produit_id) },
          },
        });

        const paidOrder = await tx.boutique__commandes.findUniqueOrThrow({
          where: { id: commande.id },
          include: orderInclude,
        });

        return { paidOrder, priceChanges };
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002" &&
        attempt < MAX_INVOICE_RETRY
      ) {
        continue;
      }
      throw error;
    }
  }

  throw new Error("Impossible d'attribuer un numéro de facture unique.");
}

async function verifyStripePaymentForOrder(commande: LoadedOrder): Promise<Stripe.PaymentIntent> {
  if (!commande.stripePaymentIntentId) {
    throw new OrderHttpError(400, "Aucun paiement Stripe associé à cette commande.");
  }

  const paymentIntent = await stripe.paymentIntents.retrieve(commande.stripePaymentIntentId);

  if (paymentIntent.status !== "succeeded") {
    throw new OrderHttpError(402, "Le paiement par carte n'a pas encore été validé par Stripe.");
  }

  if (paymentIntent.amount !== commande.total * 100 || paymentIntent.currency !== "eur") {
    throw new OrderHttpError(400, "Le montant du paiement Stripe ne correspond pas à la commande.");
  }

  if (paymentIntent.metadata.orderId !== String(commande.id)) {
    throw new OrderHttpError(400, "Ce paiement Stripe ne correspond pas à cette commande.");
  }

  return paymentIntent;
}

export async function refundStripePaymentIfNeeded(paymentIntentId: string | null): Promise<boolean> {
  if (!paymentIntentId) return false;

  try {
    await stripe.refunds.create({ payment_intent: paymentIntentId });
    return true;
  } catch (error) {
    console.error(`[stripe] Échec du remboursement automatique pour ${paymentIntentId} :`, error);
    return false;
  }
}

/**
 * Seul point d'annulation en base (bouton, webhook, remboursement).
 * Idempotent : ne touche que les commandes encore en attente.
 * Ne parle ni à Stripe ni à la réponse HTTP.
 * Renvoie true si CET appel a annulé la commande.
 */
async function markOrderCancelled(commandeId: number, userId: number | null): Promise<boolean> {
  const result = await prisma.boutique__commandes.updateMany({
    where: { id: commandeId, statut: "en_attente" },
    data: { statut: "annulee" },
  });
  if (result.count === 0) return false;

  await logOrderStatus({
    commandeId,
    ancienStatut: "en_attente",
    nouveauStatut: "annulee",
    userId,
  });
  await logJournal(CANCELLED_JOURNAL_MESSAGE, userId);
  return true;
}

async function completeOrderPayment(
  commande: LoadedOrder,
  userId: number,
  methode: PaymentMethod,
  tradeLines: TradeLine[] = [],
): Promise<LoadedOrder> {
  let paidOrder: LoadedOrder;
  let priceChanges: OrderPriceChange[] = [];

  try {
    const finalized = await finalizeOrderPayment(commande, userId, methode, tradeLines);
    paidOrder = finalized.paidOrder;
    priceChanges = finalized.priceChanges;
  } catch (error) {
    if (error instanceof OrderHttpError && error.status === 409) {
      const fresh = await prisma.boutique__commandes.findUnique({
        where: { id: commande.id },
        include: orderInclude,
      });

      if (methode === "carte" && fresh?.statut === "payee" && fresh.paiement === "carte") {
        return fresh;
      }

      if (methode === "carte" && fresh?.statut === "en_attente" && commande.stripePaymentIntentId) {
        const refunded = await refundStripePaymentIfNeeded(commande.stripePaymentIntentId);
        // B1 / R4 : argent rendu => la commande ne doit plus pouvoir être validée.
        // Si le remboursement échoue, elle reste en attente (erreur journalisée) pour traitement manuel.
        if (refunded) await markOrderCancelled(commande.id, null);
        throw new OrderHttpError(
          409,
          refunded
            ? `${error.message} Votre paiement par carte a été automatiquement remboursé.`
            : `${error.message} Contactez le support pour le remboursement de votre paiement.`,
        );
      }
    }
    throw error;
  }

  const totalArticles = paidOrder.boutique__lignes_commande.reduce(
    (sum, ligne) => sum + ligne.quantite,
    0,
  );

  for (const change of priceChanges) {
    await logPriceChange({ ...change, userId, logUnchanged: true });
  }

  await logOrderStatus({
    commandeId: paidOrder.id,
    ancienStatut: "en_attente",
    nouveauStatut: paidOrder.statut,
    userId,
  });
  await logJournal(
    `Une commande de ${totalArticles} article(s) a été réglée au comptoir.`,
    userId,
  );

  const formattedPaidOrder = formatOrder(paidOrder);

  void sendOrderConfirmationEmail(formattedPaidOrder).then((mail) => {
    if (!mail.ok) {
      console.error("[payOrder] email de confirmation non envoyé :", mail.error);
    }
  });

  return paidOrder;
}

// POST /api/orders/:orderId/payment-intent
export const createPaymentIntent = async (req: Request, res: Response): Promise<void> => {
  const commande = await loadAuthorizedOrder(req, res, false);
  if (!commande) return;

  if (commande.statut !== "en_attente") {
    res.status(409).json({ error: "Cette commande n'est plus en attente de paiement." });
    return;
  }

  const amount = commande.total * 100;
  if (amount < 50) {
    res
      .status(400)
      .json({ error: "Le montant de la commande est trop faible pour un paiement par carte." });
    return;
  }

  if (commande.stripePaymentIntentId) {
    const existing = await stripe.paymentIntents.retrieve(commande.stripePaymentIntentId);
    if (existing.status === "succeeded") {
      res.status(409).json({ error: "Le paiement par carte de cette commande a déjà été validé." });
      return;
    }
    if (existing.status !== "canceled" && existing.amount === amount && existing.client_secret) {
      res.status(200).json({ clientSecret: existing.client_secret });
      return;
    }
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency: "eur",
    automatic_payment_methods: { enabled: true },
    metadata: {
      orderId: String(commande.id),
      userId: String(req.user!.id),
    },
  });

  await prisma.boutique__commandes.update({
    where: { id: commande.id },
    data: { stripePaymentIntentId: paymentIntent.id },
  });

  res.status(200).json({ clientSecret: paymentIntent.client_secret });
};

// POST /api/orders/:orderId/pay
export const payOrder = async (req: Request, res: Response): Promise<void> => {
  const commande = await loadAuthorizedOrder(req, res, false);
  if (!commande) return;

  const body = (req.body ?? {}) as { methode?: unknown; troc?: unknown };
  const methode = parsePaymentMethod(body.methode);
  if (!methode) {
    res.status(400).json({ error: "Moyen de paiement invalide." });
    return;
  }

  let tradeLines: TradeLine[] = [];
  if (methode === "troc") {
    const parsedTradeLines = parseTradeLines(body.troc);
    if (!parsedTradeLines) {
      res.status(400).json({ error: "Choisissez au moins un objet de votre inventaire à troquer." });
      return;
    }
    tradeLines = parsedTradeLines;
  }

  if (commande.statut !== "en_attente") {
    if (methode === "carte" && commande.statut === "payee" && commande.paiement === "carte") {
      res.status(200).json(formatOrder(commande));
      return;
    }

    // B2 / R5 : paiement réussi sur une commande annulée => rembourser, jamais valider.
    if (methode === "carte" && commande.statut === "annulee" && commande.stripePaymentIntentId) {
      let message = "Cette commande a été annulée : aucun débit n'a été conservé.";
      try {
        const paymentIntent = await stripe.paymentIntents.retrieve(commande.stripePaymentIntentId);
        if (paymentIntent.status === "succeeded") {
          const refunded = await refundStripePaymentIfNeeded(commande.stripePaymentIntentId);
          message = refunded
            ? "Cette commande a été annulée : votre paiement par carte a été automatiquement remboursé."
            : "Cette commande a été annulée : votre paiement par carte est remboursé (ou en cours de remboursement). Contactez le support s'il n'apparaît pas sous quelques jours.";
        }
      } catch (error) {
        console.error(
          `[payOrder] Lecture du PaymentIntent impossible pour la commande annulée #${commande.id} :`,
          error,
        );
        message =
          "Cette commande a été annulée : si votre carte a été débitée, elle sera remboursée. Contactez le support en cas de doute.";
      }

      res.status(409).json({ error: message });
      return;
    }

    res.status(409).json({ error: "Cette commande n'est plus en attente de paiement." });
    return;
  }

  const userId = req.user!.id;

  try {
    if (methode === "carte") {
      await verifyStripePaymentForOrder(commande);
    }

    const paidOrder = await completeOrderPayment(commande, userId, methode, tradeLines);
    res.status(200).json(formatOrder(paidOrder));
  } catch (error) {
    if (error instanceof OrderHttpError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    throw error;
  }
};

// POST /api/orders/:orderId/cancel
export const cancelOrder = async (req: Request, res: Response): Promise<void> => {
  // A. Charger la commande et vérifier qu'elle appartient au citoyen (400 / 403 / 404).
  const commande = await loadAuthorizedOrder(req, res, false);
  if (!commande) return;

  // B. Déjà annulée : idempotent.
  if (commande.statut === "annulee") {
    res.status(200).json(formatOrder(commande));
    return;
  }

  // C. Seule une commande en attente peut être annulée.
  if (commande.statut !== "en_attente") {
    res.status(409).json({ error: "Seule une commande en attente de paiement peut être annulée." });
    return;
  }

  // D. Stripe d'abord, la base ensuite.
  if (commande.stripePaymentIntentId) {
    let paymentIntent: Stripe.PaymentIntent;
    try {
      paymentIntent = await stripe.paymentIntents.retrieve(commande.stripePaymentIntentId);
    } catch (error) {
      console.error(`[cancelOrder] Lecture du PaymentIntent impossible (commande #${commande.id}) :`, error);
      res.status(502).json({ error: "Le service de paiement n'a pas répondu. Réessayez." });
      return;
    }

    if (paymentIntent.status === "succeeded" || paymentIntent.status === "processing") {
      res.status(409).json({ error: "Annulation impossible : le paiement est en cours ou validé." });
      return;
    }

    if (paymentIntent.status !== "canceled") {
      try {
        await stripe.paymentIntents.cancel(paymentIntent.id);
      } catch (error) {
        console.error(`[cancelOrder] Annulation Stripe impossible (commande #${commande.id}) :`, error);
        res.status(502).json({ error: "Le service de paiement n'a pas pu annuler. Réessayez." });
        return; // surtout ne pas modifier la base
      }
    }
  }

  // E. Annulation en base (idempotente). Si false, la commande a changé entre-temps :
  //    la relecture ci-dessous renverra son vrai statut.
  await markOrderCancelled(commande.id, req.user!.id);

  // F. Relecture et réponse au format habituel.
  const fresh = await prisma.boutique__commandes.findUniqueOrThrow({
    where: { id: commande.id },
    include: orderInclude,
  });
  res.status(200).json(formatOrder(fresh));
};

/** Webhook : paiement réussi. Ne répond jamais lui-même (seul le webhook répond). */
async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent): Promise<void> {
  let commande = await prisma.boutique__commandes.findUnique({
    where: { stripePaymentIntentId: paymentIntent.id },
    include: orderInclude,
  });

  if (!commande) {
    const metadataOrderId = parseOrderId(paymentIntent.metadata.orderId);
    if (metadataOrderId) {
      const candidate = await prisma.boutique__commandes.findUnique({
        where: { id: metadataOrderId },
        include: orderInclude,
      });
      if (
        candidate &&
        (candidate.stripePaymentIntentId === paymentIntent.id ||
          candidate.stripePaymentIntentId === null)
      ) {
        commande = candidate;
      }
    }
  }

  if (!commande) {
    console.warn(`[stripe webhook] Commande introuvable pour PaymentIntent ${paymentIntent.id}.`);
    return;
  }

  // B2 / R5 : argent débité sur une commande annulée => rembourser et s'arrêter là.
  // Stripe refuse un second remboursement : un webhook rejoué est sans effet.
  if (commande.statut === "annulee") {
    const refunded = await refundStripePaymentIfNeeded(paymentIntent.id);
    if (refunded) {
      console.warn(
        `[stripe webhook] Paiement ${paymentIntent.id} reçu sur la commande annulée #${commande.id} : remboursé.`,
      );
    }
    return;
  }

  if (paymentIntent.amount !== commande.total * 100 || paymentIntent.currency !== "eur") {
    console.error(
      `[stripe webhook] Incohérence montant/devise pour commande #${commande.id} (${paymentIntent.amount} ${paymentIntent.currency} vs ${commande.total * 100} eur).`,
    );
    return;
  }

  if (commande.statut === "en_attente") {
    if (!commande.stripePaymentIntentId) {
      await prisma.boutique__commandes.update({
        where: { id: commande.id },
        data: { stripePaymentIntentId: paymentIntent.id },
      });
      commande = { ...commande, stripePaymentIntentId: paymentIntent.id };
    }

    try {
      await completeOrderPayment(commande, commande.user_id, "carte");
    } catch (error) {
      if (error instanceof OrderHttpError) {
        console.error(
          `[stripe webhook] Finalisation impossible pour commande #${commande.id} :`,
          error.message,
        );
        return;
      }
      throw error;
    }
  }
}

/** Webhook : carte refusée (R1). La commande reste en attente ; trace privée uniquement. */
async function handlePaymentIntentFailed(
  paymentIntent: Stripe.PaymentIntent,
  eventCreatedAt: Date,
): Promise<void> {
  const commande = await prisma.boutique__commandes.findUnique({
    where: { stripePaymentIntentId: paymentIntent.id },
    select: { id: true, statut: true },
  });

  if (!commande) {
    console.warn(`[stripe webhook] Commande introuvable pour PaymentIntent ${paymentIntent.id} (échec).`);
    return;
  }
  if (commande.statut !== "en_attente") return;

  // Idempotence : un événement rejoué a déjà produit une trace datée après sa création.
  const alreadyTraced = await prisma.boutique__historique_commandes.findFirst({
    where: {
      commande_id: commande.id,
      nouveau_statut: PAYMENT_FAILED_STATUS,
      date_changement: { gte: eventCreatedAt },
    },
    select: { id: true },
  });
  if (alreadyTraced) return;

  await logOrderStatus({
    commandeId: commande.id,
    ancienStatut: "en_attente",
    nouveauStatut: PAYMENT_FAILED_STATUS,
    userId: null,
  });
}

/** Webhook : PaymentIntent annulé côté Stripe (R3). */
async function handlePaymentIntentCanceled(paymentIntent: Stripe.PaymentIntent): Promise<void> {
  const commande = await prisma.boutique__commandes.findUnique({
    where: { stripePaymentIntentId: paymentIntent.id },
    select: { id: true },
  });

  if (!commande) {
    console.warn(
      `[stripe webhook] Commande introuvable pour PaymentIntent ${paymentIntent.id} (annulation).`,
    );
    return;
  }

  // Déjà annulée (ex. par le bouton) ou payée : markOrderCancelled ne fait rien.
  await markOrderCancelled(commande.id, null);
}

// POST /api/webhooks/stripe
export const handleStripeWebhook = async (req: Request, res: Response): Promise<void> => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[stripe webhook] STRIPE_WEBHOOK_SECRET non configuré.");
    res.status(500).json({ error: "STRIPE_WEBHOOK_SECRET non configuré." });
    return;
  }

  const signature = req.headers["stripe-signature"];
  if (typeof signature !== "string") {
    res.status(400).json({ error: "Signature Stripe manquante." });
    return;
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body as Buffer, signature, webhookSecret);
  } catch (error) {
    console.error("[stripe webhook] Signature invalide :", error);
    res.status(400).json({ error: "Signature Stripe invalide." });
    return;
  }

  const paymentIntent = event.data.object as Stripe.PaymentIntent;
  switch (event.type) {
    case "payment_intent.succeeded":
      await handlePaymentIntentSucceeded(paymentIntent);
      break;
    case "payment_intent.payment_failed":
      await handlePaymentIntentFailed(paymentIntent, new Date(event.created * 1000));
      break;
    case "payment_intent.canceled":
      await handlePaymentIntentCanceled(paymentIntent);
      break;
    default:
      // Événement sans intérêt : accepté sans rien faire.
      break;
  }

  res.status(200).json({ received: true });
};
