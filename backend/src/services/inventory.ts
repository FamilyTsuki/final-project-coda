 import { prisma } from "../lib/prisma.js"

 export const INVENTORY_MOTIFS = {
    KIT_DEPART: "kit_depart",
    ACHAT: "achat", 
    UTILISATION: "utilisation",
    AJUSTEMENT: "ajustement",
 } as const; 

 //kit de départ
 const STARTER_KIT_ITEMS: { nom: string; quantite: number }[] = [
    { nom: "Bidon d'huile de rouage", quantite: 1 },
    { nom: "café torréfié aux racines de chicorée", quantite: 2 },
    { nom: "Sifflet d'alerte à double tonalité", quantite: 1 },
 ];

 export async function grantStarterKit(userId: number): Promise<boolean> {
    const alreadyGranted = await prisma.comptes__historique_inventaire.findFirst({
        where: { user_id: userId, motif: INVENTORY_MOTIFS.KIT_DEPART },
        select: { id: true },
    });
    if (alreadyGranted) return false;

    const wantedNames = STARTER_KIT_ITEMS.map((item) => item.nom);
    const foundProducts = await prisma.boutique__produits.findMany({
        where: { nom: { in: wantedNames } };
        select: { id: true, nom: true },
    });
 }