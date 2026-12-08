import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const HISTORY_DEFAULT_LIMIT = 50;
const HISTORY_MAX_LIMIT = 100;

// ============================================================================
// INVENTAIRE COURANT
// ============================================================================

// GET /api/inventory
export const getInventory = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;

    const rows = await prisma.comptes__inventaire.findMany({
        where: { user_id: userId, quantite: { gt: 0 } },
        include: {
            boutique__produits: {
                select: {
                    id: true,
                    nom: true,
                    description: true,
                    prix: true,
                    boutique__categories: { select: { id: true, nom: true } },
                },
            },
        },
        orderBy: { date_acquisition: "desc" },
    });

    const formatted = rows.map((row) => ({
        produit_id: row.produit_id,
        quantite: row.quantite,
        date_acquisition: row.date_acquisition.toISOString(),
        produit: {
            id: row.boutique__produits.id,
            nom: row.boutique__produits.nom,
            description: row.boutique__produits.description,
            prix: row.boutique__produits.prix,
            categorie: row.boutique__produits.boutique__categories?.nom ?? null,
        },
    }));
    res.json(formatted);
};

// ============================================================================
// HISTORIQUE DES MOUVEMENTS D'INVENTAIRE
// ============================================================================

// GET /api/inventory/history?motif=kit_depart&limit=50
export const getInventoryHistory = async (req: Request, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const { motif, limit } = req.query;

    const take = Math.min(Math.max(Number(limit) || HISTORY_DEFAULT_LIMIT, 1), HISTORY_MAX_LIMIT);
    const where: { user_id: number; motif?: string } = { user_id: userId };

    if (typeof motif === "string" && motif.trim()) {
        where.motif = motif.trim();
    }

    const rows = await prisma.comptes__historique_inventaire.findMany({
        where,
        include: {
            boutique__produits: { select: { id: true, nom: true } },
        },
        orderBy: [{ date_mouvement: "desc" }, { id: "desc" }],
        take,
    });
    res.json(rows);
};