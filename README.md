# Cendres et Vapeur

Site e-commerce avec tableau de bord d'administration, dans un univers post-apocalyptique steampunk. Projet fullstack réalisé en équipe dans le cadre du TP « Cendres et Vapeur ».

- **Site en ligne :** [sandre-pourpre.tsuki-dev.fr](https://sandre-pourpre.tsuki-dev.fr)
- **Maquette Figma :** [cendre-et-vapeur-pourpre](https://www.figma.com/design/z0iGUHO5LHwza3AjrqJB9c/cendre-et-vapeur-pourpre)
- **Kanban (GitHub Project) :** [Cendres et Vapeur](https://github.com/users/FamilyTsuki/projects/6)
- **Arborescence du code :** [architecture.md](architecture.md)

## Fonctionnalités

| Module | Contenu |
| --- | --- |
| Vitrine et Bourse du cuivre | Catalogue, filtres par catégorie, tri par prix, likes, prix dynamiques |
| Tunnel d'achat | Panier persistant, codes promo, livraison, paiement simulé (carte ou troc), facture |
| Administration | Vue d'ensemble, citoyens et rôles, produits, commandes, remises, boîte de réception |
| Chronomètre de la colonie | Calendrier mois et semaine, notes de quart |
| Télégraphe de l'ombre | Messagerie temps réel réservée aux Éditeurs et Administrateurs |
| Moniteur de toxicité | Relevés de soufre simulés, graphique temps réel, Alerte Rouge |
| Bureau de poste | Formulaire de contact avec envoi d'e-mails |
| Journal des survivants | Flux public des dernières actions, sans donnée personnelle |

Quatre profils : Invité, Utilisateur, Éditeur et Administrateur. L'accès administrateur est protégé par un code de vérification envoyé par e-mail.

## Environnement du projet

### Stack technique

| Couche | Technologies |
| --- | --- |
| Front | React, TypeScript, Vite, React Router |
| Back | Node.js, Express 5, TypeScript (tsx), Socket.IO |
| Base de données | MySQL 8.4, Prisma ORM (adaptateur MariaDB) |
| E-mails | Resend |
| Authentification | JWT en cookie, mots de passe hachés avec bcrypt, double vérification par e-mail |
| Déploiement | Docker Compose (MySQL, API, front servi par nginx) |
| Qualité | GitHub Actions (CI, versions automatiques), Prettier, oxlint |

### Prérequis

- Node.js 22
- npm
- Docker et Docker Compose (pour la base de données en local ou la stack complète)

### Schéma des environnements

```mermaid
flowchart LR
    subgraph DEV["Développement local"]
        direction LR
        V["Front Vite<br/>localhost:5173"] -- "proxy /api et /socket.io" --> A["API Express<br/>localhost:PORT"]
        A -- "DATABASE_URL" --> M[("MySQL 8.4<br/>docker-compose.dev.yml<br/>127.0.0.1:3306")]
        A -- "RESEND_API_KEY" --> R["Resend<br/>(e-mails)"]
    end

    subgraph PROD["Production (docker-compose.yml)"]
        direction LR
        U["Navigateur"] -- "APP_PORT" --> N["frontend<br/>nginx + build Vite"]
        N -- "/api et /socket.io" --> B["backend<br/>Express, port 5000"]
        B -- "réseau Docker interne" --> D[("db<br/>MySQL 8.4")]
    end
```

### Variables d'environnement

Les fichiers d'environnement réels ne sont jamais versionnés. Chaque membre crée les siens en local à partir du tableau ci-dessous.

**Fichier `.env` à la racine (développement local, lu par l'API et par Vite)**

| Variable | Utilisée par | Rôle |
| --- | --- | --- |
| `PORT` | API, proxy Vite | Port d'écoute de l'API |
| `DATABASE_URL` | API, Prisma | Chaîne de connexion MySQL |
| `JWT_SECRET` | API | Clé de signature des jetons de connexion |
| `FRONT_URL` | API | Origine du front autorisée par CORS et utilisée dans les liens des e-mails |
| `RESEND_API_KEY` | API | Clé du service d'envoi d'e-mails |
| `MAIL_FROM` | API | Adresse d'expédition des e-mails |
| `MYSQL_ROOT_PASSWORD`, `MYSQL_USER`, `MYSQL_PASSWORD` | `docker-compose.dev.yml` | Identifiants de la base MySQL locale |
| `VITE_API_URL` | Front | Préfixe des appels API (`/api`) |
| `VITE_AUTH_URL` | Front | Préfixe des routes d'authentification (`/api/auth`) |
| `VITE_SOCKET_URL` | Front | URL du serveur Socket.IO (facultative) |

**Fichier `docker.env` (stack Docker complète)**

| Variable | Rôle |
| --- | --- |
| `MYSQL_ROOT_PASSWORD`, `MYSQL_USER`, `MYSQL_PASSWORD` | Identifiants de la base MySQL |
| `JWT_SECRET` | Clé de signature des jetons |
| `APP_PORT` | Port public du front (8080 par défaut) |
| `RESEND_API_KEY`, `MAIL_FROM` | Envoi des e-mails |

### Lancement en local

1. Installer les dépendances :
   ```bash
   npm run install:all
   ```
2. Créer le fichier `.env` à la racine avec les variables du tableau ci-dessus.
3. Démarrer la base MySQL :
   ```bash
   docker compose -f docker-compose.dev.yml --env-file .env up -d
   ```
4. Créer les tables, puis remplir le catalogue :
   ```bash
   npx prisma db push
   npm run seed
   ```
5. Lancer l'API et le front en même temps :
   ```bash
   npm run dev
   ```
   Le front est disponible sur `http://localhost:5173`.
6. Facultatif : donner le rôle administrateur à un compte avec `npm run make-admin`.

### Lancement de la stack complète avec Docker

```bash
docker compose --env-file docker.env up -d --build
```

Le site est alors servi sur `http://localhost:8080`, ou sur le port défini par `APP_PORT`.

## Découpage des tâches

Le détail de chaque tâche, avec son responsable et son état, est suivi dans le [GitHub Project](https://github.com/users/FamilyTsuki/projects/6). Le tableau ci-dessous résume ce que chaque membre a réalisé, d'après les cartes du Project, les branches et les Pull Requests fusionnées.

| Membre | Tâches réalisées |
| --- | --- |
| Alban (FamilyTsuki) | Analyse du sujet et périmètre (1.1), organisation de l'équipe et du suivi GitHub (1.5). Structure du tableau de bord (6.1), composants de base (3.2), prototype 3D, charte graphique, décors et animations (3.1, 3.3). Intégration front du catalogue et du tunnel d'achat, du planning, du moniteur de soufre, de l'admin et du Télégraphe (8.2, 8.3). Journal des survivants complet (11.1 à 11.3), corrections RGAA, images produits, seed de démonstration. CI, versions automatiques, Docker et déploiement |
| Thomas (ThomasPitet) | Profils, rôles et permissions (1.2, 2.5), base Prisma et serveur. API produits (4.1), likes (4.3), affichage de la vitrine (4.2), routes admin, accès au Télégraphe (8.1, 8.2, 8.3). Logs d'accès, de sécurité, de commandes et de la Bourse du cuivre (2.7, 4.4). API du planning et des notes de quart (7.1, 7.3), API d'inventaire |
| Artur (ADRO4545) | Modèle des données (1.3), connexion et inscription (2.1, 2.2), double vérification (2.4), envoi d'e-mails (2.3). Panier (5.1), codes de réduction (5.2), livraison, paiement simulé et facture (5.3 à 5.5). Gestion des erreurs HTTP (2.6), administration des utilisateurs, logs de connexion (2.7), mise en page (3.4) |
| Félix (felix-pm) | Inscription, connexion, déconnexion et authentification JWT (2.1, 2.2), double vérification (2.4), modèle des données (1.3). Admin : utilisateurs et rôles, produits et stocks, commandes, codes de remise (6.2 à 6.5). Boîte de réception, route de contact (10.1), page Mentions légales, affichage des produits du Comptoir |
| Eliot (Eliottr45) | Architecture et configuration du backend, inscription et liaison des formulaires à l'API (2.1, 2.2). Génération et vérification du code de double vérification (2.4), envoi d'e-mails (2.3). Simulateur du taux de soufre et son historique (9.1) |
| Raphaël (raphael-lec) | Page d'accueil et navigation, mise en page (3.4), connexion (2.2). Variation des prix de la Bourse du cuivre (4.4), vitrine du Comptoir et bouton de like (4.2) |
| Cillian (CillianBgrPro) | Service commun d'envoi d'e-mails avec Resend et design des e-mails (2.3). Page de saisie du code et double vérification par e-mail (2.4), codes de réduction (5.2) |
| Mahé (maheremond) | Maquettes Figma (1.4), audit et correction de l'accessibilité RGAA / WCAG (3.5), correction des titres de pages |

Tâches restantes : voir la colonne **À faire** du [GitHub Project](https://github.com/users/FamilyTsuki/projects/6).

## Règles de contribution — workflow Git

Pour garder une branche `main` propre et stable :

1. **Ne jamais pousser directement sur `main`** : la branche est protégée.
2. **Créer une branche par tâche** depuis `main` à jour :
   ```bash
   git switch main
   git pull origin main
   git switch -c feat/ma-fonctionnalite
   ```
   Préfixes conseillés : `feat/`, `fix/`, `docs/`, `refactor/`, `chore/`.
3. **Ouvrir une Pull Request** vers `main`.
4. **Conditions de merge :**
   - La **CI doit passer** au vert.
   - **Au moins 1 approbation** d'un coéquipier est requise.
   - Utiliser **Squash and merge** de préférence ; la branche est supprimée automatiquement après merge.

## Suivi des tâches — GitHub Project

Chaque fonctionnalité du projet a sa carte dans l'onglet **Projects** du dépôt.

1. **Trouver une tâche** : ouvre le Project, filtre par ton pôle si besoin (`pôle:"Front"`, `pôle:"Back"`, etc.) et prends une carte dans **À faire** sans personne dessus.
2. **La prendre** : ouvre la carte, clique sur **Assign yourself** à droite, et passe son statut sur **En cours**.
3. **Avancer** : coche les cases dans la description de la carte au fur et à mesure.
4. **Terminer** : quand ta Pull Request est prête, écris `closes #<numéro>` dans la description de la PR (par exemple `closes #19`) et passe la carte en **En revue**. Une fois la PR mergée, la carte se ferme toute seule.

## CI — GitHub Actions

Le workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) tourne automatiquement sur chaque push sur `main` et sur chaque Pull Request.

Les dépendances sont installées avec `npm ci` : la CI utilise exactement les versions du `package-lock.json`.

- Si vous ajoutez ou modifiez une dépendance, passez par `npm install <paquet>` (ou `npm --prefix frontend install <paquet>` pour le front) et **commitez le `package-lock.json` mis à jour** avec le `package.json`.
- Si le lockfile n'est pas à jour, la CI échoue à l'étape d'installation. Pour corriger : lancez `npm install` en local, puis commitez le lockfile.

## Versions automatiques

À chaque merge sur `main`, le workflow [`.github/workflows/release.yml`](.github/workflows/release.yml) incrémente la version `vMajeur.mineur.correctif` et publie une Release GitHub :

- **Majeur** : label `major` sur la PR, ou `BREAKING CHANGE` / `!:` dans le titre ou le commit.
- **Mineur** : label `fonctionnalité` ou `minor` sur la PR, ou titre commençant par `feat:` / `feat(...):`.
- **Correctif** : tous les autres merges : `fix:`, `docs:`, `refactor:`, `chore:`, etc.
