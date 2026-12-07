import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { hasPermission } from "../config/permissions.js";
import { logOrderStatus, logSecurity, SECURITY_INCIDENTS } from "../lib/logger.js";
import { isPromoExpired } from "../lib/promo.js";

const COURIER_FEE = 5;
const VALID_SLOTS = new Set(["matin", "soir"]);

type DeliverySlot = "matin" | "soir";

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

// Stockage en mémoire des infos de livraison (le schéma SQL actuel ne possède pas ces colonnes)
const orderDeliveries = new Map<number, DeliveryInfo>();

const orderInclude = {
  boutique__code_promos: { select: { code: true, pourcentage: true } },
  comptes__users: { select: { pseudo: true, email: true } },
  boutique__lignes_commande: {
    include: { boutique__produits: { select: { nom: true } } },
    orderBy: { produit_id: "asc" as const },
  },
} as const;

type LoadedOrder = NonNullable<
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
    !secteur ||
    adresse.length < 4 ||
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

function formatOrder(commande: LoadedOrder) {
  const lignes = commande.boutique__lignes_commande.map((ligne) => ({
    produit_id: ligne.produit_id,
    nom: ligne.boutique__produits.nom,
    quantite: ligne.quantite,
    prix_unitaire: ligne.prix_unitaire,
  }));

  const sousTotal = lignes.reduce((sum, ligne) => sum + ligne.prix_unitaire * ligne.quantite, 0);
  const codePromo = commande.boutique__code_promos?.code ?? null;
  const pourcentageRemise = commande.boutique__code_promos?.pourcentage ?? null;
  const remise = pourcentageRemise ? Math.floor((sousTotal * pourcentageRemise) / 100) : 0;
  const fraisLivraison = sousTotal > 0 ? COURIER_FEE : 0;

  return {
    id: commande.id,
    statut: commande.statut,
    total: commande.total,
    date_commande: commande.date_commande.toISOString(),
    lignes,
    sous_total: sousTotal,
    remise,
    frais_livraison: fraisLivraison,
    code_promo: codePromo,
    pourcentage_remise: pourcentageRemise,
    livraison: orderDeliveries.get(commande.id) ?? null,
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

    orderDeliveries.set(commande.id, livraison);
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

// GET /api/orders/:orderId/invoice
export const getOrderInvoice = async (req: Request, res: Response): Promise<void> => {
  const commande = await loadAuthorizedOrder(req, res, true);
  if (!commande) return;
  res.json(formatOrder(commande));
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
}

// POST /api/orders/:orderId/pay
export const payOrder = async (req: Request, res: Response): Promise<void> => {
  const commande = await loadAuthorizedOrder(req, res, false);
  if (!commande) return;

  if (commande.statut !== "en_attente") {
    res.status(409).json({ error: "Cette commande n'est plus en attente de paiement." });
    return;
  }

  const order = formatOrder(commande);

  // TODO(Stripe): Toutes les informations de la commande sont prêtes dans `order` :
  // - order.total (montant final en centimes/jetons après remise et frais de livraison)
  // - order.sous_total, order.remise, order.frais_livraison
  // - order.code_promo, order.pourcentage_remise
  // - order.lignes, order.client, order.livraison
  // Après confirmation Stripe (PaymentIntent / Checkout Session) :
  // 1. Décrémenter `boutique__produits.stock` pour chaque ligne (avec garde `stock >= quantite`)
  // 2. Vider `boutique__panier` de `req.user!.id`
  // 3. Passer `boutique__commandes.statut` à `"payee"` et renseigner `id_facture`
  // 4. Journaliser via `logOrderStatus` et `logJournal`
  res.status(501).json({
    error: "Le module de paiement Stripe n'est pas encore connecté.",
    order,
  });
};
