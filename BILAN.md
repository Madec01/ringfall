# RINGFALL 3.3.0 · Le plateau change après les actions

<img src="screenshots/compact.png" alt="Crypte à 320 pixels de large" width="210"> <img src="screenshots/surcharge.png" alt="Surcharge de la Forge" width="210"> <img src="screenshots/report.png" alt="Éternité reporte l’éclipse" width="210">

Le bandeau distingue la règle en cours de l'événement annoncé. Touchez-le pour examiner l'ordre des actions et les alignements du tour suivant. Par exemple, si Action avance d'un cran horaire à la fin du tour, c'est le symbole juste à droite de votre chevalier qui arrivera devant lui. Un combat terminé arrête le calendrier.

| Royaume | Règle permanente | Événement principal |
|---|---|---|
| Crypte | Couronnes indépendantes | Fracture tous les 3 tours, de 1 à 3 crans |
| Forge | Deux axes à +4 | Surcharge tous les 2 tours, un cran offert et une couronne plus chère |
| Temple | Marée alternée | Deux glyphes opposés échangés après la marée tous les 3 tours |
| Sanctuaire | Gel cyclique | Blocage tous les 2 tours, en remplacement du prochain gel |
| Observatoire | Duo étoilé à +7 | Éclipse, Mutation puis Conjonction élémentaire à +5, tous les 2 tours |
| Horlogerie | Rotation inverse liée | Résonance du premier cran manuel sur la troisième couronne |

En expédition, chaque royaume tire parmi des événements compatibles à une cadence de 2 à 4 tours. La graine et le prochain événement font partie de la sauvegarde. Une gravure ajoute 3 à la puissance du secteur, même pour l'adversaire qui s'y aligne. Elle tourne avec sa couronne. Les échanges de glyphes laissent la gravure en place. L'engrenage lent décale le premier événement. Les deux défis élites optionnels donnent 60 or et +2 en attaque contre 25 % de PV ennemis supplémentaires.

Le Gardien privilégie son allié. Le Miroir emprunte votre propriété. Les Jumeaux échangent leurs sièges à la fin des tours pairs s'ils survivent tous les deux. La cible suit la figurine. Les boss passent en phase II à mi-vie au tour suivant. Le Pendule inverse le sens des liaisons et Orion gagne en vitesse et copie la propriété du héros.

Cette étape comporte huit événements génériques. L'échange de sièges est propre aux Jumeaux. Le Retour du destin reste à expérimenter. Les anciens combats sans graine continuent sans calendrier jusqu'au prochain combat. Le format du profil et les identifiants des 120 cartes restent inchangés.

## Mesures de campagne

Commande `node benchmark.mjs mix rush guard cards`. Chaque colonne couvre les cinq chapitres avec trois positions initiales par chapitre et les graines 711 à 725. Les cellules indiquent les victoires sur 15 et la durée moyenne en tours, défaites comprises.

| Étape | Équilibre | Attaque | Défense | Avec cartes |
|---|---:|---:|---:|---:|
| 3.2.0 | 15 / 8,00 | 13 / 6,40 | 15 / 9,00 | 15 / 6,80 |
| 1 · Fracture | 15 / 8,00 | 13 / 6,40 | 15 / 9,07 | 15 / 6,80 |
| 2 · Royaumes | 14 / 8,00 | 12 / 6,27 | 14 / 9,20 | 15 / 7,00 |
| 3 · Adversaires | 13 / 9,13 | 12 / 6,73 | 13 / 9,73 | 14 / 7,93 |
| 4 · Riposte et parade | 15 / 8,20 | 14 / 6,67 | 12 / 11,00 | 15 / 6,93 |
| 5 · Cartes | 15 / 8,20 | 14 / 6,67 | 12 / 11,00 | 15 / 6,93 |
| 6 · Expéditions | 15 / 8,20 | 14 / 6,67 | 12 / 11,00 | 15 / 6,93 |
| 7 · Présentation | 15 / 8,20 | 14 / 6,67 | 12 / 11,00 | 15 / 6,93 |

Le simulateur optimise un tour à la fois, en examinant les deux cibles et les rotations dans l'ordre des couronnes. Il pondère les PV restants du héros à 1, 0,18 ou 1,5 selon la stratégie. La défense valorise aussi la riposte. La dernière colonne autorise une carte de la main initiale du tour avant rotation. Les changements de cartes avancées et de forge ne touchent pas ce deck de départ en campagne. Ces chiffres ne mesurent ni le temps de réflexion humain ni toutes les séquences possibles.

Le réglage avec fatigue de 5, malédiction dès le tour 4 et revanche de 6 a donné 12 victoires en équilibre et 10 en attaque. Avec fatigue de 2, malédiction au tour 7 et aucune revanche, l'équilibre gagne 15 fois sans bouclier. Le compromis retenu enlève 3 par répétition, démarre la malédiction au tour 6 et ajoute 4 à une attaque ennemie juste après Vide. Le bouclier renvoie jusqu'à 6 par coup bloqué et arme la riposte pour le tour suivant.

**Point ouvert** · Le profil équilibré gagne encore les 15 parties avec un seul bouclier au total. Le profil défensif en utilise 88 et perd trois combats. Les cartes ramènent la moyenne à 6,93 tours avec 59 cartes jouées. Il reste à comparer des stratégies qui préparent deux tours et à observer de vraies parties sur téléphone.

## Cartes et niveaux

Lancer `node audit.mjs --all` pour le classement complet. Les 120 suites de commandes et cibles sont distinctes. Sur 72 situations synthétiques, le gain immédiat mesure la différence de PV et la moitié des protections ennemies, rapportée au coût en PA avec un minimum de 1. Pignon et Crochet arrivent en tête. Oubli n'obtient aucun gain dans cet échantillon qui ne simule pas de répétition antérieure. Le test des cartes vérifie séparément ces cas. Les avantages différés et les préférences humaines restent à mesurer.

Fissure coûte désormais 3 PA et Dissolution 1. Cendre affaiblit aussi sa cible. Citadelle annule l'événement du tour, Éternité reporte le prochain et Pacte d'hiver peut graver sur une couronne gelée. Sans carte jouée, la première carte de la main passe en défausse.

Sur 100 profils simulés ouvrant chacun 20 coffrets, 35,7 % des cartes sont des doublons et la collection atteint en moyenne 54,58 cartes distinctes, 16 initiales comprises. La rare d'identifiant 24 devient accessible par tirage ou fabrication après 7,5 coffrets en moyenne, avec un plafond de mesure de 21 et sans dépense intermédiaire. Les trois emplacements commencent avec le même deck jouable de 12 cartes. Un niveau gagné donne un coffret. Rejouer un chapitre déjà gagné rapporte 10 XP plus 5 par élimination et 10 par nouvelle découverte, soit 20 XP pour une victoire sans découverte.

## Vérification

Après `npm ci`, lancer `npm test` puis `npm run standalone`. Servir dist sur le port 3000. Les scripts Chromium utilisent SwiftShader et des fenêtres tactiles émulées.

- `node events.browser.mjs` vérifie la Fracture, l'annulation, la reprise hors ligne avant et après résolution et la conformité au moteur.
- `node drag.test.mjs` contrôle les gestes du tutoriel et les cibles des cartes.
- `node browser.test.mjs` joue une expédition et ouvre un Ringpack.
- `node pwa.test.mjs` simule les mises à jour automatique, incomplète et manuelle.
- `node music.test.mjs` mesure la sortie audio de la piste en jeu.

## Contrôle de la version publiée

Le navigateur Chromium a ouvert [GitHub Pages](https://madec01.github.io/ringfall/) avec un profil vierge. Le script servi et le manifeste de cache étaient identiques à ceux de la compilation locale de `3fac145`. Les captures suivantes proviennent de deux parties distinctes en émulation tactile.

À 360 × 800, la Fracture annoncée pour la fin du tour 3 a déplacé Propriété de trois crans antihoraires. Après annulation puis reprise hors ligne, le chevalier a bien obtenu Épée, Feu et Double avec 30 PV. Un nouveau chargement a conservé le tour 4 et la prochaine Fracture au tour 6. Le glisser-déposer sur les ennemis et les trois anneaux, la coupure du son, la musique de combat et la reprise audio hors ligne ont également passé les contrôles.

<img src="screenshots/fracture.png" alt="Fracture annoncée" width="210"> <img src="screenshots/prediction.png" alt="Prévision du tour 4" width="210"> <img src="screenshots/after.png" alt="Tour 4 après reprise" width="210">

À 412 × 915, un combat libre par rotations seules a abouti à une victoire au tour 13 avec 3 PV, 130 XP et un Ringpack au passage au niveau 2. Le test a comparé les intentions et les combattants après chaque résolution avec le moteur local.

<img src="screenshots/crypte-412.png" alt="Combat libre sur Pages" width="230"> <img src="screenshots/victoire.png" alt="Victoire sur Pages" width="230">
