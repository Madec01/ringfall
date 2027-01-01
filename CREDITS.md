# RINGFALL · Les anneaux du destin

Jeu original pour MaDeC Games, version 10.5.0.

## Le sceau de MaDeC Games

Monogramme et astrolabe animés en SVG et CSS pour Ringfall. L’ouverture reprend les illustrations home.webp et brumelande97.png, le thème depths.mp3, le souffle de vault.mp3 et les prises de foley.mp3 et foley-86.mp3 déjà intégrées au jeu.

## La vie sur les routes

Les rencontres réutilisent les peintures régionales de Khaatys. Les villageois reprennent les figurines animées du jeu et la diligence reprend la charrette de Cent Saisons 2 créditée ci-dessous. Les effets d’eau et les lucioles sont générés dans [landscape12.js](v4/landscape12.js).

## Les chemins en fleurs

Les générateurs de [countryside.js](v4/countryside.js) sont adaptés de [Cent Saisons 2, src/main.js, révision 8f01250](https://github.com/Madec01/cent-saisons-2/blob/8f01250ca6048a469685e35f86d62c7d86a86705/src/main.js). Bouquets, sous-bois, plantes aquatiques, ruches, grottes, menhirs, charrettes, mobilier et potagers proviennent de la bibliothèque procédurale. Les moutons et canards reprennent les formes de la fonction spawn, regroupées par espèce pour Ringfall. Animations et placement adaptés à la carte hexagonale de Khaatys.

Copyright (c) 2026 Feux de Brume contributors. [Licence MIT intégrale](assets/cent-saisons.txt).

## Les feux du guet

Les quatre scènes locales utilisent les figurines animées de Ringfall, les décors de models74.js adaptés de Cent Saisons 2 (notice dans assets/cent-saisons.txt) et des éléments d’architecture générés dans stage11.js. Les dialogues sont originaux. Les sons de rencontre proviennent de la bibliothèque existante du jeu.

## La piste de Lise

Les six illustrations originales de chapitres réunies dans `assets/chapters10.png` ont été créées pour Ringfall avec le générateur d’images d’OpenAI. Les scènes, textes, décisions et épilogues sont écrits pour Khaatys. Les gardiens réemploient les miniatures et animations du jeu.

## Les souvenirs de Khaatys

Les vignettes du Fanal rouge et des Grèves de cuivre sont dessinées en SVG dans loot89.js. Le Fanal utilise le modèle de lame de Ringfall, avec une couleur émissive liée aux sommets de la lame. Les médaillons réutilisent les gravures originales de Ringfall.

## Le coffre de Lise

La maison de Brumelande est une illustration originale créée avec OpenAI Image Generation pour Ringfall. Le coffre articulé, les pages, les particules et le disque de cuivre sont modélisés en JavaScript avec Three.js dans v4/coffer97.js. Les 60 pages de sort reprennent les illustrations et les identifiants de Ringfall. Le prologue utilise les sons du jeu.

## Fusion des roues

Les deux supports ajourés et leurs incrustations sont générés dans Three.js. Les secteurs utilisent les illustrations originales des huit dalles choisies par le moteur.

## Les Marches vivantes

Le feuillage, les oiseaux, les cerfs, la charrette, le cheval, les détails de village et la mise en scène de la roue sont des créations procédurales originales dans Three.js. Cette version réutilise les modèles, les illustrations et les sons du jeu.

## La vie d’aventurier

Le bivouac utilise les modèles Blender des Marches. La posture assise, le décor forestier, les braises, les flammes et les effets d’intervention sont créés dans Three.js pour Ringfall. Les dialogues reprennent les ponctuations vocales sans paroles existantes.

## Compagnie des Marches

Maëlle et Ysée utilisent des variantes des figurines originales du Gardien et du Chevalier, avec leurs animations Blender et des finitions propres aux alliés. Nox reprend sa figurine des Marches. Les brèves interventions sonores utilisent les voix sans paroles existantes.

## Arsenal d’Orme

Illustrations originales des équipements créées pour Ringfall avec OpenAI Image Generation et regroupées dans `assets/arms89.png`. Marteau solaire modélisé dans Blender par le script `models72/build.py` et intégré aux trois variantes du chevalier.

## Habitants des Marches

Portraits originaux de Maëlle, Orme, Ysée et Silas créés pour Ringfall avec OpenAI Image Generation. La planche assets/visages.png est affichée par cadrage CSS. Les réactions vocales sont issues des sons originaux de la version 8.6.

## Son

- **La route de Brumelande** (72 s, travel.mp3), **La prison de verre** (52 s, depths.mp3) et **Lames croisées** (65 s, battle.mp3). Musiques instrumentales originales créées avec OpenAI Sound pour Ringfall 8.6, converties en MP3 mono avec fondus. Aucun échantillon de musique tierce.
- **Accueil et rencontres** (foley-86.mp3, maelle-86.mp3, voices-86.mp3). Froissements de papier et réactions humaines sans texte générés avec OpenAI Sound. Ces sons suivent les mêmes conditions que les compositions précédentes. La vignette des Marches provient du jeu.

- **La crypte**, 75 secondes. Composition et enregistrement instrumentaux générés ensemble pour ce jeu avec OpenAI Sound. Cordes graves, piano et cloches. Le fichier WAV original a été converti en MP3 à 112 kbit/s avec fondus d’entrée et de sortie. Aucun extrait ni référence musicale tiers. Cette création originale n’est pas présentée comme une piste CC0. [Conditions OpenAI, propriété des sorties](https://openai.com/policies/terms-of-use/).
- **Les cinq sceaux**, 72 secondes, `assets/duel.mp3`. Composition et enregistrement instrumentaux originaux créés ensemble avec OpenAI Sound pour les combats. Cordes rythmiques, cors et percussions. Conversion MP3 à 144 kbit/s et fondus. Le moteur module le volume et le filtre selon le combat.
- **Voûte**, `assets/vault.mp3`, ambiance de crypte créée avec OpenAI Sound. **Mécanismes et armes**, `assets/foley.mp3`, montage de trois bandes originales créées avec OpenAI Sound pour le jeu. Papier, cliquets, chocs de métal et roulement de pierre. Le moteur découpe et superpose les sons à la lecture. Ces nouvelles créations suivent les mêmes conditions OpenAI que le thème du menu.

### Sources examinées et écartées

- [Gothic Piano Atmosphere, Universfield](https://pixabay.com/music/mystery-gothic-piano-atmosphere-148280/) et [Forgotten Crypts, TrenoX8](https://pixabay.com/music/mystery-forgotten-crypts-gothic-dark-fantasy-haunting-316858/) relèvent de la licence Pixabay, distincte de CC0.
- [Frost in the Northern Winter](https://getassetpack.com/asset/oga-frost-in-the-northern-winter) est répertorié sous CC0 par un agrégateur. Les crédits mentionnent The Oracle et Kaiser. La source primaire et les droits des deux composantes n’ont pas pu être confirmés. Aucun fichier de ces œuvres n’est inclus.

## Images et code

Les figurines, la mécanique, les textures du plateau et les glyphes sont construits dans figures.js et wheel.js. Icône vectorielle originale et ornements du jeu dessinés en code. Les illustrations de la crypte et des quatre cartes ont été générées pour ce projet avec OpenAI ImageGen puis converties en WebP.

- [Three.js](https://threejs.org), auteurs de Three.js, licence MIT dans assets/three.txt.
- [Cinzel](https://github.com/google/fonts/tree/main/ofl/cinzel), Natanael Gama, et [Alegreya Sans](https://github.com/google/fonts/tree/main/ofl/alegreyasans), Juan Pablo del Peral et contributeurs, via Fontsource. Licences SIL Open Font License dans assets/cinzel.txt et assets/alegreya-sans.txt.

## Édition 3.0

Illustration d’accueil, coffret, décors des royaumes et huit planches originales de cartes générés avec OpenAI ImageGen pour RINGFALL. Chaque entrée du Codex sélectionne sa propre illustration. Encadrements, animations du verrou, atelier, sculptures des gardiens et personnalisations sont réalisés en code. Les six ambiances sonores sont synthétisées en temps réel sur la même composition originale.

## Édition 6.3

**La scission**, 48 secondes, `assets/scission.mp3`. Composition et enregistrement instrumentaux originaux créés ensemble avec OpenAI Sound pour la seconde phase des combats. Cordes, cuivres et cloches. Ajustement de niveau et fondus sur les extrémités de la boucle. Les sons du mécanisme proviennent de la banque originale du jeu.

## Édition 6.5.1 · Le Sceau

Coffre, astrolabe, chapelle, dos de cartes et animation originale de Ringpack réalisés pour MaDeC Games dans Blender 4.3.2 avec Cycles. Débruitage Open Image Denoise, composition lumineuse et encodage FFmpeg. Les illustrations révélées sont celles de la collection Ringfall.

**Le Sceau**, 7,5 secondes. Musique instrumentale originale de chambre aux timbres acoustiques et bruitages de coffre créés séparément avec OpenAI Sound. Les sons sont générés. Aucun enregistrement de musiciens en studio ni extrait de musique préexistante n’a été utilisé.

## Édition 6.5.3 · Le Sceau à 60 i/s

Nouvelle partition orchestrale originale, mécanisme de verrouillage, ouverture du couvercle et cartes créés avec OpenAI Sound. Mixage et synchronisation des bruitages avec la nouvelle cadence. Musique et bruitages indépendants dans le jeu. Les vues intermédiaires sont calculées par reprojection des rendus sur la géométrie de la scène Blender.

## Les Marches de Cendre · 7.2

Créations originales pour MaDeC Games. Le chevalier, le squelette et le gobelin sont modélisés, armaturés et animés dans Blender avec le générateur [models72/build.py](models72/build.py). Les cinq clips de chaque figurine sont lus et interpolés dans Three.js. Le relief, les constructions, la végétation et les marqueurs sont générés par [terrain72.js](v4/terrain72.js) et [world72.js](v4/world72.js). Ce mode réutilise les pistes et effets de Ringfall.

## La prison de verre · 7.3

Nox, son bâton et sa fiole, la hache et la masse du chevalier ont été créés dans Blender avec [le générateur des figurines](models72/build.py). Les salles, braseros, dalles et gravures sont des géométries originales créées dans [terrain72.js](v4/terrain72.js).

## Les Marches · 7.4

Les générateurs de modèles de [Cent Saisons 2, révision 8f01250](https://github.com/Madec01/cent-saisons-2/blob/8f01250ca6048a469685e35f86d62c7d86a86705/src/main.js) ont été adaptés dans [models74.js](v4/models74.js). Arbres, sous-bois, maisons, tours, ruines et moulin sont construits avec la version de Three.js de Ringfall et regroupés par modèle dans [scenery74.js](v4/scenery74.js).

Copyright (c) 2026 Feux de Brume contributors. [Licence MIT intégrale](assets/cent-saisons.txt), également incluse dans l’édition autonome.
