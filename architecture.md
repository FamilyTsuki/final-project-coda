# Arborescence du Projet

```text
final-project-coda/
│
├── backend/                         # API Express + TypeScript
│   ├── src/
│   │   ├── server.ts                # Point d'entrée (HTTP + Socket.IO)
│   │   ├── app.ts                   # Configuration Express et montage des routes
│   │   ├── routes/                  # Routes de l'API (auth, produits, panier, commandes...)
│   │   ├── controllers/             # Logique des requêtes
│   │   ├── services/                # Logique métier (inventaire, soufre, 2FA)
│   │   ├── middlewares/             # Authentification et vérification des rôles
│   │   ├── config/                  # Rôles et permissions
│   │   ├── lib/                     # Prisma, mailer, logger, codes promo
│   │   ├── emails/                  # Gabarits des e-mails
│   │   └── sockets/                 # Messagerie temps réel
│   ├── assets/                      # Ressources statiques du backend
│   └── uploads/products/            # Images produits envoyées (non versionnées)
│
├── frontend/                        # Interface React + Vite + TypeScript
│   ├── src/
│   │   ├── main.tsx                 # Point d'entrée
│   │   ├── App.tsx                  # Composant racine
│   │   ├── routes/                  # Définition des routes
│   │   ├── pages/                   # Vues (accueil, panier, checkout, admin...)
│   │   ├── components/              # Composants réutilisables
│   │   ├── context/                 # Contextes (auth, panier, soufre)
│   │   ├── hooks/                   # Hooks personnalisés
│   │   ├── services/                # Appels API vers le backend
│   │   ├── config/                  # Navigation et permissions
│   │   ├── types/                   # Types TypeScript partagés
│   │   ├── utils/                   # Fonctions utilitaires
│   │   └── assets/                  # CSS et images
│   ├── index.html                   # Page HTML de base
│   ├── vite.config.ts               # Configuration Vite
│   ├── nginx.conf                   # Serveur du front en production
│   ├── Dockerfile                   # Image Docker du front
│   └── package.json                 # Dépendances frontend
│
├── prisma/                          # Schéma, migrations et seed de la base
├── database.sql                     # Script SQL de la base
├── Dockerfile.backend               # Image Docker du backend
├── docker-compose.yml               # Stack de production
├── docker-compose.dev.yml           # Stack de développement
├── .github/workflows/               # CI, release et automatisation du Project
├── package.json                     # Dépendances backend et scripts
├── .gitignore                       # Fichiers ignorés (node_modules, .env...)
└── README.md                        # Présentation et instructions
```
