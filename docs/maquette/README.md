# Maquette — page d'accueil

Scène Three.js low-poly : désert en fin de journée, porte de bunker en engrenage, ruines de gratte-ciel dans la brume.

## Lancer

Les modules ES ne se chargent pas en `file://`, il faut un serveur local :

```bash
npx serve docs/maquette
```

Puis ouvrir l'URL affichée. Connexion internet requise (React, htm et Three.js viennent d'un CDN).

## Structure

- `index.html` : import map (React 18, htm, Three.js 0.160)
- `js/components/` : composants React (`App`, `SceneCanvas`)
- `js/scene/config.js` : couleurs, position de la porte, réglages caméra
- `js/scene/` : un fichier par élément (ciel, désert, porte, ruines, brume, sable)
