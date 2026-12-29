# RINGFALL · Les anneaux du destin

MaDeC Games · 1.0.0 · Un combat tactique en français, en WebGL 2.

[Télécharger le jeu autonome](https://github.com/Madec01/ringfall/releases/download/v1.0.0/Ringfall.html) · [Paquet PWA](https://github.com/Madec01/ringfall/releases/download/v1.0.0/ringfall-pwa.zip)

<img src="screenshots/360.png" alt="Début du premier combat" width="270"> <img src="screenshots/combo.png" alt="Marteau de zone et squelette neutralisé" width="270">

## Premier combat

Le chevalier agit en premier, puis le squelette et le gobelin. Le losange sous une intention désigne votre cible. Touchez l’autre ennemi pour changer de cible. Une flèche vers un numéro indique qui reçoit le bouclier. La portion assombrie de la barre rouge annonce les PV qui seront perdus. Maintenez une intention pour lire les calculs.

Faites glisser une couronne dans le sens voulu. Pour les petits écrans, touchez le nom de la couronne entre les flèches pour passer à la suivante. Chaque flèche avance d’un cran. Une carte au maximum par tour. Annuler rend les PA de la dernière manipulation. Résoudre engage le tour, un second appui accélère.

**À essayer au premier tour** — Tournez Action d’un cran antihoraire et Propriété d’un cran horaire. Vous obtenez Marteau de zone et envoyez le squelette sur Vide. Il vous reste 1 PA. Attention à la fatigue des armes répétées et à la malédiction dès le quatrième tour.

Le guide en jeu récapitule les réactions. Les réglages permettent de rejouer ou de changer de configuration.

## Développement

Node.js 22 ou 24, npm, puis dans le répertoire du projet

```sh
npm ci
npm test
npm run build
python3 -m http.server 3000 --directory dist
```

Ouvrez http://localhost:3000/. Pour le test tactile et les parcours complets, lancez dans un deuxième terminal `node browser.test.mjs` avec Chromium installé. La variable CHROME permet de choisir son exécutable. `node capture.mjs` produit les captures avec Chromium sous Linux. `npm run standalone` génère aussi Ringfall.html avec les ressources intégrées.

## Déploiement et installation

Le répertoire dist est servi tel quel en HTTPS. Les chemins relatifs permettent de le placer sous /ringfall/. Le workflow Pages du dépôt s’exécute sur main avec la source GitHub Actions activée dans Pages.

Dans Chrome Android, ouvrez la page en ligne, puis choisissez Installer l’application ou Ajouter à l’écran d’accueil dans le menu. Laissez le premier chargement se terminer avant de couper le réseau. Le fichier autonome fonctionne sans serveur et ne déclenche pas l’installation PWA.

Le service worker conserve une version cohérente du jeu. Après une publication, fermez les onglets et relancez pour activer le nouveau cache. La partie et les volumes sont dans localStorage, indépendants du cache. Les sauvegardes sont propres au navigateur et à l’origine du site. Une partie sur Sites ne migre pas automatiquement vers GitHub Pages.

## Structure

- data.js décrit la rencontre, les glyphes, états, cartes et le guide.
- rules.js contient les transitions pures. resolve produit le prochain état et les instantanés des actions utilisés par intent et par les animations.
- main.js pilote les gestes, le ciblage, les cartes et la chronologie. save.js écrit le tour suivant dès confirmation pour éviter une seconde résolution après interruption.
- wheel.js, figures.js et scene.js construisent et animent le plateau et les miniatures. Le décor de crypte est une illustration fixe en arrière-plan.
- audio.js gère les trois canaux. Les sources et licences figurent dans CREDITS.md.
- build.js assemble le paquet statique avec esbuild et prépare le cache hors connexion.

## Vérification

Dix tests de règles, dont les 512 alignements, les réactions et les trois variantes. Parcours complémentaires dans Chromium avec émulation tactile à 360 × 800 et 412 × 915, rechargement hors réseau après validation, défaite par répétition et victoire par rotations. La cadence sur téléphone physique, les vibrations et la durée de découverte par un nouveau joueur restent à mesurer.
