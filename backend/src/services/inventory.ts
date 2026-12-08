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