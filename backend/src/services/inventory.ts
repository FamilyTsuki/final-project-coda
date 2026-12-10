import { prisma } from "../lib/prisma.js"

export const INVENTORY_MOTIFS = {
   KIT_DEPART: "kit_depart",
   ACHAT: "achat",
   UTILISATION: "utilisation",
   AJUSTEMENT: "ajustement",
   TROC: "troc",
} as const;

//kit de départ
const STARTER_KIT_ITEMS: { nom: string; quantite: number }[] = [
   { nom: "Bidon d'huile de rouage « Multi-Usage »", quantite: 1 },
   { nom: "Café torréfié aux racines de chicorée", quantite: 2 },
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
      where: { nom: { in: wantedNames } },
      select: { id: true, nom: true },
   });

   const quantityByname = new Map(STARTER_KIT_ITEMS.map((item) => [item.nom, item.quantite]));
   let itemsToGrant = foundProducts.map((p) => ({
      produitId: p.id,
      nom: p.nom,
      quantite: quantityByname.get(p.nom) ?? 1,
   }));

   if (itemsToGrant.length === 0) {
      const fallback = await prisma.boutique__produits.findMany({
         orderBy: { id: "asc" },
         take: 3,
         select: { id: true, nom: true },
      });
      itemsToGrant = fallback.map((p) => ({ produitId: p.id, nom: p.nom, quantite: 1 }));
   }

   if (itemsToGrant.length === 0) return false;

   //ajout d'objet + écriture historique
   await prisma.$transaction(async (tx) => {
      for (const item of itemsToGrant) {
         const updated = await tx.comptes__inventaire.upsert({
            where: { user_id_produit_id: { user_id: userId, produit_id: item.produitId } },
            update: { quantite: { increment: item.quantite } },
            create: {
               user_id: userId,
               produit_id: item.produitId,
               quantite: item.quantite,
            },
         });

         await tx.comptes__historique_inventaire.create({
            data: {
               user_id: userId,
               produit_id: item.produitId,
               delta: item.quantite,
               quantite_apres: updated.quantite,
               motif: INVENTORY_MOTIFS.KIT_DEPART,
               details: `Dotation de bienvenue : ${item.quantite}× ${item.nom}`,
            },
         });
      }
   });

   return true;
}