# RINGFALL · Les anneaux du destin

Jeu tactique en français de MaDeC Games. Les deux camps partagent les mêmes trois couronnes. Tourner l’une d’elles modifie jusqu’à trois intentions en un seul geste.

[**Jouer sur GitHub Pages**](https://madec01.github.io/ringfall/) · [Téléchargements](https://github.com/Madec01/ringfall/releases/latest) · [Crédits](CREDITS.md) · [Feuille de route](ROADMAP.md)

<img src="screenshots/home.png" alt="Accueil de Ringfall" width="225"> <img src="screenshots/crypte.png" alt="Marteau de zone" width="225"> <img src="screenshots/horlogerie.png" alt="Le Pendule dans l’Horlogerie interdite" width="225">

## Premier tour

Choisissez **Combat libre**, puis **Entrer dans la Crypte**. Glissez sur l’anneau extérieur ou utilisez les flèches. Touchez le nom entre les flèches pour passer à la couronne suivante. Un cran coûte un point d’action.

Pour neutraliser le squelette en deux gestes, tournez Action d’un cran antihoraire puis Propriété d’un cran horaire. Vous obtenez le marteau de zone et envoyez le squelette sur Vide. Il vous reste 1 PA.

Le losange indique votre cible. Touchez l’autre ennemi pour le viser. Maintenez une intention pour lire les calculs. La partie sombre de la barre indique les pertes prévues. Le héros joue en premier. Une figurine éliminée perd son action. Annuler rend les PA de la dernière manipulation. Résoudre engage le tour, un second appui accélère.

## Collection et expéditions

<img src="screenshots/codex.png" alt="Collection" width="225"> <img src="screenshots/ringpack.png" alt="Coffret" width="225"> <img src="screenshots/atelier.png" alt="Atelier" width="225">

- Le Codex réunit deux séries de 60 cartes. Vous commencez avec 16 cartes et trois decks modifiables de 12 cartes. Touchez une carte de la réserve pour en remplacer une. La main propose quatre cartes, une seule peut être jouée par tour.
- Chaque niveau donne un Ringpack de trois cartes. La première est rare ou supérieure. Une légendaire devient certaine au quinzième coffret consécutif sans légendaire. Les doublons rapportent de l’ambre, dépensé dans le Codex ou l’atelier. Aucun achat en argent réel.
- L’expédition comporte quatre combats et trois haltes. Les améliorations et l’or expirent à la fin de la tentative. Le deck de l’expédition est une copie. Les cartes, l’équipement, le profil et l’ambre restent acquis.
- Cinq archétypes, trois difficultés et six plateaux. Le défi quotidien utilise le même chevalier, le même deck et une graine commune par jour UTC. Sa première victoire complète rapporte 30 XP supplémentaires.
- Le journal, la pioche et le détail du terrain sont dans le guide en combat. Le titre au centre permet de revenir au menu.

## Installation et sauvegarde

Dans Chrome Android, ouvrez le jeu en HTTPS puis choisissez Installer l’application ou Ajouter à l’écran d’accueil. Laissez le premier téléchargement se terminer avant de couper le réseau. Fermez toutes les fenêtres du jeu puis rouvrez-les pour activer une mise à jour. Pour récupérer une ancienne partie, conservez vos données de site.

Le navigateur conserve la partie et les réglages localement. Touchez votre nom puis **Exporter** pour transférer le profil en JSON. L’import remplace le profil et la partie locale après confirmation. Il crée une copie du profil précédent. Les combats en cours restent propres à l’appareil d’origine. Aucun serveur de compte.

## Développement

Node.js 22 ou 24, npm, WebGL 2. Dans le répertoire du projet, exécutez

```sh
npm ci
npm test
npm run build
python3 -m http.server 3000 --directory dist
```

Ouvrez http://localhost:3000/. Pour vérifier une expédition complète, exécutez dans un deuxième terminal `node browser.test.mjs` avec Chromium. CHROME permet de choisir son exécutable. URL change la cible du test et SHOTS désigne le répertoire de captures. Le script utilise un profil de navigateur temporaire. `npm run standalone` génère Ringfall.html avec les ressources intégrées.

Le workflow Pages publie dist à chaque mise à jour de main. Un tag vX.Y.Z lance la création d’une version téléchargeable.

## Architecture

- rules.js, effects.js, data.js, cards.js et boards.js calculent les actions, réactions et effets de terrain. Le résultat et la prévisualisation partagent la chronologie de resolve.
- main.js pilote les gestes, la résolution et les instantanés. save.js gère le stockage et le transfert. La partie et les récompenses sont enregistrées ensemble avant les animations.
- journey.js gère le profil et les expéditions. hall.js et codex.js présentent les menus, les decks, la fabrication et les coffrets.
- wheel.js, figures.js, scene.js et workshop.js construisent et animent les objets 3D. Les décors sont des illustrations fixes. audio.js synthétise les bruitages et les ambiances.
- build.js, standalone.js et sw.js assemblent la PWA et sa déclinaison autonome.
