# Final Project Coda

Dépôt du projet d'équipe.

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

## CI — GitHub Actions

Le workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) tourne automatiquement sur chaque push sur `main` et sur chaque Pull Request.
