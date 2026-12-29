# Ringfall 6.3 · Banc d’essai

Reproduction avec `node v4/balance63.mjs` depuis la racine du dépôt. Les valeurs sont des différences moyennes de PV nets à la fin du tour, en retranchant les PV des ennemis à ceux du joueur, par rapport à une résolution témoin. Une valeur négative favorise les ennemis. Les deux résolutions utilisent les mêmes positions et les mêmes choix. Les effets indirects sont comptés séparément dans la colonne « Plateau seul », en pourcentage de tours où les PV nets restent identiques mais la roue, le calendrier, les PM, les recharges, les positions, les états ou la garde changent.

Ces mesures comparent des effets immédiats. Elles ne prédisent ni les victoires ni les choix optimaux du tour suivant. Les situations variées, avec et sans blessures, garde et marques, sont synthétiques. Le tirage des dalles, des archétypes et des positions est reproductible. Les trois premières rencontres sont utilisées sans comportement avancé, afin d’isoler les effets.

## Dalles

Pour chaque dalle, 60 situations par camp et par niveau. La référence est la même dalle neutralisée. Les colonnes adverses indiquent le risque pour le héros lorsque le premier ennemi joue la carte. Les dalles sans amélioration gardent leur valeur initiale.

| Dalle | I | II | III | IV | V | Ennemi I | Ennemi II | Ennemi III | Ennemi IV | Ennemi V | Plateau seul I |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lame de feu | 10.15 | 10.72 | 11.28 | 11.93 | 12.47 | -7.70 | -8.27 | -8.83 | -9.35 | -9.85 | 2 % |
| Marteau du veilleur | 9.17 | 9.97 | 10.53 | 11.30 | 11.92 | -6.15 | -6.68 | -7.32 | -7.90 | -8.48 | 0 % |
| Éclipse | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0 % |
| Lame de bronze | 5.42 | 6.35 | 6.97 | 7.68 | 8.43 | -5.52 | -6.15 | -6.82 | -7.47 | -8.03 | 0 % |
| Rempart | 2.87 | 2.93 | 3.03 | 3.13 | 3.23 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 43 % |
| Onde de choc | 7.33 | 7.95 | 8.78 | 9.35 | 9.92 | -4.57 | -5.27 | -5.80 | -6.43 | -7.10 | 0 % |
| Forteresse | 3.28 | 3.38 | 3.47 | 3.50 | 3.55 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 40 % |
| Fontaine | 2.62 | 3.07 | 3.53 | 4.03 | 4.53 | -3.48 | -4.08 | -4.65 | -5.18 | -5.68 | 3 % |
| Engrenage | 0.42 | 0.42 | 0.42 | 0.42 | 0.42 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 87 % |
| Siphon | 7.10 | 7.72 | 8.58 | 9.17 | 9.73 | -6.38 | -7.08 | -7.62 | -8.33 | -9.10 | 13 % |
| Lueur | 4.18 | 4.67 | 5.15 | 5.65 | 6.17 | -2.93 | -3.57 | -4.18 | -4.75 | -5.28 | 8 % |
| Salve | 6.92 | 7.50 | 8.08 | 8.80 | 9.53 | -3.88 | -4.52 | -5.18 | -5.72 | -6.35 | 0 % |
| Aiguille | 7.02 | 7.63 | 8.38 | 9.23 | 9.78 | -5.75 | -6.40 | -6.93 | -7.52 | -8.10 | 0 % |
| Cœur mécanique | 0.40 | 0.40 | 0.40 | 0.40 | 0.40 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 65 % |
| Éternité | 2.40 | 2.68 | 2.83 | 2.97 | 3.08 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 55 % |
| Lame astrale | 8.88 | 9.47 | 10.28 | 10.92 | 11.47 | -6.37 | -7.00 | -7.63 | -8.23 | -8.82 | 3 % |
| Reflux | 2.93 | 3.10 | 3.27 | 3.42 | 3.55 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 40 % |
| Crochet | 4.07 | 4.73 | 5.68 | 6.58 | 7.30 | -4.82 | -5.43 | -5.92 | -6.48 | -7.08 | 17 % |
| Armure épineuse | 4.25 | 4.53 | 4.78 | 5.00 | 5.20 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 43 % |
| Source | 4.03 | 4.55 | 5.08 | 5.60 | 6.10 | -4.88 | -5.42 | -5.92 | -6.37 | -6.80 | 20 % |
| Ancrage | 2.13 | 2.43 | 2.72 | 2.95 | 3.15 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 47 % |
| Permutation | 0.40 | 0.40 | 0.40 | 0.40 | 0.40 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 62 % |
| Bélier | 7.68 | 8.53 | 9.43 | 10.00 | 10.70 | -3.35 | -4.07 | -4.73 | -5.37 | -5.87 | 5 % |
| Ricochet | 7.07 | 7.68 | 8.28 | 8.98 | 9.70 | -3.35 | -4.07 | -4.73 | -5.37 | -5.87 | 0 % |
| Croc | 4.02 | 5.07 | 5.82 | 6.87 | 7.82 | -6.10 | -6.83 | -7.48 | -7.98 | -8.60 | 22 % |
| Étau | 8.02 | 9.10 | 9.67 | 10.33 | 10.93 | -5.30 | -5.93 | -6.52 | -6.97 | -7.50 | 0 % |
| Griffes | 4.57 | 4.97 | 5.27 | 5.53 | 5.73 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 42 % |
| Rosée | 3.53 | 4.03 | 4.55 | 5.08 | 5.60 | -4.25 | -4.82 | -5.35 | -5.85 | -6.30 | 20 % |
| Ressort | 0.40 | 0.40 | 0.40 | 0.40 | 0.40 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 62 % |
| Banquise | 3.42 | 3.57 | 3.70 | 3.75 | 3.80 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 40 % |
| Élan | 4.75 | 5.68 | 6.52 | 7.23 | 7.97 | -5.07 | -5.53 | -6.10 | -6.67 | -7.23 | 13 % |
| Silex | 4.73 | 5.67 | 6.55 | 7.27 | 8.00 | -5.07 | -5.53 | -6.10 | -6.67 | -7.23 | 12 % |
| Crosse | 8.08 | 8.85 | 9.73 | 10.60 | 11.17 | -2.50 | -3.22 | -3.90 | -4.50 | -5.07 | 5 % |
| Bandage | 4.92 | 5.47 | 6.00 | 6.53 | 7.07 | -2.30 | -2.93 | -3.55 | -4.17 | -4.72 | 13 % |
| Fugue | 3.22 | 4.08 | 4.75 | 5.68 | 6.52 | -3.97 | -4.58 | -5.15 | -5.60 | -6.15 | 18 % |
| Onction | 4.13 | 4.67 | 5.18 | 5.68 | 6.17 | -5.23 | -5.73 | -6.18 | -6.62 | -7.03 | 2 % |
| Frelon | 7.67 | 8.88 | 9.83 | 10.45 | 11.20 | -4.22 | -5.00 | -5.62 | -6.20 | -6.77 | 2 % |
| Brume | 3.57 | 3.75 | 3.88 | 3.93 | 3.98 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 40 % |
| Retour | 0.35 | 0.35 | 0.35 | 0.35 | 0.35 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 63 % |
| Épervier | 6.73 | 7.63 | 8.25 | 9.00 | 9.77 | -4.93 | -5.55 | -6.13 | -6.70 | -7.25 | 2 % |
| Moisson | 4.42 | 5.33 | 6.35 | 7.07 | 8.00 | -4.45 | -5.18 | -5.80 | -6.35 | -6.90 | 2 % |
| Basalte | 4.60 | 4.68 | 4.77 | 4.83 | 4.87 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 42 % |
| Déluge | 4.03 | 4.55 | 5.08 | 5.60 | 6.10 | -4.78 | -5.28 | -5.77 | -6.20 | -6.62 | 22 % |
| Grêle | 7.08 | 8.03 | 8.92 | 9.53 | 10.15 | -4.02 | -4.65 | -5.25 | -5.85 | -6.43 | 3 % |
| Corset | 4.23 | 4.77 | 5.30 | 5.83 | 6.37 | -3.62 | -4.23 | -4.78 | -5.28 | -5.77 | 18 % |
| Échine | 4.62 | 5.30 | 6.13 | 6.97 | 7.68 | -4.42 | -4.97 | -5.52 | -6.10 | -6.72 | 8 % |
| Enclume | 6.92 | 7.87 | 8.43 | 9.05 | 9.63 | -3.82 | -4.42 | -4.97 | -5.52 | -6.10 | 5 % |
| Trempe | 3.37 | 3.42 | 3.45 | 3.48 | 3.50 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 48 % |
| Vapeur | 3.23 | 3.75 | 4.27 | 4.80 | 5.32 | -4.13 | -4.67 | -5.15 | -5.63 | -6.07 | 15 % |
| Corrosion | 8.75 | 9.35 | 9.95 | 10.77 | 11.37 | -5.37 | -6.00 | -6.62 | -7.22 | -7.78 | 0 % |
| Trombe | 7.65 | 8.33 | 9.03 | 9.73 | 10.37 | -3.53 | -4.10 | -4.62 | -5.13 | -5.67 | 8 % |
| Périgée | 4.68 | 5.55 | 6.37 | 7.08 | 7.72 | -4.58 | -5.08 | -5.62 | -6.18 | -6.78 | 13 % |
| Apogée | 3.38 | 3.43 | 3.47 | 3.48 | 3.50 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 48 % |
| Prisme | 5.00 | 5.53 | 6.07 | 6.60 | 7.13 | -2.95 | -3.57 | -4.18 | -4.73 | -5.23 | 17 % |
| Avalanche | 7.95 | 8.67 | 9.48 | 10.23 | 10.93 | -2.68 | -3.28 | -3.88 | -4.38 | -4.85 | 5 % |
| Pacte noir | 7.33 | 8.53 | 9.55 | 10.20 | 10.95 | -6.92 | -7.68 | -8.30 | -8.88 | -9.45 | 0 % |
| Suaire | 3.82 | 4.02 | 4.20 | 4.32 | 4.38 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 45 % |
| Heure brisée | 2.92 | 3.72 | 4.40 | 5.27 | 6.13 | -3.33 | -3.85 | -4.33 | -4.82 | -5.33 | 27 % |
| Faucheuse | 6.58 | 7.28 | 7.98 | 8.67 | 9.25 | -4.07 | -4.55 | -5.03 | -5.55 | -6.10 | 8 % |
| Roi de cuivre | 4.10 | 4.38 | 4.62 | 4.82 | 4.95 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 43 % |

## Sorts

600 alignements par sort, chaque dalle apparaît dix fois devant le héros, dont une fois éteinte. Les moyennes portent uniquement sur les cas jouables, comparés à la même action sans sort. Les 600 cas ne représentent pas la fréquence de pioche.

| Sort | Jouable / 600 | PV nets | Plateau seul |
|---|---:|---:|---:|
| Braise | 270 | 3.59 | 4 % |
| Fissure | 270 | 4.88 | 0 % |
| Riposte | 126 | 2.16 | 37 % |
| Rosée | 404 | 2.25 | 1 % |
| Givre | 282 | 2.78 | 11 % |
| Égide | 540 | 1.06 | 52 % |
| Marée | 270 | 2.02 | 7 % |
| Foudre | 270 | 2.37 | 2 % |
| Remontoir | 60 | 4.67 | 25 % |
| Emprise | 540 | 0.15 | 86 % |
| Pointe | 270 | 2.17 | 8 % |
| Sève | 270 | 1.51 | 1 % |
| Carquois | 270 | 1.57 | 2 % |
| Souveraine | 270 | 1.65 | 4 % |
| Longue-vue | 270 | 1.57 | 3 % |
| Courroux | 270 | 2.58 | 0 % |
| Cavalcade | 270 | 1.82 | 0 % |
| Corbeau | 153 | 3.28 | 1 % |
| Canon | 270 | 4.94 | 1 % |
| Écho | 270 | 2.57 | 0 % |
| Croisade | 270 | 2.32 | 18 % |
| Guetteur | 270 | 1.96 | 0 % |
| Mue | 126 | 0.43 | 78 % |
| Miroir | 540 | 2.57 | 41 % |
| Garde noire | 540 | 0.55 | 6 % |
| Vigile | 282 | 2.87 | 29 % |
| Carré | 360 | 2.46 | 44 % |
| Dérobade | 265 | 1.84 | 53 % |
| Cire | 540 | 1.06 | 55 % |
| Demi-tour | 540 | 1.53 | 55 % |
| Lanterne | 270 | 4.10 | 17 % |
| Feu follet | 270 | 4.41 | 1 % |
| Noyade | 270 | 2.37 | 8 % |
| Blizzard | 270 | 3.86 | 2 % |
| Orage | 270 | 3.93 | 2 % |
| Luciole | 270 | 3.97 | 1 % |
| Abîme | 270 | 4.44 | 6 % |
| Limon | 270 | 2.41 | 23 % |
| Aval | 270 | 3.25 | 15 % |
| Inversion | 540 | 0.14 | 71 % |
| Sablier | 540 | 0.00 | 97 % |
| Face cachée | 540 | 0.00 | 87 % |
| Cloche | 540 | 0.14 | 71 % |
| Nœud | 540 | 0.00 | 55 % |
| Insomnie | 60 | 5.35 | 23 % |
| Palimpseste | 540 | 0.00 | 87 % |
| Aube | 540 | 0.00 | 100 % |
| Dernier fond | 90 | 1.80 | 0 % |
| Sel noir | 270 | 2.93 | 1 % |
| Carême | 268 | 5.46 | 1 % |
| Larcin | 270 | 2.76 | 2 % |
| Distillation | 44 | 2.00 | 45 % |
| Sacrifice | 9 | 8.11 | 0 % |
| Entrave | 282 | 3.51 | 8 % |
| Rouille | 270 | 5.35 | 1 % |
| Dernier mot | 282 | 1.99 | 4 % |
| Leurre | 282 | 2.35 | 13 % |
| Souillure | 83 | 4.23 | 4 % |
| Poussière | 116 | 0.00 | 91 % |
| Silence | 532 | 2.47 | 33 % |

## Runes

Les mêmes 600 situations par niveau, avec un sort candidat lancé si compatible, comparées au même tour sans rune. Une rune de plateau est évaluée pour les deux camps simultanément. Les effets différés comme Écho sont surtout visibles dans la dernière colonne.

| Rune | I | II | III | IV | V | Plateau seul V |
|---|---:|---:|---:|---:|---:|---:|
| Braise | 0.01 | 0.03 | 0.05 | 0.07 | 0.10 | 0 % |
| Bastion | 0.03 | 0.04 | 0.05 | 0.06 | 0.07 | 17 % |
| Marée | -0.06 | -0.12 | -0.17 | -0.22 | -0.27 | 0 % |
| Acier | 0.09 | 0.20 | 0.30 | 0.38 | 0.48 | 0 % |
| Archer | 0.03 | 0.05 | 0.08 | 0.10 | 0.13 | 0 % |
| Enclume | -0.08 | -0.10 | -0.21 | -0.23 | -0.33 | 0 % |
| Ronce | 0.06 | 0.12 | 0.18 | 0.22 | 0.26 | 8 % |
| Pèlerin | 0.14 | 0.27 | 0.40 | 0.53 | 0.64 | 26 % |
| Givre | -0.01 | -0.03 | -0.04 | -0.05 | -0.06 | 1 % |
| Nocturne | 0.01 | 0.02 | 0.03 | 0.04 | 0.05 | 0 % |
| Silex | 0.09 | 0.18 | 0.25 | 0.32 | 0.40 | 0 % |
| Aurore | 0.02 | 0.05 | 0.07 | 0.09 | 0.10 | 0 % |
| Veille | 0.17 | 0.36 | 0.51 | 0.65 | 0.79 | 0 % |
| Faucon | 0.14 | 0.28 | 0.41 | 0.55 | 0.67 | 0 % |
| Tempête | 0.01 | 0.02 | 0.04 | 0.05 | 0.06 | 0 % |
| Vampire | 0.27 | 0.45 | 0.54 | 0.72 | 0.72 | 0 % |
| Miroir | 0.12 | 0.23 | 0.33 | 0.41 | 0.47 | 30 % |
| Prédateur | 0.14 | 0.30 | 0.43 | 0.54 | 0.65 | 0 % |
| Gravité | -0.06 | -0.08 | -0.13 | -0.20 | -0.21 | 1 % |
| Forge | 0.10 | 0.19 | 0.27 | 0.37 | 0.45 | 4 % |
| Sablier | 0.06 | 0.12 | 0.18 | 0.23 | 0.28 | 45 % |
| Nectar | 0.14 | 0.20 | 0.26 | 0.32 | 0.35 | 7 % |
| Harmonie | -0.23 | -0.45 | -0.65 | -0.84 | -1.01 | 0 % |
| Boussole | 0.13 | 0.18 | 0.23 | 0.27 | 0.30 | 0 % |
| Chaos | -0.10 | -0.14 | -0.18 | -0.24 | -0.29 | 6 % |
| Écho | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 76 % |
| Néant | -0.06 | -0.07 | -0.08 | -0.08 | -0.08 | 0 % |
| Reliquaire | 0.17 | 0.23 | 0.29 | 0.35 | 0.41 | 0 % |
| Convergence | 0.22 | 0.46 | 0.67 | 0.85 | 1.06 | 0 % |
| Bascule | 0.23 | 0.34 | 0.44 | 0.54 | 0.61 | 52 % |
| Exil | 0.28 | 0.38 | 0.48 | 0.60 | 0.70 | 0 % |
| Rupture | -0.12 | -0.24 | -0.33 | -0.38 | -0.46 | 6 % |
| Phénix | 0.17 | 0.30 | 0.43 | 0.57 | 0.72 | 0 % |
| Éternité | 0.46 | 0.92 | 1.32 | 1.73 | 2.10 | 9 % |
| Dragon | 0.41 | 0.55 | 0.83 | 0.96 | 1.25 | 9 % |
| Astrolabe | -0.19 | -0.25 | -0.42 | -0.48 | -0.65 | 4 % |

## Décisions de la version 6.3

Le même protocole a été exécuté avant et après réglage des sorts et des runes. Les chiffres ci-dessous décrivent cette comparaison initiale. Les tableaux détaillés sont recalculés à chaque exécution.

- Fissure avait un gain de 6,30 PV nets contre 4,67 pour Rouille. Après ajustement, Fissure brise toute la garde avec +2 dégâts (4,88 PV nets). Rouille ajoute +3 et brise jusqu’à six points (5,35 PV nets). Une garde lourde favorise Fissure. Une cible exposée favorise Rouille.
- Canon passait devant Corbeau même pour les dégâts secondaires. Les dégâts de zone passent respectivement à 3 et 4. Le gain de Canon passe de 5,52 à 4,94 PV nets et celui de Corbeau de 2,31 à 3,28 sur leurs cas compatibles respectifs.
- Dragon V donnait cinq points de garde en plus de trois dégâts. La garde passe à trois. Prédateur demande désormais de réduire la cible à 75 % de sa vie ou moins. Les gains mesurés passent de 1,48 à 1,25 et de 1,21 à 0,65 au niveau V.
- Distillation tient compte du soin supplémentaire des dalles améliorées pour décider si le sort peut être joué. Le banc principal des sorts utilise les dalles de base. Un test dédié couvre les soins améliorés.
- Lame de feu reste à surveiller. Sa valeur offensive élevée est aussi un risque quand elle tombe devant les adversaires. La rune Éternité apparaît très forte sur un tour isolé, mais son annulation est unique par combat. Harmonie V aide souvent les adversaires dans ces positions aléatoires. Une étude de parties complètes avec des roues spécialisées serait nécessaire avant de réviser ces effets.
