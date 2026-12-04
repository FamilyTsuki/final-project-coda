# Final Project Coda

Dépôt du projet d'équipe.

🌐 **Site en ligne :** [sandre-pourpre.tsuki-dev.fr](https://sandre-pourpre.tsuki-dev.fr)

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
