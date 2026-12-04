ALTER TABLE `boutique__produits`
  ADD COLUMN `stock_veille` INT NOT NULL DEFAULT 0;

UPDATE `boutique__produits`
SET `stock_veille` = `stock`;
