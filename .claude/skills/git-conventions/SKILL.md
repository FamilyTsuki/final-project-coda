---
name: git-conventions
description: Conventions Git, nommage des branches, format des commits, Pull Requests et versioning automatique du dépôt.
---

# Conventions Git du projet

## Règles générales
- **Ne jamais pousser directement sur `main`** (branche protégée : PR + CI verte + 1 approbation requises).
- Toujours partir d'une branche `main` à jour :
  ```bash
  git switch main
  git pull origin main
  git switch -c feat/ma-fonctionnalite
  ```

## Nommage des branches
- Préfixes : `feat/`, `fix/`, `docs/`, `refactor/`, `chore/` (en minuscules et tirets, ex. `feat/panier-promo`).
- Ou `<id>-<titre-court>` pour une carte précise du GitHub Project (ex. `2.4.3-saisie-code`).

## Messages de commit
Format **Conventional Commits** :
```text
type(portée): description précise (#numéro)
```
- Types autorisés : `feat`, `fix`, `style`, `docs`, `refactor`, `test`, `chore`.
- Pas de message vague (`fix`, `update`, `wip`).

## Pull Requests & Versions automatiques
- Lier l'issue correspondante avec `closes #<numéro>` dans la description de la PR.
- Vérifier qu'aucun fichier `.env` ni marqueur de conflit n'est suivi.
- Préférer **Squash and merge**.
- À chaque merge sur `main`, `.github/workflows/release.yml` incrémente `vMajeur.mineur.correctif` :
  - `BREAKING CHANGE` / `!:` / label `major` → **Majeur** (`+1.0.0`)
  - `feat:` / label `fonctionnalité` ou `minor` → **Mineur** (`+0.1.0`)
  - Autres merges (`fix:`, `docs:`, `refactor:`, `chore:`) → **Correctif** (`+0.0.1`)
