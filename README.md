# Maths 6e

Application de maths pour une élève de 6e : une PWA installée sur iPhone, hors ligne, où l'on fait grandir un compagnon en réussissant des exercices adaptés à son niveau. La spec est dans [docs/SPEC.md](docs/SPEC.md).

## Développer

```bash
npm install
npm run dev      # http://localhost:5173, et sur le réseau local pour tester sur l'iPhone
npm test         # générateurs, moteur adaptatif, progression
npm run build
```

`#planche` à la fin de l'adresse affiche tous les compagnons candidats à tous les stades.

## Installer sur l'iPhone

Ouvrir l'adresse GitHub Pages dans Safari, puis Partager, « Sur l'écran d'accueil ». L'app fonctionne ensuite hors ligne et se met à jour seule à chaque déploiement.
