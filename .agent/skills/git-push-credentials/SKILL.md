---
name: git-push-credentials
description: Règle obligatoire pour git push et opérations GitHub — toujours utiliser les identifiants de l'utilisateur et fournir les commandes en cas d'absence d'accès.
---

# Identifiants lors des push Git et opérations GitHub

## Règle obligatoire
- Lors de tout `git push`, création/merge de PR ou commande `gh`, **toujours utiliser uniquement les identifiants Git / GitHub déjà configurés de l'utilisateur** (configuration locale/système de l'utilisateur).
- **Ne jamais utiliser de token personnel de l'agent**, ni un autre compte, ni contourner un refus d'accès ou une protection de branche.

## En cas d'absence d'accès ou d'erreur d'authentification
Si le push ou la commande échoue faute de droits (`Permission denied`, `403`, token absent/expiré, branche protégée, etc.) :
1. **S'arrêter immédiatement** sans tenter de contournement.
2. Expliquer brièvement la raison du blocage à l'utilisateur.
3. **Fournir les commandes exactes** prêtes à copier-coller pour que l'utilisateur puisse exécuter le push ou ouvrir la PR lui-même avec ses propres identifiants :
   ```bash
   git add <fichiers>
   git commit -m "<type>(<portée>): <message>"
   git push -u origin <branche>
   ```
