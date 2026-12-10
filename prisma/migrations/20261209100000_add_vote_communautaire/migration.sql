-- Vote communautaire : sujets créés par les administrateurs, options, bulletins.
-- À exécuter une seule fois sur une base existante.

-- Sujets de vote (la question posée par un administrateur)
CREATE TABLE `colonie__sujets_vote` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `createur_id` INT NULL,
    `titre` VARCHAR(100) NOT NULL,
    `description` TEXT NULL,
    `date_creation` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `date_cloture` TIMESTAMP(0) NULL,
    `ouvert` BOOLEAN NOT NULL DEFAULT true,

    INDEX `fk_sujets_vote_createur`(`createur_id`),
    INDEX `idx_sujets_vote_date`(`date_creation`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Options d'un sujet (pas deux libellés identiques dans un même sujet)
CREATE TABLE `colonie__options_vote` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `sujet_id` INT NOT NULL,
    `libelle` VARCHAR(100) NOT NULL,
    `ordre` INT NOT NULL DEFAULT 0,

    UNIQUE INDEX `uq_options_vote_sujet_libelle`(`sujet_id`, `libelle`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Bulletins : la clé primaire (user_id, sujet_id) interdit de voter deux fois sur un sujet
CREATE TABLE `colonie__votes` (
    `user_id` INT NOT NULL,
    `sujet_id` INT NOT NULL,
    `option_id` INT NOT NULL,
    `date_vote` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_votes_sujet`(`sujet_id`),
    INDEX `fk_votes_option`(`option_id`),
    PRIMARY KEY (`user_id`, `sujet_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Clés étrangères
ALTER TABLE `colonie__sujets_vote`
  ADD CONSTRAINT `fk_sujets_vote_createur` FOREIGN KEY (`createur_id`) REFERENCES `comptes__users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `colonie__options_vote`
  ADD CONSTRAINT `fk_options_vote_sujet` FOREIGN KEY (`sujet_id`) REFERENCES `colonie__sujets_vote`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `colonie__votes`
  ADD CONSTRAINT `fk_votes_user` FOREIGN KEY (`user_id`) REFERENCES `comptes__users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_votes_sujet` FOREIGN KEY (`sujet_id`) REFERENCES `colonie__sujets_vote`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_votes_option` FOREIGN KEY (`option_id`) REFERENCES `colonie__options_vote`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
