import { prisma } from '../lib/prisma.js';

export interface ProductInput {
    nom: string;
    description?: string;
    prix: number; // en centimes
    stock?: number;
    id_categorie?: number | null;
}

export const findAllProducts = () => {
    return prisma.boutique__produits.findMany({
        include: {
            boutique__categories: true,
            _count: { select: { boutique__like: true } },
        },
    });
};

export const findProductById = (id: number) => {
    return prisma.boutique__produits.findUnique({ where: { id } });
};

export const insertProduct = (data: ProductInput) => {
    return prisma.boutique__produits.create({ data });
};

export const updateProductById = (id: number, data: Partial<ProductInput>) => {
    return prisma.boutique__produits.update({ where: { id }, data });
};

export const deleteProductById = (id: number) => {
    return prisma.boutique__produits.delete({ where: { id } });
};

export const findPriceHistoryByProductId = (produit_id: number) => {
    return prisma.boutique__historique_prix.findMany({
        where: { produit_id },
        orderBy: { date_changement: 'desc' },
    });
};