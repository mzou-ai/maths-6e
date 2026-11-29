# PWA plutôt qu'app native

L'app vise un seul iPhone, sans compte Apple Developer payant. Une app native SwiftUI installée avec un Apple ID gratuit expire tous les 7 jours et doit être re-signée depuis Xcode sur le Mac, faute de quoi elle ne s'ouvre plus. Nous avons donc choisi une PWA installée sur l'écran d'accueil depuis Safari et hébergée sur GitHub Pages : elle n'expire jamais, fonctionne hors ligne, se met à jour seule et ne coûte rien.

## Options écartées

- **Native avec Apple ID gratuit** : réinstallation hebdomadaire au câble ; si l'app est supprimée pour la « réparer », la progression est perdue.
- **Native avec compte payant (99 € par an)** : installation valable un an ou TestFlight (90 jours par version), sauvegarde iCloud possible ; écartée pour le coût récurrent, alors que la PWA couvre le besoin.

## Conséquences

- La progression vit dans le stockage de Safari sur l'iPhone, sans copie ailleurs : l'export et l'import de sauvegarde (écran parent) sont la seule protection contre la perte du téléphone.
- GitHub Pages gratuit impose un dépôt public : le code ne contient aucune donnée personnelle, et la progression ne quitte jamais l'appareil.
- Animations, son et saisie passent par le web (SVG, Web Audio, pavé numérique intégré) : pas d'accès aux API iOS natives.
- Revenir à une app native plus tard réécrit l'interface, mais le moteur (générateurs, maîtrise, progression) est en TypeScript pur : il se reprend tel quel avec React Native, mais pas avec SwiftUI.
