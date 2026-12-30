# Les effigies · fabrication 8.3

Les cinq fichiers Blender contiennent les modèles de galerie et leur armature. Les douze actions sont accessibles depuis l’éditeur d’actions. Les retouches reproductibles se font dans `build.py`. Relancer avec `--blend` remplace les projets générés, donc conserver à part toute sculpture modifiée à la main.

Depuis la racine du dépôt avec Blender 4.3.2, générer les trois variantes avec les commandes suivantes.

```sh
blender -b -t 4 -P models72/build.py -- --studio --blend
blender -b -t 4 -P models72/build.py -- --battle
blender -b -t 4 -P models72/build.py -- --map
```

Ajouter `--knight` pour fabriquer le chevalier seul. Chaque export GLB utilise des couleurs de sommets, une occlusion ambiante précalculée, des coordonnées UV et des normales lissées par angle. La galerie ajoute des chanfreins et des ornements. La carte utilise une géométrie décimée. Le moteur génère les cartes de rugosité et de relief ainsi que les reflets dans `v4/finish83.js`. Pour retrouver cet éclairage, ouvrir la galerie du jeu.

| Triangles | Marches | Combat | Galerie |
|---|---:|---:|---:|
| Chevalier | 6 732 | 16 632 | 82 126 |
| Gardien | 6 192 | 12 888 | 71 070 |
| Squelette | 5 350 | 9 444 | 26 070 |
| Gobelin | 5 418 | 9 694 | 27 006 |
| Nox | 3 318 | 6 482 | 19 978 |

Le haut, le milieu et le bas de la cape sont reliés par trois os pondérés. Deux ressorts amortis ajoutent une réponse au mouvement du torse dans le moteur. L’échantillonnage des autres articulations continue à suivre l’horloge du combat. Les gestes ont des poses clés à 60 images par seconde avec interpolation, la cadence du rendu dépend de l’appareil.

Pour reproduire les contrôles, exécuter `npm test` puis `npm run build`, servir dist sur le port 3575 et lancer `node v4/effigies83.mjs` avec Chromium. Le script capture les cinq modèles et le gros plan. `STUDIO=1 OFFLINE=1 WIDTH=412 node v4/convergence.mjs` vérifie la manipulation tactile, la reprise et la résolution du combat.
