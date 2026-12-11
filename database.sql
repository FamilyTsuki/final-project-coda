-- phpMyAdmin SQL Dump
-- Database: `final-project`

CREATE DATABASE IF NOT EXISTS `final-project` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

USE `final-project`;

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";

START TRANSACTION;

SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */
;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */
;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */
;
/*!40101 SET NAMES utf8mb4 */
;

-- --------------------------------------------------------
-- Table structure for table `boutique__categories`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `boutique__categories` (
    `id` int NOT NULL,
    `nom` varchar(100) NOT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `boutique__code_promos`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `boutique__code_promos` (
    `id` int NOT NULL,
    `code` varchar(50) NOT NULL,
    `pourcentage` int NOT NULL,
    `date_expiration` date DEFAULT NULL,
    `actif` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `boutique__commandes`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `boutique__commandes` (
    `id` int NOT NULL,
    `user_id` int NOT NULL,
    `code_promo_id` int DEFAULT NULL,
    `statut` varchar(50) NOT NULL DEFAULT 'en_attente',
    `total` int UNSIGNED NOT NULL COMMENT 'en centimes',
    `id_facture` int DEFAULT NULL COMMENT 'NULL tant que la commande n''est pas payée',
    `paiement` varchar(20) DEFAULT NULL COMMENT 'carte, troc',
    `livraison_destinataire` varchar(100) DEFAULT NULL,
    `livraison_secteur` varchar(100) DEFAULT NULL,
    `livraison_adresse` varchar(255) DEFAULT NULL,
    `livraison_creneau` varchar(20) DEFAULT NULL,
    `livraison_instructions` varchar(255) DEFAULT NULL,
    `date_commande` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `stripePaymentIntentId` varchar(191) DEFAULT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `boutique__historique_prix`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `boutique__historique_prix` (
    `id` int NOT NULL,
    `user_id` int DEFAULT NULL COMMENT 'NULL si la variation vient d''un visiteur ou du système',
    `produit_id` int NOT NULL,
    `ancien_prix` int UNSIGNED NOT NULL COMMENT 'en centimes',
    `nouveau_prix` int UNSIGNED NOT NULL COMMENT 'en centimes',
    `ancien_stock` int NOT NULL DEFAULT 0,
    `nouveau_stock` int NOT NULL DEFAULT 0,
    `date_changement` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `boutique__lignes_commande`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `boutique__lignes_commande` (
    `commande_id` int NOT NULL,
    `produit_id` int NOT NULL,
    `quantite` int NOT NULL,
    `prix_unitaire` int UNSIGNED NOT NULL COMMENT 'prix payé en centimes, figé au moment de l''achat'
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `boutique__like`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `boutique__like` (
    `user_id` int NOT NULL,
    `produit_id` int NOT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `boutique__panier`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `boutique__panier` (
    `user_id` int NOT NULL,
    `produit_id` int NOT NULL,
    `quantite` int NOT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `boutique__produits`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `boutique__produits` (
    `id` int NOT NULL,
    `id_categorie` int DEFAULT NULL,
    `nom` varchar(100) NOT NULL,
    `description` text,
    `prix` int UNSIGNED NOT NULL COMMENT 'en centimes (1050 = 10,50 €)',
    `prix_initial` int UNSIGNED NOT NULL DEFAULT '0' COMMENT 'prix de référence en centimes',
    `stock` int NOT NULL DEFAULT '0',
    `stock_veille` int NOT NULL DEFAULT '0',
    `image` varchar(100) DEFAULT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `colonie__evenements`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `colonie__evenements` (
    `id` int NOT NULL,
    `createur_id` int DEFAULT NULL,
    `titre` varchar(100) NOT NULL,
    `type_evenement` varchar(50) NOT NULL,
    `date_debut` timestamp NOT NULL,
    `date_fin` timestamp NULL DEFAULT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `colonie__journal`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `colonie__journal` (
    `id` int NOT NULL,
    `user_id` int DEFAULT NULL COMMENT 'NULL pour un événement système (ex. alerte soufre)',
    `message` varchar(255) NOT NULL,
    `date_action` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `colonie__messages_chat`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `colonie__messages_chat` (
    `id` int NOT NULL,
    `auteur_id` int DEFAULT NULL,
    `contenu` varchar(255) NOT NULL,
    `date_envoie` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `colonie__messages_contact`
-- --------------------------------------------------------
--
CREATE TABLE IF NOT EXISTS `colonie__messages_contact` (
    `id` int NOT NULL,
    `nom` varchar(50) NOT NULL,
    `email` varchar(100) NOT NULL,
    `sujet` varchar(50) NOT NULL,
    `contenu` text NOT NULL,
    `date_envoi` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `ouvert` tinyint(1) NOT NULL DEFAULT 0
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `colonie__notes_quart`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `colonie__notes_quart` (
    `id` int NOT NULL,
    `user_id` int NOT NULL,
    `jour` date NOT NULL,
    `quart` varchar(100) NOT NULL,
    `contenu` text NOT NULL,
    `date_modification` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `colonie__releves_soufre`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `colonie__releves_soufre` (
    `id` int NOT NULL,
    `taux` double NOT NULL COMMENT 'pourcentage de 0 à 100',
    `date_releve` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `comptes__code_2fa`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `comptes__code_2fa` (
    `id` int NOT NULL,
    `user_id` int NOT NULL,
    `code` varchar(100) NOT NULL,
    `date_envoie` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `utilise` tinyint(1) NOT NULL DEFAULT '0',
    `tentatives` int NOT NULL DEFAULT '0'
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `comptes__logs_acces`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `comptes__logs_acces` (
    `id` int NOT NULL,
    `user_id` int DEFAULT NULL COMMENT 'NULL si tentative avec un email inconnu',
    `action` varchar(100) NOT NULL COMMENT 'inscription, connexion, déconnexion, 2FA...',
    `succes` tinyint(1) NOT NULL DEFAULT '1' COMMENT '0 = tentative échouée',
    `adress_ip` varchar(255) NOT NULL,
    `user_agent` varchar(255) DEFAULT NULL,
    `details` varchar(255) DEFAULT NULL,
    `date_action` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `comptes__logs_securite`
-- Incidents de sécurité : accès refusé (403), non authentifié / session invalide (401)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `comptes__logs_securite` (
    `id` int NOT NULL,
    `user_id` int DEFAULT NULL COMMENT 'NULL si visiteur non authentifié',
    `type_incident` varchar(50) NOT NULL COMMENT 'NON_AUTHENTIFIE, SESSION_INVALIDE, ACCES_REFUSE',
    `methode` varchar(10) NOT NULL,
    `route` varchar(255) NOT NULL,
    `adress_ip` varchar(255) NOT NULL,
    `details` varchar(255) DEFAULT NULL,
    `date_incident` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `comptes__logs_actions`
-- Journal d'audit des actions du back-office (éditeurs / administrateurs)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `comptes__logs_actions` (
    `id` int NOT NULL,
    `user_id` int DEFAULT NULL COMMENT 'auteur de l''action, NULL si compte supprimé',
    `action` varchar(50) NOT NULL COMMENT 'CREATION, MODIFICATION, SUPPRESSION, CHANGEMENT_ROLE...',
    `entite` varchar(50) NOT NULL COMMENT 'produit, utilisateur, code_promo, commande...',
    `entite_id` int DEFAULT NULL,
    `details` text COMMENT 'JSON décrivant le changement',
    `adress_ip` varchar(255) NOT NULL,
    `date_action` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `boutique__historique_commandes`
-- Historique des changements de statut d'une commande (traçabilité du troc)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `boutique__historique_commandes` (
    `id` int NOT NULL,
    `commande_id` int NOT NULL,
    `user_id` int DEFAULT NULL COMMENT 'auteur du changement, NULL si système',
    `ancien_statut` varchar(50) DEFAULT NULL COMMENT 'NULL à la création de la commande',
    `nouveau_statut` varchar(50) NOT NULL,
    `date_changement` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `comptes__users`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `comptes__users` (
    `id` int NOT NULL,
    `role` varchar(20) NOT NULL DEFAULT 'utilisateur',
    `pseudo` varchar(50) NOT NULL,
    `email` varchar(100) NOT NULL,
    `mdp_hash` varchar(255) NOT NULL,
    `date_creation` date NOT NULL DEFAULT(curdate())
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `comptes__inventaire`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `comptes__inventaire` (
    `user_id` int NOT NULL,
    `produit_id` int NOT NULL,
    `quantite` int NOT NULL DEFAULT '0',
    `date_acquisition` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `comptes__historique_inventaire`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `comptes__historique_inventaire` (
    `id` int NOT NULL,
    `user_id` int NOT NULL,
    `produit_id` int DEFAULT NULL,
    `delta` int NOT NULL,
    `quantite_apres` int NOT NULL,
    `motif` varchar(50) NOT NULL,
    `details` varchar(255) DEFAULT NULL,
    `date_mouvement` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `colonie__sujets_vote`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `colonie__sujets_vote` (
    `id` int NOT NULL,
    `createur_id` int DEFAULT NULL,
    `titre` varchar(100) NOT NULL,
    `description` text,
    `date_creation` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `date_cloture` timestamp NULL DEFAULT NULL,
    `ouvert` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `colonie__options_vote`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `colonie__options_vote` (
    `id` int NOT NULL,
    `sujet_id` int NOT NULL,
    `libelle` varchar(100) NOT NULL,
    `ordre` int NOT NULL DEFAULT '0'
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- --------------------------------------------------------
-- Table structure for table `colonie__votes`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `colonie__votes` (
    `user_id` int NOT NULL,
    `sujet_id` int NOT NULL,
    `option_id` int NOT NULL,
    `date_vote` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

--
-- Indexes for dumped tables
--

ALTER TABLE `boutique__categories`
ADD PRIMARY KEY (`id`),
ADD UNIQUE KEY `uq_categories_nom` (`nom`);

ALTER TABLE `boutique__code_promos`
ADD PRIMARY KEY (`id`),
ADD UNIQUE KEY `uq_code_promos_code` (`code`);

ALTER TABLE `boutique__commandes`
ADD PRIMARY KEY (`id`),
ADD UNIQUE KEY `uq_commandes_facture` (`id_facture`),
ADD UNIQUE KEY `boutique__commandes_stripePaymentIntentId_key` (`stripePaymentIntentId`),
ADD KEY `fk_commandes_user` (`user_id`),
ADD KEY `fk_commandes_code_promo` (`code_promo_id`);

ALTER TABLE `boutique__historique_prix`
ADD PRIMARY KEY (`id`),
ADD KEY `idx_historique_produit_date` (
    `produit_id`,
    `date_changement`
),
ADD KEY `fk_historique_user` (`user_id`);

ALTER TABLE `boutique__lignes_commande`
ADD PRIMARY KEY (`commande_id`, `produit_id`),
ADD KEY `fk_lignes_produit` (`produit_id`);

ALTER TABLE `boutique__like`
ADD PRIMARY KEY (`user_id`, `produit_id`),
ADD KEY `fk_like_produit` (`produit_id`);

ALTER TABLE `boutique__panier`
ADD PRIMARY KEY (`user_id`, `produit_id`),
ADD KEY `fk_panier_produit` (`produit_id`);

ALTER TABLE `boutique__produits`
ADD PRIMARY KEY (`id`),
ADD KEY `fk_produits_categorie` (`id_categorie`);

ALTER TABLE `colonie__evenements`
ADD PRIMARY KEY (`id`),
ADD KEY `idx_evenements_debut` (`date_debut`),
ADD KEY `fk_evenements_createur` (`createur_id`);

ALTER TABLE `colonie__journal`
ADD PRIMARY KEY (`id`),
ADD KEY `idx_journal_date` (`date_action`),
ADD KEY `fk_journal_user` (`user_id`);

ALTER TABLE `colonie__messages_chat`
ADD PRIMARY KEY (`id`),
ADD KEY `idx_chat_date` (`date_envoie`),
ADD KEY `fk_chat_auteur` (`auteur_id`);

ALTER TABLE `colonie__messages_contact` ADD PRIMARY KEY (`id`);

ALTER TABLE `colonie__notes_quart`
ADD PRIMARY KEY (`id`),
ADD UNIQUE KEY `uq_notes_user_jour_quart` (`user_id`, `jour`, `quart`);

ALTER TABLE `colonie__releves_soufre`
ADD PRIMARY KEY (`id`),
ADD KEY `idx_releves_soufre_date` (`date_releve`);

ALTER TABLE `comptes__code_2fa`
ADD PRIMARY KEY (`id`),
ADD KEY `fk_code_2fa_user` (`user_id`);

ALTER TABLE `comptes__logs_acces`
ADD PRIMARY KEY (`id`),
ADD KEY `fk_logs_acces_user` (`user_id`),
ADD KEY `idx_logs_acces_date` (`date_action`);

ALTER TABLE `comptes__logs_securite`
ADD PRIMARY KEY (`id`),
ADD KEY `fk_logs_securite_user` (`user_id`),
ADD KEY `idx_logs_securite_type_date` (
    `type_incident`,
    `date_incident`
);

ALTER TABLE `comptes__logs_actions`
ADD PRIMARY KEY (`id`),
ADD KEY `fk_logs_actions_user` (`user_id`),
ADD KEY `idx_logs_actions_entite` (`entite`, `entite_id`),
ADD KEY `idx_logs_actions_date` (`date_action`);

ALTER TABLE `boutique__historique_commandes`
ADD PRIMARY KEY (`id`),
ADD KEY `idx_hist_commandes_commande_date` (
    `commande_id`,
    `date_changement`
),
ADD KEY `fk_hist_commandes_user` (`user_id`);

ALTER TABLE `comptes__users`
ADD PRIMARY KEY (`id`),
ADD UNIQUE KEY `uq_users_email` (`email`),
ADD UNIQUE KEY `uq_users_pseudo` (`pseudo`);

ALTER TABLE `comptes__inventaire`
ADD PRIMARY KEY (`user_id`, `produit_id`),
ADD KEY `fk_inventaire_produit` (`produit_id`);

ALTER TABLE `comptes__historique_inventaire`
ADD PRIMARY KEY (`id`),
ADD KEY `idx_hist_inventaire_user_date` (`user_id`, `date_mouvement`),
ADD KEY `fk_hist_inventaire_produit` (`produit_id`);

ALTER TABLE `colonie__sujets_vote`
ADD PRIMARY KEY (`id`),
ADD KEY `fk_sujets_vote_createur` (`createur_id`),
ADD KEY `idx_sujets_vote_date` (`date_creation`);

ALTER TABLE `colonie__options_vote`
ADD PRIMARY KEY (`id`),
ADD UNIQUE KEY `uq_options_vote_sujet_libelle` (`sujet_id`, `libelle`);

ALTER TABLE `colonie__votes`
ADD PRIMARY KEY (`user_id`, `sujet_id`),
ADD KEY `fk_votes_sujet` (`sujet_id`),
ADD KEY `fk_votes_option` (`option_id`);

--
-- AUTO_INCREMENT for dumped tables
--

ALTER TABLE `boutique__categories`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `boutique__code_promos`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `boutique__commandes`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `boutique__historique_prix`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `boutique__produits`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `colonie__evenements`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `colonie__journal`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `colonie__messages_chat`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `colonie__messages_contact`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `colonie__notes_quart`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `colonie__releves_soufre`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `comptes__code_2fa`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `comptes__logs_acces`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `comptes__logs_securite`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `comptes__logs_actions`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `boutique__historique_commandes`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `comptes__users`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `comptes__historique_inventaire`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `colonie__sujets_vote`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

ALTER TABLE `colonie__options_vote`
MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

ALTER TABLE `boutique__commandes`
ADD CONSTRAINT `fk_commandes_code_promo` FOREIGN KEY (`code_promo_id`) REFERENCES `boutique__code_promos` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
ADD CONSTRAINT `fk_commandes_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `boutique__historique_prix`
ADD CONSTRAINT `fk_historique_produit` FOREIGN KEY (`produit_id`) REFERENCES `boutique__produits` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT `fk_historique_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `boutique__lignes_commande`
ADD CONSTRAINT `fk_lignes_commande` FOREIGN KEY (`commande_id`) REFERENCES `boutique__commandes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT `fk_lignes_produit` FOREIGN KEY (`produit_id`) REFERENCES `boutique__produits` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `boutique__like`
ADD CONSTRAINT `fk_like_produit` FOREIGN KEY (`produit_id`) REFERENCES `boutique__produits` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT `fk_like_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `boutique__panier`
ADD CONSTRAINT `fk_panier_produit` FOREIGN KEY (`produit_id`) REFERENCES `boutique__produits` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT `fk_panier_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `boutique__produits`
ADD CONSTRAINT `fk_produits_categorie` FOREIGN KEY (`id_categorie`) REFERENCES `boutique__categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `colonie__evenements`
ADD CONSTRAINT `fk_evenements_createur` FOREIGN KEY (`createur_id`) REFERENCES `comptes__users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `colonie__journal`
ADD CONSTRAINT `fk_journal_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `colonie__messages_chat`
ADD CONSTRAINT `fk_chat_auteur` FOREIGN KEY (`auteur_id`) REFERENCES `comptes__users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `colonie__notes_quart`
ADD CONSTRAINT `fk_notes_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `comptes__code_2fa`
ADD CONSTRAINT `fk_code_2fa_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `comptes__logs_acces`
ADD CONSTRAINT `fk_logs_acces_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `comptes__logs_securite`
ADD CONSTRAINT `fk_logs_securite_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `comptes__logs_actions`
ADD CONSTRAINT `fk_logs_actions_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `boutique__historique_commandes`
ADD CONSTRAINT `fk_hist_commandes_commande` FOREIGN KEY (`commande_id`) REFERENCES `boutique__commandes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT `fk_hist_commandes_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `comptes__inventaire`
ADD CONSTRAINT `fk_inventaire_produit` FOREIGN KEY (`produit_id`) REFERENCES `boutique__produits` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT `fk_inventaire_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `comptes__historique_inventaire`
ADD CONSTRAINT `fk_hist_inventaire_produit` FOREIGN KEY (`produit_id`) REFERENCES `boutique__produits` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
ADD CONSTRAINT `fk_hist_inventaire_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `colonie__sujets_vote`
ADD CONSTRAINT `fk_sujets_vote_createur` FOREIGN KEY (`createur_id`) REFERENCES `comptes__users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `colonie__options_vote`
ADD CONSTRAINT `fk_options_vote_sujet` FOREIGN KEY (`sujet_id`) REFERENCES `colonie__sujets_vote` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `colonie__votes`
ADD CONSTRAINT `fk_votes_option` FOREIGN KEY (`option_id`) REFERENCES `colonie__options_vote` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT `fk_votes_sujet` FOREIGN KEY (`sujet_id`) REFERENCES `colonie__sujets_vote` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
ADD CONSTRAINT `fk_votes_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */
;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */
;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */
;