CREATE TABLE IF NOT EXISTS `colonie__releves_soufre` (
                                                         `id` int NOT NULL AUTO_INCREMENT,
                                                         `taux` double NOT NULL COMMENT 'pourcentage de 0 à 100',
                                                         `date_releve` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (`id`),
    KEY `idx_releves_soufre_date` (`date_releve`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;