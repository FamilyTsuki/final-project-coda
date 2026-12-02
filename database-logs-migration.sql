-- --------------------------------------------------------
-- Migration : tables de logs (à exécuter UNE SEULE FOIS sur une base existante)
-- Une base créée à partir de database.sql contient déjà ces changements.
-- --------------------------------------------------------
USE `final-project`;

-- 1. Logs d'accès : ajout du statut, du user-agent et des détails
ALTER TABLE `comptes__logs_acces`
  ADD COLUMN `succes` tinyint(1) NOT NULL DEFAULT '1' COMMENT '0 = tentative échouée' AFTER `action`,
  ADD COLUMN `user_agent` varchar(255) DEFAULT NULL AFTER `adress_ip`,
  ADD COLUMN `details` varchar(255) DEFAULT NULL AFTER `user_agent`,
  ADD KEY `idx_logs_acces_date` (`date_action`);

-- 2. Incidents de sécurité (401 / 403)
CREATE TABLE IF NOT EXISTS `comptes__logs_securite` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL COMMENT 'NULL si visiteur non authentifié',
  `type_incident` varchar(50) NOT NULL COMMENT 'NON_AUTHENTIFIE, SESSION_INVALIDE, ACCES_REFUSE',
  `methode` varchar(10) NOT NULL,
  `route` varchar(255) NOT NULL,
  `adress_ip` varchar(255) NOT NULL,
  `details` varchar(255) DEFAULT NULL,
  `date_incident` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_logs_securite_user` (`user_id`),
  KEY `idx_logs_securite_type_date` (`type_incident`,`date_incident`),
  CONSTRAINT `fk_logs_securite_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 3. Audit des actions du back-office
CREATE TABLE IF NOT EXISTS `comptes__logs_actions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL COMMENT 'auteur de l''action, NULL si compte supprimé',
  `action` varchar(50) NOT NULL COMMENT 'CREATION, MODIFICATION, SUPPRESSION, CHANGEMENT_ROLE...',
  `entite` varchar(50) NOT NULL COMMENT 'produit, utilisateur, code_promo, commande...',
  `entite_id` int DEFAULT NULL,
  `details` text COMMENT 'JSON décrivant le changement',
  `adress_ip` varchar(255) NOT NULL,
  `date_action` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_logs_actions_user` (`user_id`),
  KEY `idx_logs_actions_entite` (`entite`,`entite_id`),
  KEY `idx_logs_actions_date` (`date_action`),
  CONSTRAINT `fk_logs_actions_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 4. Historique des statuts de commande
CREATE TABLE IF NOT EXISTS `boutique__historique_commandes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `commande_id` int NOT NULL,
  `user_id` int DEFAULT NULL COMMENT 'auteur du changement, NULL si système',
  `ancien_statut` varchar(50) DEFAULT NULL COMMENT 'NULL à la création de la commande',
  `nouveau_statut` varchar(50) NOT NULL,
  `date_changement` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_hist_commandes_commande_date` (`commande_id`,`date_changement`),
  KEY `fk_hist_commandes_user` (`user_id`),
  CONSTRAINT `fk_hist_commandes_commande` FOREIGN KEY (`commande_id`) REFERENCES `boutique__commandes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_hist_commandes_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
