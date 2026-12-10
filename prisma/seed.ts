import "dotenv/config";
import bcrypt from "bcryptjs";
import process from "node:process";
import { prisma } from "../backend/src/lib/prisma.js";
import { ROLES } from "../backend/src/config/roles.js";
import { grantStarterKit } from "../backend/src/services/inventory.js";

interface SeedProduct {
  nom: string;
  categorie: string;
  prix: number;
  stock: number;
  image: string;
  description?: string;
}

const CATEGORIES = [
  "Mécanique douteuse & Pression",
  "Horlogerie & Bidules",
  "Denrées & Remèdes suspects",
  "Curiosités & Contrebande",
];

const PRODUCTS: SeedProduct[] = [
  {
    nom: "Sifflet d'alerte à double tonalité",
    categorie: "Mécanique douteuse & Pression",
    prix: 6200,
    stock: 9,
    image: "sifflet-alerte.webp",
    description: "Hurle à 110 décibels dès que la chaudière tousse. Garantit la surdité de tout le secteur en 4 secondes.",
  },
  {
    nom: "Clé à cliquet pneumatique",
    categorie: "Mécanique douteuse & Pression",
    prix: 13000,
    stock: 5,
    image: "cle-cliquet.webp",
    description: "Sert à serrer des boulons de sous-marin ou à ouvrir une boîte de haricots récalcitrante.",
  },
  {
    nom: "Bidon d'huile de rouage « Multi-Usage »",
    categorie: "Mécanique douteuse & Pression",
    prix: 2200,
    stock: 28,
    image: "bidon-huile.webp",
    description: "Parfaite pour les vannes grippées, les gonds de sas et, selon l'ancien chef, pour la salade.",
  },
  {
    nom: "Manomètre optimiste 0–12 bars",
    categorie: "Mécanique douteuse & Pression",
    prix: 4900,
    stock: 11,
    image: "manometre.webp",
    description: "L'aiguille reste bloquée dans le vert quoi qu'il arrive. Idéal pour dormir tranquille avant l'explosion.",
  },
  {
    nom: "Tube pneumatique de messagerie",
    categorie: "Mécanique douteuse & Pression",
    prix: 3800,
    stock: 14,
    image: "tube-pneumatique.webp",
    description: "L'ancêtre d'Internet, sauf que parfois le message revient avec une chaussette sale à la place.",
  },
  {
    nom: "Chronomètre de Quart en cuivre",
    categorie: "Horlogerie & Bidules",
    prix: 11800,
    stock: 7,
    image: "chronometre.webp",
    description: "Sonne exactement à l'heure de la relève, sauf les jours impairs où il préfère prendre sa pause.",
  },
  {
    nom: "Sablier à mercure",
    categorie: "Horlogerie & Bidules",
    prix: 6500,
    stock: 6,
    image: "sablier.webp",
    description: "Mesure 15 minutes pile. Ne pas casser sur le tapis de la salle commune, merci pour les poissons.",
  },
  {
    nom: "Monocle d'horloger ×10",
    categorie: "Horlogerie & Bidules",
    prix: 7800,
    stock: 8,
    image: "monocle.webp",
    description: "Permet de voir les micro-fissures du laiton et les pores de votre voisin avec beaucoup trop de précision.",
  },
  {
    nom: "Automate oiseau chanteur",
    categorie: "Horlogerie & Bidules",
    prix: 24000,
    stock: 2,
    image: "automate-oiseau.webp",
    description: "Seul oiseau survivant du bunker. Ne mange pas de graines, mais réclame deux tours de clé par matin.",
  },
  {
    nom: "Tampon dateur « APPROUVÉ (PEUT-ÊTRE) »",
    categorie: "Horlogerie & Bidules",
    prix: 3100,
    stock: 15,
    image: "tampon-dateur.webp",
    description: "L'outil indispensable de l'administration pour valider un dossier sans jamais le lire.",
  },
  {
    nom: "Café torréfié aux racines de chicorée",
    categorie: "Denrées & Remèdes suspects",
    prix: 3200,
    stock: 19,
    image: "cafe-chicoree.webp",
    description: "N'a de café que la couleur et la prétention, mais c'est ça ou lécher une pile au cuivre.",
  },
  {
    nom: "Bocal de miel d'avant-effondrement",
    categorie: "Denrées & Remèdes suspects",
    prix: 9500,
    stock: 3,
    image: "miel.webp",
    description: "Plus vieux que la moitié de l'équipe, techniquement éternel, légèrement radioactif sur les bords.",
  },
  {
    nom: "Elixir tonique « Nuka-Gingembre »",
    categorie: "Denrées & Remèdes suspects",
    prix: 1800,
    stock: 24,
    image: "elixir-gingembre.webp",
    description: "Pétille dans le noir, débouche les sinus et peut décaper un tuyau en laiton en cas d'urgence.",
  },
  {
    nom: "Sirop pectoral au soufre-menthe",
    categorie: "Denrées & Remèdes suspects",
    prix: 3800,
    stock: 16,
    image: "sirop-soufre.webp",
    description: "Soigne la toux du bunker en vous donnant l'impression d'avoir avalé un radiateur à vapeur.",
  },
  {
    nom: "Tablette de chocolat noir 85 %",
    categorie: "Denrées & Remèdes suspects",
    prix: 4500,
    stock: 10,
    image: "chocolat.webp",
    description: "Tellement dure qu'elle est classée arme contondante dans 3 secteurs. Se suce comme un caillou.",
  },
  {
    nom: "Dés pipés en laiton massif (paire)",
    categorie: "Curiosités & Contrebande",
    prix: 2800,
    stock: 12,
    image: "des-laiton.webp",
    description: "Garantis 100 % honnêtes par le vendeur. Tombent mystérieusement sur double 6 quand il parie.",
  },
  {
    nom: "Jeu de cartes en acier brossé",
    categorie: "Curiosités & Contrebande",
    prix: 3600,
    stock: 13,
    image: "cartes-acier.webp",
    description: "Inusable, coupe le saucisson sec et permet de tricher en voyant le reflet de l'adversaire.",
  },
  {
    nom: "Disque vinyle « Jazz de la Surface »",
    categorie: "Curiosités & Contrebande",
    prix: 13500,
    stock: 4,
    image: "vinyle-jazz.webp",
    description: "Rayé à la piste 3, mais c'est toujours mieux que le sifflement continu du ventilateur principal.",
  },
  {
    nom: "Manuel « Réparer son Diesel sans pleurer »",
    categorie: "Curiosités & Contrebande",
    prix: 11000,
    stock: 4,
    image: "manuel-diesel.webp",
    description: "Pages tachées d'huile, chapitres 4 et 5 arrachés pour allumer un feu. Bonne chance quand même.",
  },
  {
    nom: "Briquet tempête gravé « Colonie 07 »",
    categorie: "Curiosités & Contrebande",
    prix: 4900,
    stock: 15,
    image: "briquet-tempete.webp",
    description: "S'allume même sous une pluie acide. À éviter absolument près des fuites de gaz du secteur 2.",
  },
];

const HISTORY_POINTS = 24;
const HISTORY_STEP_MS = 8 * 60 * 60 * 1000;

function walkBackwards(currentPrice: number): number[] {
  const prices = [currentPrice];
  let price = currentPrice;
  for (let step = 0; step < HISTORY_POINTS; step++) {
    const rate = -0.06 + Math.random() * 0.13;
    price = Math.round(price / (1 + rate));
    if (price < 1) {
      price = 1;
    }
    prices.unshift(price);
  }
  return prices;
}

async function seedPriceHistory(): Promise<number> {
  const products = await prisma.boutique__produits.findMany({
    select: { id: true, prix: true, stock: true, _count: { select: { boutique__historique_prix: true } } },
  });
  let seeded = 0;
  const now = Date.now();
  for (const product of products) {
    if (product._count.boutique__historique_prix > 0) {
      continue;
    }
    const prices = walkBackwards(product.prix);
    const rows = [];
    for (let index = 1; index < prices.length; index++) {
      rows.push({
        produit_id: product.id,
        ancien_prix: prices[index - 1],
        nouveau_prix: prices[index],
        ancien_stock: product.stock,
        nouveau_stock: product.stock,
        date_changement: new Date(now - (prices.length - 1 - index) * HISTORY_STEP_MS),
      });
    }
    await prisma.boutique__historique_prix.createMany({ data: rows });
    seeded++;
  }
  return seeded;
}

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
      prix_initial: item.prix,
      stock: item.stock,
      stock_veille: item.stock,
      id_categorie: categoryIds.get(item.categorie) ?? null,
      image: item.image,
    };

    if (existing) {
      await prisma.boutique__produits.update({ where: { id: existing.id }, data });
    } else {
      await prisma.boutique__produits.create({ data });
    }
  }

  console.log(`Seed produits OK : ${CATEGORIES.length} catégories, ${PRODUCTS.length} produits.`);

  const seededHistories = await seedPriceHistory();
  console.log(`Seed historique des prix OK : ${seededHistories} produits.`);

  const demoHash = await bcrypt.hash("Pourpre2026!", 10);
  const demoUsers = [
    { pseudo: "citoyen_test", email: "utilisateur@colonie07.local", role: ROLES.UTILISATEUR },
    { pseudo: "intendant_test", email: "editeur@colonie07.local", role: ROLES.EDITEUR },
    { pseudo: "conseil_admin", email: "admin@colonie07.local", role: ROLES.ADMIN },
  ];

  for (const u of demoUsers) {
    await prisma.comptes__users.upsert({
      where: { email: u.email },
      update: { role: u.role },
      create: { pseudo: u.pseudo, email: u.email, mdp_hash: demoHash, role: u.role },
    });
  }

  const demoPromos = [
    { code: "VAPEUR10", pourcentage: 10, date_expiration: null, actif: true },
    { code: "POURPRE20", pourcentage: 20, date_expiration: new Date("2027-12-31"), actif: true },
    { code: "EXPIRE50", pourcentage: 50, date_expiration: new Date("2025-01-01"), actif: false },
  ];

  for (const promo of demoPromos) {
    await prisma.boutique__code_promos.upsert({
      where: { code: promo.code },
      update: {
        pourcentage: promo.pourcentage,
        date_expiration: promo.date_expiration,
        actif: promo.actif,
      },
      create: promo,
    });
  }

  console.log(`Seed démo OK : ${demoUsers.length} comptes de test, ${demoPromos.length} codes promo.`);

  // Attribution du kit de départ
  const allUsers = await prisma.comptes__users.findMany({
    select: { id: true },
  });
  let kitsGranted = 0;
  for (const user of allUsers) {
    if (await grantStarterKit(user.id)) {
      kitsGranted++;
    }
  }
  console.log(`Seed inventaire OK : Kit de départ attribué à ${kitsGranted}/${allUsers.length} comptes`);

  // Seed éphémérides (uniquement si aucun événement n'existe encore)
  const existingEventsCount = await prisma.colonie__evenements.count();
  if (existingEventsCount === 0) {
    const adminUser = await prisma.comptes__users.findFirst({ where: { role: ROLES.ADMIN } });
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();

    const demoEvents = [
      // Jour d'aujourd'hui : 3 événements -> déclenche l'affichage "Jour de haute pression" !
      {
        createur_id: adminUser?.id ?? null,
        titre: "Purge principale de la chaudière n°3",
        type_evenement: "maintenance",
        date_debut: new Date(y, m, d, 8, 0),
        date_fin: new Date(y, m, d, 10, 0),
      },
      {
        createur_id: adminUser?.id ?? null,
        titre: "Convoi de ravitaillement en eau purifiée",
        type_evenement: "ravitaillement",
        date_debut: new Date(y, m, d, 14, 0),
        date_fin: new Date(y, m, d, 16, 0),
      },
      {
        createur_id: adminUser?.id ?? null,
        titre: "Couvre-feu secteur Pourpre (vent soufré)",
        type_evenement: "couvre_feu",
        date_debut: new Date(y, m, d, 21, 0),
        date_fin: new Date(y, m, d, 23, 59),
      },
      // Autres jours du mois (jours calmes = 1 événement)
      {
        createur_id: adminUser?.id ?? null,
        titre: "Conseil hebdomadaire de la Guilde",
        type_evenement: "conseil",
        date_debut: new Date(y, m, Math.min(d + 2, 28), 18, 0),
        date_fin: new Date(y, m, Math.min(d + 2, 28), 19, 30),
      },
      {
        createur_id: adminUser?.id ?? null,
        titre: "Distribution de filtres à charbon",
        type_evenement: "ravitaillement",
        date_debut: new Date(y, m, Math.min(d + 5, 28), 10, 0),
        date_fin: new Date(y, m, Math.min(d + 5, 28), 12, 0),
      },
    ];

    await prisma.colonie__evenements.createMany({ data: demoEvents });
    console.log(`Seed calendrier OK : ${demoEvents.length} événements créés.`);
  }
}

main()
  .catch((err) => {
    console.error("Erreur seed :", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
