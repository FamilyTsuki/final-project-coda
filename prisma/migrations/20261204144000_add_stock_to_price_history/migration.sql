ALTER TABLE `boutique__historique_prix`
  ADD COLUMN `ancien_stock` INT NOT NULL DEFAULT 0,
  ADD COLUMN `nouveau_stock` INT NOT NULL DEFAULT 0;
