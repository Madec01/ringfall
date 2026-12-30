# Les effigies · fabrication 8.9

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
| Chevalier | 9 580 | 20 924 | 94 302 |
| Gardien | 6 192 | 12 888 | 71 070 |
| Squelette | 5 814 | 10 088 | 28 038 |
| Gobelin | 6 072 | 10 890 | 29 930 |
| Nox | 3 674 | 7 214 | 21 578 |

Le haut, le milieu et le bas de la cape sont reliés par trois os pondérés. Deux ressorts amortis ajoutent une réponse au mouvement du torse dans le moteur. L’échantillonnage des autres articulations continue à suivre l’horloge du combat. Les gestes ont des poses clés à 60 images par seconde avec interpolation, la cadence du rendu dépend de l’appareil.

Pour reproduire les contrôles, exécuter `npm test` puis `npm run build`, servir dist sur le port 3575 et lancer `node v4/effigies83.mjs` avec Chromium. Le script capture les cinq modèles et le gros plan. `STUDIO=1 OFFLINE=1 WIDTH=412 node v4/convergence.mjs` vérifie la manipulation tactile, la reprise et la résolution du combat.

Les totaux incluent les pièces interchangeables du chevalier. Les variantes sont pilotées par les os du modèle via `v4/gear85.js`. Les fichiers Blender contiennent les variantes superposées sur leur point d’ancrage. Masquer les groupes inutilisés pour isoler un équipement. Le jeu effectue ce choix automatiquement. Les deux insignes sont générés en jeu à partir des tracés des runes équipées.

La mâchoire du Gobelin, de Nox et du Squelette est articulée par l’os Jaw. Le mouvement des épaules, des poignets et de la tête suit le souffle avec un léger décalage. Les reflets peints sur les métaux sont intégrés aux couleurs des sommets.
