import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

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
export const getProducts = async (_req: Request, res: Response): Promise<void> => {
    const products = await prisma.boutique__produits.findMany();
    res.json(products);
};

// GET /api/products/:productID
export const getProduct = async (req: Request, res: Response): Promise<void> => {
    const id = parseId(req.params.productID);
    if (!id) { res.status(400).json({ message: 'ID invalide' }); return; }

    const product = await prisma.boutique__produits.findUnique({ where: { id } });
    if (!product) { res.status(404).json({ message: 'Produit introuvable' }); return; }
    res.json(product);
};

// POST /api/products
export const createProduct = async (req: Request, res: Response): Promise<void> => {
    const { nom, description, prix, stock = 0, id_categorie = null } = req.body as ProductBody;
    if (!nom || prix == null || prix < 0) {
        res.status(400).json({ message: 'Champs "nom" et "prix" requis' });
        return;
    }

    const product = await prisma.boutique__produits.create({ data: { nom, description, prix, stock, id_categorie } });
    res.status(201).json(product);
};

// PUT /api/products/:productID
export const updateProduct = async (req: Request, res: Response): Promise<void> => {
    const id = parseId(req.params.productID);
    if (!id) { res.status(400).json({ message: 'ID invalide' }); return; }

    const product = await prisma.boutique__produits.update({ where: { id }, data: req.body });
    res.json(product);
};

// DELETE /api/products/:productID
export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
    const id = parseId(req.params.productID);
    if (!id) { res.status(400).json({ message: 'ID invalide' }); return; }

    await prisma.boutique__produits.delete({ where: { id } });
    res.status(204).send();
};

// POST /api/products/:productID/like
export const toggleLikeProduct = async (req: Request, res: Response): Promise<void> => {
    const id = parseId(req.params.productID);
    if (!id) { res.status(400).json({ message: 'ID invalide' }); return; }

    // TODO: basculer le like dans `boutique__like` pour (user_id, produit_id: id)
    res.json({ productId: id, liked: true });
};

// GET /api/products/:productID/price-history
export const getProductPriceHistory = async (req: Request, res: Response): Promise<void> => {
    const id = parseId(req.params.productID);
    if (!id) { res.status(400).json({ message: 'ID invalide' }); return; }

    const history = await prisma.boutique__historique_prix.findMany({ where: { produit_id: id }, orderBy: { date_changement: 'desc' } });
    res.json(history);
};