# Arborescence du Projet

```
final-project-coda/
│
├── backend/                     # Serveur & Base de données (votre binôme)
│   ├── src/
│   │   ├── routes/              # Routes de l'API (auth, produits, panier, etc.)
│   │   ├── controllers/         # Logique des requêtes
│   │   ├── models/              # Schéma de la base de données
│   │   ├── middlewares/         # Sécurité, vérification des rôles et tokens
│   │   └── index.js (ou main.py)# Point d'entrée du serveur backend
│   ├── .env.example             # Exemple des variables d'environnement
│   ├── .env                     # Variables secrètes (BDD, clés JWT...)
│   └── package.json (ou requirements.txt) # Dépendances backend
│
├── frontend/                    # Interface utilisateur (équipe front)
│   ├── src/
│   │   ├── assets/              # Images, icônes, polices
│   │   ├── components/          # Composants réutilisables (boutons, navbar...)
│   │   ├── pages/               # Vues principales (accueil, catalogue, panier, admin...)
│   │   ├── services/            # Appels API vers le backend
│   │   ├── App.jsx (ou App.js)  # Composant racine
│   │   └── main.jsx (ou index.js)# Point d'entrée du frontend
│   ├── index.html               # Page HTML de base
│   ├── vite.config.js           # Configuration Vite
│   └── package.json             # Dépendances frontend
│
├── .gitignore                   # Fichiers à ignorer par Git (node_modules, .env...)
└── README.md                    # Présentation et instructions de lancement
```
