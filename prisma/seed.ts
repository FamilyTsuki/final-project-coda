import "dotenv/config";
import { prisma } from "../backend/src/lib/prisma.js";

interface SeedProduct {
  nom: string;
  categorie: string;
  prix: number;
  stock: number;
  description?: string;
}

const CATEGORIES = [
  "Mécanique douteuse & Pression",
  "Horlogerie & Bidules",
  "Denrées & Remèdes suspects",
  "Curiosités & Contrebande",
];

const PRODUCTS: SeedProduct[] = [
  { nom: "Sifflet d'alerte à double tonalité", categorie: "Mécanique douteuse & Pression", prix: 6200, stock: 9 },
  { nom: "Clé à cliquet pneumatique", categorie: "Mécanique douteuse & Pression", prix: 13000, stock: 5 },
  { nom: "Bidon d'huile de rouage « Multi-Usage »", categorie: "Mécanique douteuse & Pression", prix: 2200, stock: 28 },
  { nom: "Manomètre optimiste 0–12 bars", categorie: "Mécanique douteuse & Pression", prix: 4900, stock: 11 },
  { nom: "Tube pneumatique de messagerie", categorie: "Mécanique douteuse & Pression", prix: 3800, stock: 14 },
  { nom: "Chronomètre de Quart en cuivre", categorie: "Horlogerie & Bidules", prix: 11800, stock: 7 },
  { nom: "Sablier à mercure", categorie: "Horlogerie & Bidules", prix: 6500, stock: 6 },
  { nom: "Monocle d'horloger ×10", categorie: "Horlogerie & Bidules", prix: 7800, stock: 8 },
  { nom: "Automate oiseau chanteur", categorie: "Horlogerie & Bidules", prix: 24000, stock: 2 },
  { nom: "Tampon dateur « APPROUVÉ (PEUT-ÊTRE) »", categorie: "Horlogerie & Bidules", prix: 3100, stock: 15 },
  { nom: "Café torréfié aux racines de chicorée", categorie: "Denrées & Remèdes suspects", prix: 3200, stock: 19 },
  { nom: "Bocal de miel d'avant-effondrement", categorie: "Denrées & Remèdes suspects", prix: 9500, stock: 3 },
  { nom: "Elixir tonique « Nuka-Gingembre »", categorie: "Denrées & Remèdes suspects", prix: 1800, stock: 24 },
  { nom: "Sirop pectoral au soufre-menthe", categorie: "Denrées & Remèdes suspects", prix: 3800, stock: 16 },
  { nom: "Tablette de chocolat noir 85 %", categorie: "Denrées & Remèdes suspects", prix: 4500, stock: 10 },
  { nom: "Dés pipés en laiton massif (paire)", categorie: "Curiosités & Contrebande", prix: 2800, stock: 12 },
  { nom: "Jeu de cartes en acier brossé", categorie: "Curiosités & Contrebande", prix: 3600, stock: 13 },
  { nom: "Disque vinyle « Jazz de la Surface »", categorie: "Curiosités & Contrebande", prix: 13500, stock: 4 },
  { nom: "Manuel « Réparer son Diesel sans pleurer »", categorie: "Curiosités & Contrebande", prix: 11000, stock: 4 },
  { nom: "Briquet tempête gravé « Colonie 07 »", categorie: "Curiosités & Contrebande", prix: 4900, stock: 15 },
];

async function main() {
  const categoryIds = new Map<string, number>();

  for (const nom of CATEGORIES) {
    const cat = await prisma.boutique__categories.upsert({
      where: { nom },
      update: {},
      create: { nom },
    });
    categoryIds.set(nom, cat.id);
  }

  for (const item of PRODUCTS) {
    const existing = await prisma.boutique__produits.findFirst({ where: { nom: item.nom } });
    const data = {
      nom: item.nom,
      description: item.description ?? null,
      prix: item.prix,
      stock: item.stock,
      id_categorie: categoryIds.get(item.categorie) ?? null,
    };

    if (existing) {
      await prisma.boutique__produits.update({ where: { id: existing.id }, data });
    } else {
      await prisma.boutique__produits.create({ data });
    }
  }

  console.log(`Seed OK : ${CATEGORIES.length} catégories, ${PRODUCTS.length} produits.`);
}

main()
  .catch((err) => {
    console.error("Erreur seed :", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
