# Maquette — Le Comptoir des Cendres

Boutique post-apocalyptique « Cendres et vapeur ». Scène Three.js low-poly : désert en fin de journée, porte de bunker en engrenage, ruines dans la brume, puis bunker en coupe (style Fallout Shelter) dans lequel la caméra descend au scroll.

## Lancer

Les modules ES ne se chargent pas en `file://`, il faut un serveur local :

```bash
npx serve docs/maquette
```

Connexion internet requise pour l'instant (React, htm, Three.js et la police Special Elite viennent d'un CDN).

Tester l'alerte rouge : ajouter `?alerte` à l'URL (le taux de soufre monte au-dessus du seuil en ~10 s).

## Principe

- La caméra suit le scroll par crans : surface, puis un arrêt par étage (sections `data-camera-stop`).
- Un seul étage boutique (« Le Comptoir ») : un tapis roulant porte tout le catalogue, trié par likes. La caméra est cadrée serrée dessus ; fiche détaillée de l'objet central, mini-étiquettes des voisins, ◀ ▶ pour faire défiler.
- Le terminal au bout du tapis (ou « Catalogue » dans l'en-tête) ouvre le catalogue complet en cartes classiques (filtres, tri, like, panier). « Voir sur le tapis » fait défiler le tapis jusqu'à l'objet. Les vignettes sont des photos des modèles 3D, générées à la première ouverture.
- Les autres étages sont du décor (vue large). Likes mémorisés dans le navigateur (`localStorage`).
- Le taux de soufre est simulé dans `js/state/sulfur.js` (jauge 3D, relevé en salle des machines). Au-delà du seuil, `<html data-alert="rouge">` bascule la palette CSS et la scène allume les gyrophares.
- `prefers-reduced-motion` : animations CSS coupées, rouages / gyrophares / vapeur figés, caméra et tapis sans inertie.

## Structure

- `index.html` : import map (React 18, htm, Three.js 0.160)
- `js/components/` : composants React (en-tête, niveaux, fiches produits, flèches de prix, rouages de chargement, alerte)
- `js/data/catalog.js` : étages et produits factices
- `js/state/` : soufre, prix simulés, likes, sélection du tapis, vignettes ; `js/hooks/` pour React
- `js/scene/config.js` : couleurs, porte, caméra, dimensions du bunker
- `js/scene/` : surface (ciel, désert, porte, ruines, brume, sable)
- `js/scene/bunker/` : salles, coupe en terre, cage d'ascenseur, décor de chaque niveau, accessoires
