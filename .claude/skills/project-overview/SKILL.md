---
name: project-overview
description: Explication simple du projet Cendres et Vapeur (but, rôles, modules clés et contraintes) pour aider l'équipe et l'agent à comprendre le contexte rapidement.
---

# Cendres et Vapeur — Résumé du projet

Site e-commerce avec tableau de bord d'administration dans un univers **post-apocalyptique steampunk**, développé en équipe (8 personnes).

## Rôles (4 profils)
- **Invité** : consultation publique uniquement.
- **Utilisateur** : achats, panier, codes de réduction, likes, notes de quart.
- **Éditeur** : gestion du catalogue, des événements du calendrier et accès au Télégraphe.
- **Administrateur** : contrôle total et tableau de bord (accès protégé par **double vérification par code email**).

## Modules principaux
- **Vitrine & Bourse du cuivre** : catalogue avec recherche/filtres, votes, et prix dynamiques qui varient selon les consultations et les achats.
- **Tunnel d'achat** : panier persistant, codes promo, validation de commande (fige les prix, décrémente le stock), paiement simulé, facture.
- **Tableau de bord Admin** : suivi des ventes, gestion des citoyens/rôles, catalogue, commandes et remises.
- **Chronomètre de la colonie** : calendrier (mois/semaine), vue synoptique des jours chargés, notes de quart matin/soir.
- **Télégraphe de l'ombre** : messagerie temps réel réservée aux Éditeurs et Administrateurs.
- **Moniteur de toxicité** : relevés simulés (soufre), graphique temps réel et bascule en **Alerte Rouge** au-dessus du seuil.
- **Bureau de poste** : formulaire de contact envoyé par email.
- **Journal des survivants** : flux public des dernières actions, sans aucune donnée personnelle.

## Contraintes transverses
- **Accessibilité obligatoire** : contrastes élevés, navigation complète au clavier, libellés accessibles sur chaque élément interactif, respect de `prefers-reduced-motion`.
- **Style** : bordures en cuivre brossé, rouages animés pendant les chargements, typographie machine à écrire.
- **Base de données** : PostgreSQL + Adminer via `docker compose up -d` (voir `docker-compose.yml` et `.env.example`).
