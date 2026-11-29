# Maths 6e : spec v0.1

Statut : brouillon à valider. Projet personnel, non productisé.

## 1. Objectif

Une application de maths pour une élève de 6e, installée sur son iPhone 11, qui la fait progresser sur le programme officiel en jouant. Elle fait grandir un compagnon en réussissant des exercices, et la difficulté s'ajuste seule à ce qu'elle sait vraiment faire.

Le vocabulaire du domaine fait foi dans [GLOSSARY.md](../GLOSSARY.md).

Critère de réussite de l'ensemble : elle y revient d'elle-même plusieurs fois par semaine, et l'écran parent montre des compétences qui passent de « fragile » à « maîtrisée ».

## 2. Décisions prises

| Sujet | Décision |
|---|---|
| Plateforme | PWA installée sur l'écran d'accueil (Safari, « Sur l'écran d'accueil »), hors ligne. Ni compte Apple payant ni Xcode. |
| Hébergement | GitHub Pages sur le compte GitHub personnel, déploiement à chaque push sur `main`. |
| Code | `~/dev/perso/maths-6e`, dépôt git personnel. |
| Ressort de jeu | Un compagnon à faire grandir, choisi parmi trois au premier lancement. |
| Contenu | Quatre domaines : calcul mental et opérations, nombres décimaux, fractions, géométrie et mesures. |
| Difficulté | Entièrement adaptative : ni maîtrise ni difficulté ne sont affichées à l'élève. |
| Parties | Série courte sans chrono, plus un défi chrono optionnel par domaine. |
| Parent | Écran de suivi simple, protégé par un code, données sur l'appareil. |
| Identité | Aucun prénom : l'app s'adresse à elle par le nom qu'elle donne à son compagnon. |
| Point de départ | Toutes les difficultés sont présentes : un test de positionnement court ouvre l'app. |

## 3. Source du référentiel

Programme de mathématiques du cycle 3, arrêté du 10 avril 2025 (BO n° 16 du 17 avril 2025), applicable en 6e depuis la rentrée 2025.

Le texte du BO n'a pas pu être lu directement : le site bloque l'accès automatisé. Le découpage ci-dessous vient de la **progression 6e 2025 de l'académie de Bordeaux** (progression détaillée, progression des automatismes, fiche des nouveautés), qui reprend les capacités du programme mot pour mot. À confirmer contre le BO avant la tranche 4. Fichiers : <https://ent2d.ac-bordeaux.fr/disciplines/mathematiques/?p=10993>.

Deux points du programme orientent la conception :
- **Les automatismes** (faits et procédures disponibles immédiatement) sont travaillés toute l'année et portent sur des acquis du cours moyen : c'est la matière idéale du calcul mental chronométré.
- **Pas de calculatrice** au quotidien en cycle 3 : l'app n'en propose pas.

## 4. Référentiel de compétences

Chaque compétence a un identifiant stable, un domaine, une période indicative (P1 à P5 de l'année) et un ou plusieurs générateurs d'exercices. Les prérequis forment un graphe : une compétence ne sort qu'une fois ses prérequis en cours d'acquisition.

### 4.1 Calcul mental et opérations (`CAL`)

| Id | Compétence | Période |
|---|---|---|
| CAL-01 | Tables d'addition, compléments à 10 et à 100 | P1 |
| CAL-02 | Tables de multiplication, directes et à trous | P1 |
| CAL-03 | Ajouter ou soustraire 9, 19, 99… | P1 |
| CAL-04 | Double, triple, moitié, tiers, quart d'un entier | P1 |
| CAL-05 | « 4 fois plus », « 5 fois moins » : choisir multiplication ou division | P1 |
| CAL-06 | Multiples et diviseurs ; divisibilité par 2, 5 et 10 | P1 |
| CAL-07 | Lire, écrire, comparer les grands entiers jusqu'aux milliards | P1 |
| CAL-08 | Multiplier un entier par 10, 100, 1 000 | P1 |
| CAL-09 | Calcul astucieux (commutativité, associativité, distributivité : 12 × 17) | P2 |
| CAL-10 | Priorités opératoires et parenthèses | P2 |
| CAL-11 | Division euclidienne par un entier inférieur à 100 | P3 |
| CAL-12 | Problèmes à une étape, additifs ou multiplicatifs | P1 à P5 |
| CAL-13 | Pré-algèbre : schéma en barres, balance, suite évolutive | P2 |

### 4.2 Nombres décimaux (`DEC`)

| Id | Compétence | Période |
|---|---|---|
| DEC-01 | Valeur d'un chiffre selon sa position | P2 |
| DEC-02 | Fraction décimale vers écriture décimale et inversement (4,107 = 4 + 1/10 + 7/1000) | P2 |
| DEC-03 | Placer un décimal sur une droite graduée | P2 |
| DEC-04 | Comparer et ranger des décimaux | P2 |
| DEC-05 | Multiplier et diviser par 10, 100, 1 000 | P2 |
| DEC-06 | Multiplier par 0,1 ; 0,01 ; 0,001 | P2 |
| DEC-07 | Arrondir à l'unité, au dixième, au centième | P2 |
| DEC-08 | Additionner et soustraire des décimaux | P2 |
| DEC-09 | Multiplier deux décimaux (place de la virgule, ordre de grandeur) | P4 |
| DEC-10 | Diviser un décimal par un entier inférieur à 10 | P4 |
| DEC-11 | Écritures usuelles : 1/4 = 0,25 ; 1/2 = 0,5 ; 3/4 = 0,75 ; 3/2 = 1,5 ; 5/2 = 2,5 | P2 |

### 4.3 Fractions (`FRA`)

| Id | Compétence | Période |
|---|---|---|
| FRA-01 | Reconnaître une fraction sur une représentation (aire, bande) | P1 |
| FRA-02 | Relations entre 1/4, 1/2, 3/4 et 1 (égalités à trou) | P1 |
| FRA-03 | Placer une fraction sur une demi-droite graduée | P1 |
| FRA-04 | Nombre mixte ↔ fraction ; encadrer entre deux entiers | P1 |
| FRA-05 | Comparer des fractions (même dénominateur, même numérateur, à 1) | P1 |
| FRA-06 | Fractions égales, simplifier | P4 |
| FRA-07 | Additionner, soustraire (dénominateurs égaux, multiples, cas simples) | P1, P4 |
| FRA-08 | Fraction d'une quantité (3/4 de 12 œufs) | P2 |
| FRA-09 | Multiplier une fraction par un entier | P4 |
| FRA-10 | Fraction-quotient : 1/3 n'est pas décimal, 0,33 en est l'arrondi | P4 |
| FRA-11 | Proportion et pourcentage simple (25 % = 1/4) | P5 |

### 4.4 Géométrie et mesures (`GEO`)

Limité à ce qui se joue au doigt sur un écran de téléphone. Les constructions au compas et à l'équerre restent sur papier.

| Id | Compétence | Période |
|---|---|---|
| GEO-01 | Conversions de longueur (km, m, cm, mm) | P1 |
| GEO-02 | Durées : heures, minutes, secondes ; calculs d'horaires | P3, P4 |
| GEO-03 | Lire l'heure sur un cadran à aiguilles | P4 |
| GEO-04 | Périmètre du carré et du rectangle | P2 |
| GEO-05 | Aire du carré et du rectangle ; aire sur quadrillage | P2 |
| GEO-06 | Distinguer aire et périmètre | P2 |
| GEO-07 | Conversions d'aire | P2 |
| GEO-08 | Longueur du cercle, π ≈ 3,14 | P4 |
| GEO-09 | Reconnaître les solides ; compter les cubes d'un assemblage | P1 |
| GEO-10 | Vocabulaire des angles (aigu, obtus, droit, plat) | P5 |
| GEO-11 | Somme des angles d'un triangle ; triangles isocèle et équilatéral | P5 |
| GEO-12 | Axes de symétrie d'une figure | P3 |
| GEO-13 | Proportionnalité : passage à l'unité, échelles | P5 |

Hors du champ de l'app, même s'ils sont au programme : probabilités, gestion de données et enquête, programmation Scratch, constructions instrumentées. Ils pourront venir plus tard.

## 5. Formes d'exercices

L'app ne génère pas les exercices à la main : chaque compétence a un ou plusieurs **générateurs** paramétrés par une difficulté de 1 à 3, qui produisent un énoncé, la bonne réponse, une correction expliquée et, pour les QCM, des distracteurs tirés des erreurs fréquentes (virgule mal placée, 0,5 + 0,25 = 0,30, etc.).

Formes de réponse, toutes pensées pour le pouce :
- **Pavé numérique intégré** (chiffres, virgule, barre de fraction), jamais le clavier iOS.
- **QCM** à deux, trois ou quatre choix.
- **Droite graduée** : toucher l'endroit où se place le nombre.
- **Ranger** : faire glisser des étiquettes dans l'ordre.
- **Bande ou disque fractionné** : toucher les parts à colorier.
- **Vrai ou faux** rapide, réservé au défi chronométré.

Une erreur affiche la correction expliquée en une ou deux étapes, puis la même compétence revient un peu plus tard dans la même série sous une autre forme (une reprise).

## 6. Moteur adaptatif

Pour chaque compétence, l'app tient :
- une **maîtrise** de 0 à 100, qui monte avec les réussites et descend avec les erreurs, plus fortement à difficulté élevée ;
- la **difficulté courante** (1 à 3), qui monte après trois réussites de suite et descend après deux erreurs ;
- la **date de dernière révision**, pour la répétition espacée.

Statuts affichés au parent : *non vue* (aucune tentative), *fragile* (moins de 40), *en cours* (40 à 79), *maîtrisée* (80 et plus, à difficulté 3).

Une série de 10 exercices se compose ainsi :
- environ 6 sur des compétences *fragiles* ou *en cours* dont les prérequis sont acquis ;
- environ 2 sur ses compétences les plus faibles ;
- environ 2 en révision d'une compétence *maîtrisée* non vue depuis longtemps (une compétence maîtrisée qui échoue redescend).

L'enchaînement mélange les domaines, sans jamais deux exercices identiques de suite. Les règles exactes (incréments, seuils) sont des constantes réglables, à ajuster après une semaine d'usage réel.

**Test de positionnement** : au premier lancement, 12 à 15 questions rapides réparties sur les quatre domaines, présentées comme l'éclosion du compagnon (chaque bonne réponse fait craquer l'œuf, une erreur ne fait jamais reculer). Il fixe la maîtrise de départ des compétences sondées et de leurs prérequis.

## 7. Le compagnon

- **Choix au départ** parmi trois compagnons. Elle lui donne un nom.
- **Cinq stades** d'évolution par compagnon (œuf, bébé, jeune, adulte, forme ultime), dessinés en SVG.
- **Deux monnaies** :
  - l'**énergie** (points gagnés à chaque bonne réponse, bonus de série) fait avancer la barre d'évolution ;
  - les **étoiles**, gagnées quand une compétence devient *maîtrisée*, débloquent des accessoires (chapeau, couleur, décor).
- Une évolution de stade exige à la fois de l'énergie et un nombre de compétences maîtrisées : on ne fait pas évoluer le compagnon en répétant ce qu'on sait déjà.
- **Jamais de punition** : le compagnon ne dépérit pas, ne meurt pas, ne boude pas si elle ne joue pas. Au retour après une absence, il est content de la revoir.
- Le compagnon réagit pendant la série (encouragement, petite animation sur une bonne réponse, réconfort neutre sur une erreur).

## 8. Les modes

- **Série** (le mode principal) : 10 exercices, sans chrono, environ 5 à 10 minutes. Récompense et réaction du compagnon à la fin.
- **Défi chrono** (optionnel) : un défi par domaine, 60 secondes sur les automatismes de ce domaine déjà rencontrés, le plus de bonnes réponses possible. Chaque défi a son record, et les combos récompensent les séries de bonnes réponses. Tant que seul le calcul existe (tranche 1), il n'y a qu'un défi. Les erreurs du défi comptent peu dans la maîtrise, pour que la vitesse ne pénalise pas l'apprentissage.

## 9. L'écran parent

Accessible par un appui long sur un coin de l'écran d'accueil, puis un code à 4 chiffres choisi au premier lancement.

Il montre, tout sur l'appareil :
- le statut de chaque compétence par domaine (non vue, fragile, en cours, maîtrisée) ;
- le temps passé et le nombre de séries sur les 7 et 30 derniers jours ;
- les compétences qui coincent (taux d'erreur élevé sur les dernières tentatives) ;
- l'export et l'import d'une sauvegarde (fichier JSON), pour ne rien perdre en cas de changement de téléphone.

## 10. Technique

- **Vite + React + TypeScript**, styles en CSS simple.
- **PWA** par `vite-plugin-pwa` : manifeste, icône, service worker en précache, fonctionnement entièrement hors ligne après la première ouverture.
- **Stockage** en IndexedDB (petite surcouche maison ou `idb`), et demande de stockage persistant (`navigator.storage.persist`).
- **Générateurs d'exercices** en fonctions pures, déterministes à graine donnée : testables par Vitest, et rejouables pour reproduire un bug.
- **Aucune dépendance réseau** à l'usage, aucun suivi, aucune analyse d'audience, aucune donnée qui quitte l'iPhone.
- Affichage pensé pour l'iPhone 11 (414 × 896 points) en portrait, zones de toucher d'au moins 44 points, prise en compte de l'encoche (`safe-area-inset`).
- Déploiement sur GitHub Pages par GitHub Actions.

## 11. Tranches

Chaque tranche se livre installable sur l'iPhone et utilisable seule.

1. **Socle et calcul mental** : structure de l'app, PWA installable, stockage, moteur adaptatif, choix et nom du compagnon (stades 1 à 3), série de 10, défi chrono, compétences CAL-01 à CAL-08, déploiement GitHub Pages.
2. **Décimaux et écran parent** : compétences DEC, droite graduée, rangement par glisser, écran parent avec code, export et import, un défi chrono par domaine avec son propre record.
3. **Fractions** : compétences FRA, bandes et disques fractionnés, saisie de fraction au pavé, stades 4 et 5 du compagnon, accessoires.
4. **Géométrie et mesures** : compétences GEO, figures SVG, cadran d'horloge. Vérification du référentiel contre le BO.
5. **Test de positionnement et compléments** : diagnostic d'éclosion sur les quatre domaines, CAL-09 à CAL-13, réglage des constantes après usage réel.

Le test de positionnement arrive en dernier volontairement : il n'a de sens que quand les quatre domaines existent. En attendant, chaque compétence part de la difficulté 1 et monte vite.

### Critères d'acceptation de la tranche 1

- L'app s'installe depuis Safari sur l'iPhone 11, s'ouvre en plein écran, et fonctionne en mode avion.
- Au premier lancement, elle choisit un compagnon parmi trois et lui donne un nom ; les deux sont retrouvés après fermeture et réouverture.
- Une série propose 10 exercices tirés des compétences CAL-01 à CAL-08, au pavé numérique intégré et en QCM.
- Une erreur affiche la correction, et la compétence revient plus tard dans la série.
- Après trois réussites de suite sur une compétence, sa difficulté monte (vérifié par un test).
- Le défi chrono du calcul dure 60 secondes et enregistre son record.
- Le compagnon passe du stade 1 au stade 3 avec l'énergie et les compétences maîtrisées.
- Chaque générateur a des tests : la réponse attendue est juste sur 1 000 tirages, et aucun énoncé ne sort des bornes de sa difficulté.
- Un push sur `main` déploie l'app sur GitHub Pages.

## 12. Décisions complémentaires

- **Compagnons** : animaux au rendu réaliste, en SVG. Une planche de candidats est proposée, et le choix des trois se fait avec elle.
- **Son** : effets courts (bonne réponse, évolution, record), générés en Web Audio, coupables par un bouton.
- **Rythme** : la série du jour, un objectif doux. La première série menée jusqu'au bout dans la journée donne un petit bonus d'énergie au compagnon ; une série interrompue ne compte pas ; un jour sauté ne fait rien perdre et n'affiche aucun compteur cassé.
- **Étoiles et évolution** : une étoile récompense la première maîtrise d'une compétence, une seule fois, même si la compétence est perdue puis regagnée. L'évolution, elle, compte les compétences maîtrisées à l'instant présent : une compétence retombée en cours ne compte plus pour le stade suivant, mais un stade atteint ne se perd jamais.

## 13. Questions ouvertes

- **Nom de l'app** : à choisir, idéalement avec elle.
