// Données factices du template.
// FLOORS = étages du bunker, dans l'ordre de LAYOUTS (js/scene/bunker/layout.js).
// Un seul étage est la boutique (kind 'shop') : son tapis roulant porte tout le catalogue.
// Chaque id produit a un modèle 3D dans js/scene/bunker/products.js.
// note (facultatif) : texte du post-it collé sur la carte du catalogue.
export const CURRENCY = 'jetons';

export const CATEGORIES = [
  { id: 'equipement', label: 'Équipement' },
  { id: 'vivres', label: 'Eau & vivres' },
  { id: 'armes', label: 'Armes & protections' },
  { id: 'pieces', label: 'Pièces & mécanique' },
];

export const PRODUCTS = [
  { id: 'masque-gaz', name: 'Masque à gaz restauré', description: 'Filtres neufs, sangles en cuir tanné.', price: 45, likes: 124, category: 'equipement', note: 'Coup de cœur !' },
  { id: 'lampe-dynamo', name: 'Lampe à dynamo', description: 'Une minute de manivelle, dix de lumière.', price: 18, likes: 98, category: 'equipement' },
  { id: 'sac-a-dos', name: 'Sac à dos de toile', description: 'Coutures doublées, poches étanches.', price: 34, likes: 88, category: 'equipement' },
  { id: 'boussole', name: 'Boussole en laiton', description: 'L’aiguille ignore les tempêtes de soufre.', price: 26, likes: 77, category: 'equipement', note: 'Dernier stock' },
  { id: 'carte-zone', name: 'Carte de la zone franche', description: 'Points d’eau et routes sûres annotés.', price: 12, likes: 61, category: 'equipement' },
  { id: 'gourde', name: 'Gourde cabossée', description: 'Un litre, bouchon vissé, goût de métal.', price: 9, likes: 45, category: 'equipement', note: 'Presque neuve' },
  { id: 'bidon-eau', name: "Bidon d'eau filtrée 5 L", description: 'Filtrée au charbon, scellée à la cire.', price: 30, likes: 140, category: 'vivres', note: 'Indispensable' },
  { id: 'pastilles', name: 'Pastilles de purification', description: 'Rend potable un seau d’eau trouble.', price: 9, likes: 102, category: 'vivres' },
  { id: 'conserves', name: 'Conserves de haricots (×3)', description: 'Date de péremption illisible.', price: 14, likes: 87, category: 'vivres' },
  { id: 'viande-sechee', name: 'Viande séchée', description: 'Origine garantie (ne demandez pas laquelle).', price: 16, likes: 56, category: 'vivres' },
  { id: 'champignons', name: 'Champignons séchés', description: 'Cultivés au niveau −4. Sans spores.', price: 7, likes: 33, category: 'vivres', note: 'Récolte du jour' },
  { id: 'sel', name: 'Bocal de sel', description: 'Conserve tout, même l’espoir.', price: 5, likes: 21, category: 'vivres' },
  { id: 'arbalete', name: 'Arbalète à poulies', description: 'Silencieuse, carreaux récupérables.', price: 120, likes: 150, category: 'armes', note: 'Le plus aimé' },
  { id: 'casque', name: 'Casque de scaphandrier', description: 'Hublot en verre trempé, joint neuf.', price: 64, likes: 120, category: 'armes' },
  { id: 'plastron', name: 'Plastron en tôle rivetée', description: 'Arrête les éclats et les morsures.', price: 85, likes: 97, category: 'armes' },
  { id: 'machette', name: 'Machette affûtée', description: 'Lame de ressort de camion.', price: 28, likes: 81, category: 'armes' },
  { id: 'carreaux', name: 'Lot de carreaux (×12)', description: 'Pointes en acier de récupération.', price: 16, likes: 44, category: 'armes' },
  { id: 'bouclier', name: 'Bouclier enjoliveur', description: 'Léger, rond, presque élégant.', price: 22, likes: 39, category: 'armes' },
  { id: 'engrenage', name: 'Engrenage en laiton Ø 20 cm', description: 'Quarante dents, usinage d’avant.', price: 22, likes: 70, category: 'pieces', note: 'Pièce rare' },
  { id: 'cle-molette', name: 'Clé à molette', description: 'Serre tout, de l’écrou au destin.', price: 15, likes: 64, category: 'pieces' },
  { id: 'manometre', name: 'Manomètre à vapeur', description: 'Gradué jusqu’à 12 bars.', price: 38, likes: 58, category: 'pieces' },
  { id: 'soupape', name: 'Soupape de sûreté', description: 'Évite que la chaudière ne vous emporte.', price: 27, likes: 49, category: 'pieces' },
  { id: 'cable', name: 'Câble de cuivre (10 m)', description: 'Gaine tressée, peu oxydé.', price: 19, likes: 36, category: 'pieces' },
  { id: 'ampoule', name: 'Ampoule à filament', description: 'Testée, elle s’allume (souvent).', price: 6, likes: 25, category: 'pieces', note: 'Prix cassé' },
];

export const FLOORS = [
  { id: 'niveau-1', short: 'Comptoir', title: 'Le Comptoir', kind: 'shop' },
  { id: 'niveau-2', short: 'Machines', title: 'Salle des machines', kind: 'machines' },
];

export const SHOP_FLOOR = FLOORS.findIndex((floor) => floor.kind === 'shop');

// Ordre sur le tapis roulant : les plus likés d'abord (même ordre pour la 3D et l'HTML)
export const BELT_PRODUCTS = [...PRODUCTS].sort((a, b) => b.likes - a.likes);
export const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
