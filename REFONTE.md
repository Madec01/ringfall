# RINGFALL 3.4.0 · L’écran de combat

La Crypte au premier tour, sous Chromium avec écran tactile simulé. Chaque paire conserve les mêmes dimensions et les mêmes actions initiales. Le tirage du prochain événement peut varier entre les parties. Ouvrir les images pour voir leur taille réelle.

| Écran | 3.3.0 | 3.4.0 |
|---|---|---|
| 320x568 | <img src="screenshots/v34/avant320.png" width="245" alt="Avant 320x568"> | <img src="screenshots/v34/crypte320.png" width="245" alt="Après 320x568"> |
| 360x800 | <img src="screenshots/v34/avant360.png" width="245" alt="Avant 360x800"> | <img src="screenshots/v34/crypte360.png" width="245" alt="Après 360x800"> |
| 393x852 | <img src="screenshots/v34/avant393.png" width="245" alt="Avant 393x852"> | <img src="screenshots/v34/crypte393.png" width="245" alt="Après 393x852"> |
| 412x915 | <img src="screenshots/v34/avant412.png" width="245" alt="Avant 412x915"> | <img src="screenshots/v34/crypte412.png" width="245" alt="Après 412x915"> |

## Lire un tour

Le chiffre devant chaque nom donne la priorité. Sous les PV, les symboles indiquent l’action, l’élément et la propriété. Touchez la figurine pour consulter le détail et examiner la miniature en 3D. Sur les écrans courts, la main privilégie l’illustration, le coût et la cible. La fiche conserve le bouton de confirmation à portée de pouce.

<img src="screenshots/v34/card320.png" alt="Brèche" width="220"> <img src="screenshots/v34/compare.png" alt="Choix de rotation" width="220"> <img src="screenshots/v34/prediction.png" alt="Prévision de la Fracture" width="220">

Les figurines sont générées et articulées avec Three.js. Rendu des modèles de la Crypte hors interface de combat.

![Figurines](screenshots/v34/figurines.png)

## Vérification

Sur les six royaumes, 30 graines par royaume ont donné 1 580 résolutions identiques, avec vérification des cartes, des rotations et des récompenses. La comparaison part des mêmes états et ne mesure pas la difficulté pour un joueur humain. Pour la reproduire depuis le dépôt avec les dépendances installées, exécuter dans un terminal Bash

```sh
reference=$(mktemp -d)
git archive 9cc5387 | tar -x -C "$reference"
node parity.mjs "$reference"
npm test
```

Après compilation, servir dist sur le port 3000 et lancer les scénarios tactiles avec Chromium et Playwright.

```sh
node alignment.browser.mjs
node drag.test.mjs
node events.browser.mjs
node browser.test.mjs
node pwa.test.mjs
```

Ces simulations ne mesurent pas la fluidité sur GPU Android.
