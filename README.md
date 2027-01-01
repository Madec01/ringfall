# RINGFALL X · La piste de Lise

**[Jouer à Ringfall](https://madec01.github.io/ringfall/)** · [Règles et essais](V4.md) · [60 cartes et 14 modèles](v4/catalogue.md) · [Crédits](CREDITS.md)

Un jeu tactique en français de MaDeC Games. Placez deux techniques favorites dans l’Atelier. En combat, l’anneau réunit trois techniques de chaque camp et deux du lieu. Chaque combattant utilise la dalle devant lui avec son arme. Vous pouvez tourner la roue ou déplacer votre figurine pour deux points de manœuvre par tour.

## 10.5.0 · Le sceau de MaDeC Games

Le sceau animé précède la préparation du jeu. L’anneau tourne pendant la vérification des mises à jour et l’installation hors ligne. Une fois le cristal allumé, touchez l’écran pour entrer. Si le navigateur bloque le son, touchez le sceau pour activer l’ambiance. Les réglages de volume et de mouvements réduits sont respectés. Après 30 secondes sur un réseau lent, vous pouvez entrer avec la version disponible pendant que la vérification continue.

**Plus** regroupe le grimoire, les runes, le codex et le laboratoire. [Captures mobiles](screenshots/v1050). Après `npm run build`, utilisez `node pwa.test.mjs` pour tester les mises à jour et le mode hors connexion. Pour vérifier l’ouverture, servez dist sur le port 3985 et lancez `WIDTH=393 node welcome.mjs`.

## 10.4.0 · La vie sur les routes

Dans **Aventure**, choisissez une destination et touchez **Marche** pour passer à **×3**, puis **Instantané**. En marche animée, **Arrêt** termine le pas en cours. **Reprendre** conserve votre destination. Chaque case franchie est sauvegardée. Le mode mouvements réduits utilise le trajet instantané.

Les aventures de la piste de Lise, y compris celles déjà commencées en V10, peuvent rencontrer 30 scènes de route, dont six combats facultatifs et trois missions suivies dans le journal. Après quatre à sept pas, cherchez une case inexplorée en dehors des lieux. Une seule rencontre de route par jour, sans répétition pendant cette vie. **Passer mon chemin** ne coûte rien. Les anciens voyages conservent leurs règles.

Une fois Rochebrune découverte, choisissez **Explorer** dans un des deux villages pour prendre la diligence. Prévoyez 4 or et 2 h. Le convoi visible sur la carte est décoratif. En qualité normale, la lumière change en chemin, les villageois circulent et les lucioles apparaissent au crépuscule.

[Captures mobiles](screenshots/v1040). Pour reproduire les essais tactiles, servez le contenu de dist sur le port 3984 après `npm run build`. Depuis v4, utilisez `WIDTH=320 FULL=1 REDUCED=1 node travel104.mjs`, `WIDTH=393 STOP=1 node travel104.mjs` ou `COACH=1 REDUCED=1 node travel104.mjs`. Le script utilise une sauvegarde de test dans un navigateur isolé.

## 10.1.1 · Les chemins en fleurs

Sur la carte, le troupeau broute dans les prés, les canards nagent entre les roseaux et les nénuphars. Buissons de bruyère, troncs, souches, ruches, menhirs et charrettes marquent le paysage. Brumelande a son puits, Rochebrune sa fontaine. Les scènes de quartier reprennent ces éléments, avec des potagers et des bancs fleuris. Les animaux sont décoratifs. Les règles de voyage, les sauvegardes et les quêtes restent inchangées.

[Captures mobiles](screenshots/v1011). Pour vérifier la carte et une visite depuis deux positions préparées, lancez `WIDTH=320 node countryside.mjs` depuis v4 avec la version compilée servie sur le port 3982. Les modèles et leur provenance figurent dans [les crédits](CREDITS.md).

## 10.1.0 · Les feux du guet

À Brumelande ou à Rochebrune, choisissez **Explorer** puis **Parcourir les quartiers**. Au Caveau des rois et au Temple des noyés, cherchez **Explorer les salles**. Ces détours sont disponibles dans les aventures de la piste de Lise, y compris les vies commencées sous la 10.0. Les anciens voyages gardent leurs règles.

Touchez un repère du plan pour approcher le guide et lire sa proposition. Lire est gratuit. L’entrée ouvre deux voies exclusives. Valider l’une d’elles prend une heure et donne accès à une dernière salle qui coûte également une heure. Le parcours complet rapporte 10 XP. Les lieux restent consultables après un départ. Le carnet conserve le chemin retenu.

- À Brumelande, aidez le guet ou obtenez une amélioration de sort.
- À Rochebrune, rapportez des cordes aux rôdeurs ou apprenez à graver une dalle.
- Au Caveau, choisissez entre les offrandes et le pouvoir de vol de vie de Morne.
- Au Temple, neutralisez la marche horaire de Nérée ou ouvrez le coffre des bateliers.

Trois nouvelles rencontres de route se déclenchent sur certaines cases libres, avec une seule rencontre de route par jour. Les patrouilles restent indépendantes.

[Captures mobiles](screenshots/v1010). Avec le jeu servi sur le port 3981, depuis v4, utilisez `node visits11.mjs` puis `WIDTH=320 PLACES=tomb,east node visits11.mjs`. Le script utilise des sauvegardes de test isolées et Chromium. Pour tester une autre adresse, réglez URL. Pour réduire les animations, utilisez REDUCED=1.

## 10.0.0 · La piste de Lise

Commencez une **nouvelle aventure** et parlez à Maëlle à Brumelande. La Tour du Corbeau ouvre la piste du Caveau des rois. Dans le carnet, touchez un objectif pour préparer le chemin. Les aventures déjà en cours conservent leurs règles. Terminer ou abandonner une vie est définitif.

Les six régions partagent les 217 hexagones et les 30 lieux des Marches. Seize histoires proposent chacune deux décisions à confirmer. Un passage ouvert peut épargner plusieurs heures de marche. Ce que vous confiez aux familles aura aussi des conséquences au Cadran. Retrouvez les pages et les décisions dans le journal.

<details><summary>Les chemins vers Janus et la troisième fin</summary>

- Obtenez le Témoin auprès de Morne, puis le Contrat aux Forges ou au Temple. Trouvez le Passage au Sanctuaire gelé ou à l’Observatoire.
- L’Horloger puis Janus occupent le Cadran noir. Vous pouvez encore repartir après l’Horloger.
- Pour présenter les témoignages, ouvrez la vanne du Guet du sud pour deux cuivres. Réunissez deux voix parmi les familles du Temple, la novice et la libraire. Les familles comptent une seule fois, par la Nef ou les deux voies du Contrat.
- Après Janus, confirmez une des fins disponibles. Le sceau du registre est un souvenir narratif, sans effet sur les statistiques.

</details>

[Captures mobiles](screenshots/v1000). Les portraits de chapitre accompagnent les modèles 3D existants. Lancez `npm test` pour vérifier les branches et les traversées. Avec la version compilée servie sur le port 3970 et Chromium dans /usr/bin, lancez depuis v4 `WIDTH=393 node tests10.mjs`. Deux sauvegardes préparées dans un navigateur isolé permettent de tester la Nef et le dernier duel. La variable URL permet de viser la version publiée.

## 9.9.0 · Les souvenirs de Khaatys

**9.8 · Armes et runes.** Ouvrez **Astrolabe → Runes**. Deux logements, six places en réserve et douze pouvoirs. Brumelande vend Braise et Cendre le premier jour, puis deux autres runes chaque matin pour 7 or pièce. Les deux villages partagent le stock. Chaque sanctuaire offre une seule rune au choix et permet un renforcement à 8 puis 14 or. La fusion de deux exemplaires de même rang est gratuite. Au rang II, la première activation du combat vaut 3 et les suivantes 2. Les runes restent interchangeables hors combat. Orme donne Braise à son retour. Chaque troisième victoire contre une élite apporte une rune. Si la réserve est pleine, le butin automatique vaut 7 or.

- Feu et Braise renforcent une frappe. Cendre apporte une garde quand une brûlure accompagne la frappe. Le Fanal rouge ne crée pas de feu. Sa lame donne +2 sur le feu et +1 sur les autres frappes.
- Marée soigne en mouillant, Cuivre renforce la décharge. Givre protège en affaiblissant une attaque, Faille amplifie la fracture. Ronce renvoie des dégâts absorbés, Sève renforce le soin. Prisme protège sur une dalle adverse, Nuit entame la garde avec l’ombre. Ressort protège au réveil, Pivot augmente la frappe après deux rotations manuelles.
- Les bottes ont leur propre emplacement. Les Grèves de cuivre donnent 1 de garde après un pas. Après le retour d’Orme, achetez le Fanal à Brumelande pour 22 or. À la forge, choisissez une pièce portée. Chaque rang coûte 8 puis 12 or et ajoute 1 à l’attaque de l’arme, à la première garde de l’armure ou aux PV maximum des bottes et talismans. Les rangs sont perdus à la vente ou au recyclage.

**9.9 · Les souvenirs.** Mort ou victoire sur Janus, le profil reçoit 40 % des XP locales, 10 par région visitée et 40 pour la victoire finale. La carte existante compte quatre zones de surface et la prison. Une retraite volontaire via le guide donne 20 % sans prime. Le retour après défaite à la limite des tours reste possible si le héros a des PV. Ouvrez **Aventure → Souvenirs** pour lire le registre de Lise. Chaque tranche de 100 XP de profil donne un Ringpack. Les coffres gagnés à cette occasion sont prioritaires et donnent trois sorts distincts dont au moins un rare ou supérieur. Doublons de sorts de ces coffres · 5, 12, 30 ou 75 ambres. Fabrication ciblée de sorts · 20, 48, 120 ou 300. La garantie légendaire au huitième et le compteur de tenue tous les trois coffres sont communs. Les coffres classiques restent mixtes.

[Captures mobiles](screenshots/v990). Depuis v4, utilisez le serveur décrit ci-dessous et lancez `FULL=1 RUNES=1 WIDTH=320 SHOTS=../../pics99 node khaatys.mjs` pour jouer depuis une nouvelle vie. `node trials99.mjs` prépare une sauvegarde de test dans un navigateur isolé pour vérifier la forge, la mort à 1 PV, le rechargement du bilan et le coffre. Le registre est local à l’appareil.

## Version 9.7.0 · Le coffre de Lise

**Aventure** ouvre la maison de Brumelande. Si une ancienne aventure existe, le menu présente les deux voyages et mémorise chacun séparément sur cet appareil. Le profil, les cosmétiques et les sorts connus restent communs. [Captures mobiles](screenshots/v970).

- **9.5 · Accords.** Les 60 sorts ont une variante pour Khaatys. Un sort peut agir sur une dalle en recharge. Un accord renforce son effet et la fiche indique les rotations ou le pas qui peuvent le déclencher. Les soins simples à pleine vie donnent de la garde. Une entrave sans attaque à réduire donne de la garde si elle n’a aucun autre effet. Une page épinglée résiste à la défausse jusqu’à son utilisation.
- **9.6 · Astrolabe.** Sur la carte, ouvrez Astrolabe et touchez une dalle puis Échanger et sa destination. Les deux logements dorés entrent en combat avec une troisième dalle de votre roue, trois adverses et deux du lieu. Attaque, soin et garde gagnent 1 chez leur propriétaire et perdent 1 chez le camp opposé, minimum 1. Bonus de frappe plafonné à 8 avant affinités et réactions. Garde plafonnée à 14. Les niveaux 2 et 6 ouvrent les gravures et renforts. Le niveau 4 permet de garantir la troisième contribution. Les niveaux 8 et 10 donnent Permutation puis Pas spectral.
- **9.7 · Prologue.** Six écoles donnent trente couples. Le héros part au niveau zéro sans rune avec Braise, Égide, Remontoir et deux sorts connus. Les points des niveaux impairs améliorent les écoles. Les points d’entraînement au camp concernent les attributs. Les dalles, l’encre, les gravures et l’équipement appartiennent à cette vie. À zéro PV ou après Janus, 40 % des XP locales arrondies à l’entier inférieur vont au profil, avec 40 XP supplémentaires pour Janus. Une défaite au temps avec des PV restants conserve le secours au refuge.

### Vérification

Depuis la racine, lancer `npm test` puis `npm run build`. Pour les parcours Chromium, servir dist sur le port 3970 et lancer depuis v4 `FULL=1 WIDTH=320 node khaatys.mjs` puis `node legacy97.mjs`. Les variables URL et SHOTS permettent de choisir le site et le dossier des captures. Les simulations font varier la graine et les écoles, avec un choix glouton sur cinq orientations et trois sorts, sans déplacement ni relique. Elles isolent les rencontres et ne mesurent pas la difficulté d’un parcours humain.

## Version 9.4.1 · La fusion des roues

Lors d’une rencontre avec fusion, chaque camp présente ses trois dalles sur une roue ajourée. Suivez les cercles turquoise pour vos techniques et les triangles corail pour celles des adversaires. Les deux carrés dorés viennent du lieu. Une fois la roue assemblée, chaque figurine joue la dalle devant elle, quelle que soit sa provenance.

L’entrée dure 4,85 s en rythme Posé. Touchez pour passer. Les mouvements réduits la désactivent et les combats sans fusion conservent leur entrée habituelle. [Voir les étapes de la fusion](screenshots/v941).

## Version 9.4.0 · Les Marches vivantes

**Réglages → Rythme des combats** propose Lent (2,18 s par attaque ordinaire), Posé (1,58 s par défaut) et Rapide (0,81 s). Une ancienne préférence pour les animations rapides sélectionne Rapide. L’impact et le son interviennent à 42 % du geste, avec une courte retenue au contact. **Accélérer** termine la séquence en cours. **Mouvements réduits** supprime l’entrée et raccourcit les actions.

Au premier tour, le cristal s’allume et les huit dalles viennent se loger sur leurs rails. Touchez le plateau pour passer. Les Marches ont un cadrage plus proche, des forêts animées, des villages détaillés, des rivières en mouvement, des oiseaux et des cerfs. La charrette indique la halte de la caravane suivant le calendrier existant. Les règles et les sauvegardes restent identiques.

[Captures mobiles](screenshots/v940) · Après compilation et lancement local sur le port 3940, lancer `SHOTS=../captures node v4/atlas94.mjs` puis `SHOTS=../captures node v4/duel94.mjs`. La carte de test utilise la graine 1 et révèle la région pour la vue du pont. Le duel place le héros à la Tour du Corbeau et avance l’horloge de Chromium pour isoler les étapes de l’animation. Le test tactile en temps réel utilise `URL=http://localhost:3940/ MOTION=1 ORME=1 node v4/adventure.mjs`.

## Version 9.3.0 · La vie d’aventurier

**Aventure → Camp** ouvre la halte. Le temps reste suspendu pendant les conversations et les choix. Une flèche sur le camp indique les talents à choisir. Les données restent dans la sauvegarde des Marches. Une aventure déjà commencée conserve son groupe, son inventaire et ses combats en cours. Les victoires antérieures à la mise à jour ne donnent pas rétroactivement de talents.

### 9.1 · Pactes

Touchez le nom de votre allié en combat pour prévisualiser son intervention. Une utilisation gratuite par rencontre, annulable avant résolution. Pour renforcer le pouvoir, parlez au camp, remplissez la quête avec cet allié actif, puis scellez le pacte au feu.

| Compagnon | Quête | Intervention de base puis renforcée |
| --- | --- | --- |
| Maëlle | Remporter deux combats | 5 puis 7 de garde pour le tour |
| Ysée | Traverser trois terrains distincts | 1 puis 2 PM supplémentaires |
| Nox | Récupérer 6 PV grâce à ses soins de victoire | Soin immédiat de 5 puis 7 PV, limité au maximum |

### 9.2 · Héros

Chaque victoire apporte 10 XP d’aventure, 20 pour un boss. Chaque tranche de 10 donne un choix parmi trois talents, jusqu’au niveau 9. Force améliore les lames et marteaux. Dextérité favorise les tirs et déplacements. Intelligence améliore les attaques avec sort. Endurance augmente immédiatement les PV et leur maximum de 3. À partir de deux points, le titre dépend du talent dominant. Le niveau du profil et les Ringpacks conservent leurs propres règles.

### 9.3 · Bivouac

Le camp permet de préparer un sort du deck dans la prochaine main, d’affûter l’arme pour 2 or et de choisir le repos. Le ragoût consomme deux provisions et ajoute 6 PV au soin habituel. La garde retire 2 h de marche le lendemain contre la récompense annoncée. Sans provisions, on peut toujours dormir.

Pour tester sur un serveur local avec Chromium, définir `URL=http://localhost:3930/` puis lancer `TEAM=1 ORME=1 LIFE=1 OFFLINE=1 node v4/adventure.mjs` pour la quête d’Orme. Le scénario `OFFLINE=1 node v4/hearth93.mjs` utilise un profil de démonstration isolé avec deux victoires simulées pour vérifier le pacte, le sort et la nuit.

## Version 9.0.0 · La compagnie des Marches

Dans **Aventure**, ouvrez **Équipe** entre Camp et Règles. Le bouton prend le nom de votre allié actif. Touchez sa figurine et glissez pour la faire pivoter. Un seul compagnon suit le chevalier et intervient en soutien, sans prendre de siège ni consommer de points de manœuvre. Le bouton **Voyager seul** permet de laisser le compagnon en réserve.

| Allié | Recrutement | Équipement initial | Second équipement |
| --- | --- | --- | --- |
| Maëlle | À Brumelande dès le départ | Pavois du guet · +3 sur les actions de garde | Gantelet de fer · 1 de garde à chaque attaque |
| Ysée | Dans un village après la victoire sur la Sentinelle du Corbeau | Flèche du matin · +3 dégâts au premier tour | Carquois du vent · +2 dégâts si le héros a changé de siège depuis le début du tour |
| Nox | Avec la clé de la prison de verre, en renonçant à la hache | Calice de verre · +3 PV après une victoire | Lune de sang · même soin et +1 dégât à la moitié des PV ou moins |

Chaque second équipement coûte 5 or une seule fois par aventure et par compagnon. Les changements sont ensuite gratuits hors combat. Sélection et équipement sont enregistrés avec les Marches. Les aventures antérieures où Nox était libre conservent ses soins. Une bataille déjà commencée garde ses règles.

Pour le parcours tactile, lancer `TEAM=1 ORME=1 OFFLINE=1 WIDTH=412 URL=http://localhost:3900/ SHOTS=../captures node v4/adventure.mjs` avec Chromium et le dossier dist servi sur le port indiqué. Le scénario utilise une aventure de graine 1 dans un profil de navigateur temporaire.

## Version 8.9.0 · L’arsenal d’Orme

Dans **Aventure → Sac**, touchez un objet pour l’essayer, faites pivoter le chevalier et comparez attaque, garde et PV maximum. Seul **Équiper** valide le changement. **Tenue** permet d’essayer plusieurs pièces à la fois. Baisser les PV maximum peut faire perdre des PV actuels. Retirer puis remettre une pièce ne soigne pas.

Après **Le dernier sonneur**, retournez à Brumelande. **Forge et recyclage** ouvre le plan du Marteau solaire. Une pièce commune, rare ou épique rapporte respectivement 1, 2 ou 3 unités de métal. Le recyclage détruit aussi son amélioration. Les objets portés, les pièces de départ et les légendaires sont protégés. Orme demande 6 unités pour le marteau et 2 pour améliorer une arme ou une armure portée. Le paiement en or reste possible, avec une seule amélioration par pièce tous modes de paiement confondus.

| Ensemble | Pièces | Bonus |
| --- | --- | --- |
| Veille du guet | Épée du guet et Brigandine | +4 PV max. |
| Lisière | Arc de la lisière et Bottes du rôdeur | +1 garde |
| Ronces | Dagues de suie et Cotte d’épines | +1 attaque |
| Marée haute | Glaive des marées et Dent de requin | +1 garde |
| Prévôt | Hache du guet et Cuirasse du Prévôt | +4 PV max. |
| Solstice | Marteau solaire et Cerf d’argent | +1 attaque |
| Givre | Bâton du veilleur et Cuirasse de givre | +1 garde |

Le test tactile `OFFLINE=1 WIDTH=320 node v4/bag89.mjs` utilise Chromium et une sauvegarde de démonstration isolée. Il attend le jeu à `http://localhost:3575/` ou à l’adresse fournie par `URL`.

## Version 8.8.0 · Le dernier sonneur

Dans **Aventure**, ouvrez **Explorer** à Brumelande et choisissez **Chercher Orme**. Vous pouvez commencer même si la malle est ouverte ou si la Sentinelle a été vaincue. Le journal permet de viser une autre destination. Le trajet proposé reste à valider.

- **Les Marches 8.7**. Les réponses aux habitants et les rencontres en fin de trajet donnent de la réputation au Guet et aux Rôdeurs. Une rencontre de route peut être résolue par jour et une seule fois par lieu. Les marchands suivent la caravane. La piste d’Ysée révèle une cache et une galerie sous la rivière. Une sortie occupée empêche la traversée.
- **Exploration 8.8**. Les heures de jeu modulent la lumière. La graine, le terrain, la journée et l’heure déterminent les conditions météo. Le camp affiche la prévision locale du lendemain. Les effets atmosphériques ne changent aucun coût. Le mode mouvements réduits coupe les précipitations animées.
- **Première étape de la forge**. Après le retour d’Orme, deux points de réputation ouvrent un cadeau par faction. Les doublons sont convertis en or au tarif de revente. Pour 8 or, Orme améliore une fois chaque arme ou armure portée. Le bonus suit la pièce jusqu’à la vente. Les raretés du sac sont indicatives et distinctes de celles des cartes.

[Rencontre](screenshots/v880/maelle320.png) · [Le choix d’Orme](screenshots/v880/orme412.png) · [Équipement](screenshots/v880/equip412.png)

Pour tester après compilation, servir dist sur le port 3575 puis lancer `node v4/stories87.mjs`. Pour le parcours complet, exécuter `ORME=1 OFFLINE=1 WIDTH=412 URL=http://localhost:3575/ node v4/adventure.mjs`. Ce test utilise la graine 1. Le script `node v4/sky88.mjs` charge des états de démonstration éclairés à différentes heures, avec toutes les cases visibles.

## Version 8.6.0 · À la croisée des chemins

**Aventure** ouvre la carte des Marches ou reprend la sauvegarde. **Combat** donne accès aux rencontres libres, aux quinze leçons de la campagne et aux expéditions. Pour apprendre à tourner la roue, choisir **Premiers pas · Duel guidé** sur un profil neuf.

Le menu conserve son thème. La musique change en surface et dans la prison de verre. Deux thèmes alternent en combat, avec une piste dédiée à la seconde phase. Les réactions vocales sont liées au volume des bruitages et peuvent être coupées dans les réglages.

[Accueil](screenshots/v860/accueil393.png) · [Combat](screenshots/v860/duels320.png) · [Brumelande](screenshots/v860/village.png) · [Figurines](screenshots/v860)

Après compilation, servir dist sur le port 3575 puis lancer `node v4/portal86.mjs` pour contrôler la navigation tactile et les changements de piste.

## Version 8.5.0 · À portée de lame

**Caméra 8.4** · Pendant la résolution, la caméra s’abaisse au contact, accompagne les projectiles et s’attarde sur les coups décisifs. Elle revient en plongée avant le prochain choix. Dans les réglages, activez **Caméra fixe en combat** pour garder la vue de dessus. Les mouvements réduits la désactivent aussi. Les animations rapides atténuent les changements de plan.

**Équipement 8.5** · Dans les Marches de Cendre, ouvrez **Sac → Essayer ma tenue en 3D**. Tournez le chevalier et comparez les objets du sac. Appliquer enregistre la tenue pour cette aventure. Annuler laisse le héros inchangé. Le heaume, les épaulières, les gantelets, les solerets, la cape et le bouclier sont décoratifs. Les runes équipées sur le profil apparaissent sur la poitrine. Les armes à deux mains et les dagues masquent le bouclier sans empêcher de jouer une technique de garde.

Les deux villages vendent trois nouvelles armes. L’arc de la lisière coûte 8 or et renforce les tirs. Les dagues de suie coûtent 12 or et ciblent les ennemis sans garde. Le bâton du veilleur coûte 18 or et favorise les attaques élémentaires. Les identifiants des anciens équipements sont conservés.

[Prise d’élan](screenshots/v850/elan.png) · [Contact](screenshots/v850/contact.png) · [Retour](screenshots/v850/retour.png) · [Essayage et figurines](screenshots/v850)

Après `npm run build`, servir dist sur le port 3575. Le script `node v4/shot84.mjs` avance l’horloge du navigateur pour capturer la première attaque à trois instants et vérifie la résolution. `node v4/fitting85.mjs` contrôle les achats, l’annulation, la personnalisation et la reprise.

## Version 8.3.0 · Acier et étoffes

Ouvrez **Figurines en 3D** depuis le sac du chevalier ou le cristal de combat. Touchez **＋** pour examiner le casque et le plastron, glissez pour faire tourner la pièce et choisissez une animation. Déplacez le curseur de vitesse vers zéro pour figer la pose.

- **8.2** Les cinq figurines Blender disposent chacune de trois niveaux de détail. Les reliefs de l’acier, la rugosité des tissus, les ombres dans les creux et le nouvel éclairage de la galerie rendent les volumes plus visibles. Le chevalier porte une cotte de mailles et un plumet articulé.
- **8.3** Le mouvement se propage des épaules jusqu’au bas de la cape. Les poignets et les appuis accompagnent le contact et la reprise de garde. Dans les Marches, les déplacements de plusieurs cases déclenchent la course.
- Les modèles 3D représentent environ 28 Mio dans le cache hors connexion. Les autres personnages et les variantes personnalisées de la version précédente restent disponibles. Les règles et le format des sauvegardes sont inchangés.

[Avant](screenshots/v810/chevalier393.png) · [Après](screenshots/v830/Chevalier393.png) · [Gros plan](screenshots/v830/portrait393.png) · [Galerie](screenshots/v830) · [Fabrication et mesures](models72/README.md)

## Version 8.1.0 · Les effigies

Touchez le cristal pendant la préparation ou ouvrez le sac dans les Marches, puis choisissez **Figurines en 3D**. Faites tourner la miniature, choisissez un geste et utilisez le curseur pour ralentir ou suspendre le mouvement. Retour vous ramène à la fiche précédente sans consommer de tour.

- **7.9.1** Le balayage de la Hache du guet ajoute 1 dégât de zone au lieu de 2. Le cœur Éclipse propose Percée astrale à la place de Siphon pour réduire les duels qui s’éternisent. Les combats déjà enregistrés conservent leurs secteurs.
- **8.0** Le Chevalier, le Squelette, le Gobelin et le Gardien ont des silhouettes et des postures distinctes. Nox partage les douze animations. Les autres classes et les tenues personnalisées hors des Marches conservent leurs modèles spécifiques. Les armes utilisent les familles visuelles épée, masse et hache.
- **8.1** Le déplacement suit les sièges. Le contact à 42 % de la frappe synchronise le geste avec les dégâts. La traînée suit la main armée. Une garde brisée projette des éclats et les résonances dessinent une double spirale. Le rendu de la carte ou du plateau se suspend dans la galerie.

[Chevalier](screenshots/v810/chevalier393.png) · [Gardien](screenshots/v810/gardien393.png) · [Combat](screenshots/v810/combat393.png) · [Exploration](screenshots/v810/map412.png)

### Reproduire les essais

Les fichiers Blender et leur générateur se trouvent dans [models72](models72). Régénérer les GLB avec Blender 4.3.2 via `blender -b -t 4 -P models72/build.py`. Ajouter `-- --blend` pour enregistrer les projets. Les mouvements sont définis sur une base de 60 images par seconde et interpolés à l’affichage. La cadence réelle dépend de l’appareil.

Lancer `npm ci && npm test && npm run build`, servir dist sur le port 3575 puis utiliser `STUDIO=1 WIDTH=393 SHOTS=../captures node v4/convergence.mjs`. Ajouter `MOTION=1` pour le rythme normal et `OFFLINE=1` pour la reprise hors ligne.

L’essai `node v4/audit791.mjs` joue 4 480 combats de mine avec 14 roues, 8 armes, 10 cristaux et 4 tirages par combinaison. Les bonus de statistiques de l’équipement sont neutralisés pour isoler les techniques. La stratégie privilégie les PV et les dégâts, sans sorts ni reliques. Les paires de runes varient avec les tirages, ce qui empêche de classer les runes indépendamment. Les colonnes donnent le groupe, les essais, les victoires, le taux de victoire, les tours moyens et les PV restants moyens.

[Avant](screenshots/v810/avant.txt) · [Après](screenshots/v810/apres.txt). La moyenne passe de 8,33 à 8,20 tours. La hache passe de 82,5 % à 75,9 % de victoires. Les roues restent inégales avec cette stratégie, entre 63,1 % et 90,9 %. Ces résultats concernent uniquement ce scénario automatisé.

## Version 7.9.0 · Convergence

Dans le menu **Runes**, associez Braise à Bastion. Ouvrez ensuite **Atelier**, glissez Frappe incendiaire sur une étoile et enregistrez. Lancez un combat libre. La résonance Égide ardente ajoute deux points de garde quand vous attaquez avec le feu. Touchez le cristal pour examiner les armes, les runes des deux camps et la règle du lieu.

- **7.6 · Techniques.** Les 60 identifiants, illustrations, raretés et niveaux sont conservés. Lame de bronze devient Frappe précise, Marteau du veilleur devient Coup puissant, Lame de feu devient Frappe incendiaire, Lame astrale devient Percée astrale, Salve devient Tir ciblé et Crosse devient Revers. Les familles physiques sont indiquées par Taille, Choc et Tir sur l’anneau fusionné. Dans les Marches, les propriétés viennent de l’arme du sac. En combat libre et en expédition, chaque archétype a une arme définie. Les apparences achetées restent cosmétiques.
- **7.7 · Anneau partagé.** Les emplacements étoilés sont garantis. La troisième carte provient des six autres, avec priorité aux gravures compatibles et à une attaque si les deux favorites sont défensives. La graine détermine la sélection. Les cercles turquoise identifient les trois techniques du héros, les triangles cuivrés les trois du groupe ennemi et les carrés ivoire les deux du lieu. Les améliorations des cartes du héros restent utilisables par quiconque arrive devant elles. Les huit sièges sont conservés sur tous les formats.
- **7.8 · Cristaux.** Le terrain ou le site impose son cristal dans les Marches. La Prison de verre conserve sa mutation de salle en salle. En expédition, les événements propres à chaque étape et les phases des boss sont préservés. Un combat libre tire un cœur parmi dix. Le cristal présente la règle exacte au toucher.
- **7.9 · Runes.** Équipez jusqu’à deux runes distinctes parmi 36. Les effets individuels se cumulent. Neuf paires disposent d’un bonus nommé. Les groupes et les boss affichent aussi leurs runes dans la fiche du cristal. Le Laboratoire permet de choisir le cœur, l’arme et les deux runes sur une copie du profil.

Les combats et expéditions déjà lancés conservent leur configuration. Les exercices de campagne et le défi quotidien gardent leurs roues imposées. Les résultats d’équilibrage sont des simulations sans sort ni relique, sur 32 graines par rencontre. La Tour donne 24 victoires, la Mine 21 et Janus 20. Le duel de la Tour commence sur une technique de rupture. Dans les Marches, Janus accorde 11 tours pour vaincre ses deux faces.

[Atelier](screenshots/v790/atelier320.png) · [Duo de runes](screenshots/v790/runes393.png) · [Anneau](screenshots/v790/combat393.png) · [Cristal](screenshots/v790/cristal320.png)

Pour tester, lancez `npm test` puis `npm run build`. Avec le dossier dist servi sur le port 3575, lancez `WIDTH=393 node v4/convergence.mjs`. La variable URL permet de viser une autre adresse et OFFLINE=1 vérifie le rechargement hors connexion.

## Version 7.5.0 · Les bivouacs des Marches

Dans **Aventure → Journal → La traversée**, comparez les routes vers Rochebrune. Chaque bouton indique les heures de marche jusqu’à destination. Le tracé et l’heure annoncée concernent la première halte. Les combats coûtent une heure supplémentaire. Touchez **+ Étape**, puis une case pour imposer un passage. Confirmez le trajet en une fois. Le temps reste suspendu pendant vos réflexions.

- **Rapide** minimise les heures. **Prudent** contourne les circuits des patrouilles. **Exploration** privilégie la brume et peut proposer une visite dans un lieu connu avec un détour de trois heures au maximum. Les options identiques sont regroupées. Le jeu signale les interceptions sans nommer les patrouilles cachées.
- **Horaires**. Départ à 6 h pour 12 h. Une case ou une salle coûte 1 h, une forêt 2 h, un marais ou un col 3 h. Le col révèle cinq cases et la prairie dégagée trois. Fouiller ou attendre coûte 1 h. Les fouilles de ruines et de marais rapportent une provision si le sac le permet.
- **Camp**. Trois provisions au départ, cinq au maximum. Un bivouac en utilise une et rend 25 % des PV maximum, 37,5 % en forêt. Sans provisions, le groupe récupère 10 % et repart pour 8 h. L’auberge facture 4 or pour une récupération complète. La caravane alterne entre Rochebrune les jours impairs et Brumelande les jours pairs. Elle réduit le prix des provisions de 2 à 1 or.
- **Nuit**. Lorsqu’il reste au plus deux heures, une prolongation facultative de quatre heures devient disponible. Chaque heure au-delà du budget quotidien coûte un PV, avec un minimum de 1 PV. Un combat engagé peut toujours se terminer. Aucune échéance globale.
- **Patrouilles**. Les circuits de deux ou trois cases sont disjoints. Les points orange annoncent le mouvement de la prochaine heure. Les pisteurs anticipent une position sur leur circuit en terrain découvert. La garde nocturne se déplace pendant la prolongation. Les patrouilles restent immobiles pendant le repos et les visites souterraines.
- **Combat**. Un seul effet de rencontre. La nuit donne 3 de protection initiale à l’ennemi. De jour, la forêt ajoute 1 aux attaques du héros, les ponts ou sentinelles donnent 4 de protection à l’ennemi, les roseaux ajoutent 2 aux gardes du héros. Les bottes du rôdeur et le sac d’explorateur occupent chacun l’emplacement de talisman.
- Les sauvegardes des Marches conservent leur journée, leur progression et leur équipement. Les anciens combats déjà commencés gardent leur configuration.

[Visite proposée](screenshots/v750/visit320.png) · [Trajet prudent](screenshots/v750/plan320.png) · [Camp](screenshots/v750/camp320.png)

Pour reproduire le test tactile après compilation, lancez un serveur local sur le dossier dist, puis exécutez `URL=http://localhost:3575/ WIDTH=412 node v4/routes75.mjs` en adaptant le port.

## Version 7.3.0 · La prison de verre

Dans **Aventure → Brumelande → Explorer**, choisissez **Descendre**. Depuis une autre région des Marches, ouvrez le journal et touchez **La prison de verre** pour retrouver l’entrée. Aucune réinitialisation nécessaire.

Sept salles à explorer. La clé de verre ouvre une seule serrure. Libérer Nox permet de récupérer jusqu’à 3 PV après chaque victoire dans cette aventure. Ouvrir la forge donne une hache qui renforce les attaques et les gardes une fois équipée. À la cloche, le sort des mineurs et la santé du Prévôt dépendent de votre décision. Une source et un geôlier facultatif permettent de préparer le combat.

[Captures et figurines](screenshots/v73) · Pour tester le parcours du donjon, ajoutez `VAULT=1` à la commande tactile ci-dessous. Le test prend la hache en largeur 320 et libère Nox aux autres formats.

## Version 7.2.0 · Les Marches de Cendre

Dans **Aventure**, touchez l’étoile près de Brumelande ou le nom de la quête, puis **Se déplacer**. Ouvrez la malle et dirigez-vous vers la Tour du Corbeau. Le journal permet de viser une quête secondaire à tout moment. Faites glisser la carte pour explorer, pincez pour zoomer et utilisez la cible pour retrouver le chevalier et le nord.

- 217 cases, 30 lieux, 8 patrouilles, 6 étapes principales et 5 quêtes annexes. Le relief secondaire, les caches et les patrouilles varient selon la graine. Les grands lieux gardent leur position.
- Retrouvez trois sceaux pour défier Janus. Au moulin, vous pouvez combattre, payer le grain ou sacrifier des PV. Votre santé persiste entre les combats. Une défaite vous ramène au dernier village et coûte jusqu’à 5 pièces d’or.
- Le chevalier utilise votre roue active, vos sorts, vos reliques et votre rune. Le sac contient les armes, armures et talismans de cette aventure. Achetez, vendez et faites halte dans les villages. Les victoires rapportent de l’XP au profil.
- La carte et l’affrontement en cours sont sauvegardés localement, séparément des autres modes. Pour recommencer uniquement cette région, ouvrez **? → Nouvelle aventure** sur la carte.

[Captures mobiles](screenshots/v72) · Tests du moteur avec `npm test`. Pour le parcours tactile, servez le dossier `dist` après compilation puis lancez `WIDTH=393 URL=http://localhost:3272/ node v4/adventure.mjs`. Définissez `MOTION=1` pour activer les mouvements et `SHOTS` pour enregistrer les images.

**Version 6.5.3 · Ringpack à 60 i/s**

[Film et bande originale](cinema) · Nouvelle partition orchestrale en stéréo, verrouillage des anneaux et bruitages des cartes synchronisés.

**Version 6.5.2 · Leçons animées**

Dans **Mon premier combat** ou **Campagne**, les flèches suivent les dalles, le déplacement du chevalier et le trajet des sorts. Les repères restent fixes avec les mouvements réduits. Pour les masquer, ouvrez **? → Jouer sans guidage**. [Captures mobiles](screenshots/v652).

**Version 6.5.1 · Le Sceau**

[Ouverture 3D du Ringpack](cinema) · Pour essayer le coffre sans dépenser de pack, ouvrez **Laboratoire → Ringpacks**. La cinématique suit les options de vitesse, de musique et de bruitages. Les mouvements réduits donnent directement les cartes. Le bouton **Passer** et la relecture conservent le même tirage.

**Version 6.5.0 · Voir et comprendre**

- Touchez **Mon premier combat** pour apprendre en jouant. Sur un profil déjà avancé, retrouvez les quinze leçons dans **Campagne**.
- Au troisième exercice, l’œil permet de comparer les rotations restantes. Touchez une ligne pour positionner la roue avant validation ou maintenez l’œil pour un aperçu. Touchez vos dégâts pour en voir le calcul.
- Le **Codex** du menu et du guide regroupe 297 fiches en dix familles. 293 permettent de passer au Laboratoire, qui travaille sur une copie de la partie. Le Gobelin, le Spectre, le Golem et l’Automate disposent uniquement de fiches.
- Les réglages proposent trois niveaux d’assistance sans effet sur les règles. Découverte affiche les calculs courts et les suggestions de combos. Standard réduit les indices. Expert laisse le détail au toucher.

[Captures mobiles](screenshots/v65) · Tests tactiles avec Chromium et Playwright via `WIDTH=393 URL=http://localhost:3000/ node v4/clarity.mjs` après compilation et lancement du serveur local sur le dossier `dist`.

**Version 6.3.0 · Le cadran volé**

Depuis le premier combat du menu, une pression sur la flèche gauche mène au neuvième duel. Vous avez six tours pour vaincre le Mage et l’Horloger. Aux tours impairs, le Mage peut faire taire votre rune au tour suivant. Aux tours pairs, l’Horloger cherche la rotation qui lui offre la meilleure attaque. Faites tomber Éclipse ou une dalle inactive devant celui qui s’apprête à agir. La ligne sous ses PV se met à jour immédiatement.

Sélectionnez un adversaire puis touchez son nom pour lire son comportement, son prochain siège et sa future carte. Le nouveau comportement concerne les nouveaux duels libres, les nouvelles expéditions et les essais du Laboratoire. La campagne et le défi quotidien gardent leurs scénarios. Une partie commencée avant la mise à jour conserve les anciens comportements.

- **Laboratoire → Phase II → Tester le combat → Résoudre** ouvre le deuxième anneau de Janus. La musique passe à *La scission*. L’option **Scission** permet toujours de commencer directement avec deux anneaux.
- **Laboratoire → Adversaires et tactiques** permet d’essayer 64 duos en choisissant une rencontre à deux ennemis ordinaires, et de comparer leurs décisions avec le comportement classique.
- Chaque arme a sa gestuelle. La caméra accompagne les coups décisifs. Les effets qui persistent sur les figurines signalent les états encore actifs. Les mouvements réduits et l’accélération sont disponibles dans les réglages.

<img src="screenshots/v63/cadran.png" width="216" alt="Mage et Horloger"> <img src="screenshots/v63/phase.png" width="216" alt="Janus après la scission"> <img src="screenshots/v63/intent.png" width="216" alt="Traque de l’Assassin">

[Audit de 60 dalles, 60 sorts et 36 runes](BALANCE63.md). Les mesures par carte portent sur un seul tour. Pour les duels complets, `node v4/duels63.mjs` fait jouer dix graines par rencontre au Chevalier avec sa roue de départ, ses sorts et Braise. Il choisit le meilleur résultat immédiat parmi les actions qu’il évalue. Il gagne 85 des 90 duels. En particulier, le nouveau duo reste accessible à une stratégie d’optimisation directe. Les simulations ne mesurent pas la difficulté ressentie par un joueur.

Pour vérifier les animations et la musique, lancer `node v4/phase63.mjs` sur la version servie au port 3000. Pour rejouer le duel et comparer les prévisions aux sauvegardes, lancer `ONE=1 REDUCED=1 node v4/hunts.mjs`. La variable `URL` permet de viser la version publiée.

**Version 6.1.0 · Le cœur de la roue**

- **Laboratoire → Foudre → Tester le combat → Résoudre** pour provoquer immédiatement une décharge sur une cible mouillée. Le sélecteur de combos prépare aussi les sept autres réactions. Un élément forcé remplace celui de vos attaques jusqu’à son retrait dans le Laboratoire.
- **Laboratoire → Scission** pour commencer avec deux anneaux contre Janus. Touchez le centre pour lire les huit modificateurs. Glissez sur le petit anneau ou utilisez les flèches du centre. Les deux anneaux partagent les mêmes PM.
- **Laboratoire → Ringpacks** pour ouvrir 99 coffres sur une copie de votre collection. **Collection complète** donne directement accès aux équipements. La flèche de retour au menu et le rechargement effacent les essais. Les préférences du Laboratoire ne modifient pas les règles des leçons de campagne.
- **Runes** permet d’équiper une des 36 runes et de fusionner ses fragments jusqu’au niveau V. Trois sont offertes au départ. En collection, renforcer une dalle d’attaque, de garde ou de soin profite aussi aux ennemis. Les nouvelles parties libres et expéditions prennent en compte votre équipement au départ. Une partie déjà commencée garde ses règles.
- **Combat libre** tire le décor et l’événement. Les leçons suivent un programme fixe. Le dernier combat de campagne et certains boss d’expédition ouvrent le second anneau à mi-vie.

<img src="screenshots/v61/lab.png" width="216" alt="Laboratoire"> <img src="screenshots/v61/spark.png" width="216" alt="Décharge préparée"> <img src="screenshots/v61/chest.png" width="216" alt="Animation du coffre">

Pour vérifier cette version, lancer `npm test` puis `node v4/stress61.mjs`. Ce dernier teste les 25 règles et les huit modes sur les modèles de roue avec un automate limité à un mouvement par tour. Il vérifie la stabilité des parties. Ses victoires ne mesurent pas la difficulté pour un joueur. Pour le parcours tactile, servir `dist` sur le port 3000 après `npm run build` et lancer `node v4/lab.mjs`. Les variables `URL`, `CHROME`, `SHOTS` et `ANIMATE=1` permettent de changer le site, le navigateur, le dossier des captures ou de conserver les animations.

**Les héros du seuil**

Choisissez votre héros dans **Grimoire → deuxième onglet**. Dans un nouveau combat libre ou une nouvelle expédition, touchez le blason en haut à gauche de la roue. À quatre points d’élan, vous pouvez préparer votre ultime, voir ses conséquences et annuler avant de résoudre. Les combats déjà commencés gardent leurs règles.

![Les cinq figurines de collection](screenshots/v56/figurines.png)

En expédition, touchez **La Traversée ↗** pour déplier la carte et choisir une branche. Pour rencontrer Vesper, empruntez le chemin ordinaire au quatrième combat. Pour Bront, prenez la voie élite. Gardez deux braises pour l’autel. Orion demande toujours quatre PV.

<img src="screenshots/v56/assassin.png" width="216" alt="L’Assassin"> <img src="screenshots/v56/atlas.png" width="216" alt="Embranchements de la Traversée"> <img src="screenshots/v56/bront.png" width="216" alt="Bront sur les glaces">

**Les chemins des astres**

Dans **Campagne → La maîtrise → Pluie d’acier**, lancez Marée puis cherchez la Foudre au tour suivant. Touchez ✦ pour lire le résultat avant de confirmer. Le **Grimoire → Synergies** explique les huit formules et compte vos réussites.

Dans **Partir en expédition**, cochez **Traversée**. Dix combats et cinq détours vous attendent. Après quatre victoires, ouvrez l’autel des astres pour défier Orion. Le sacrifice de 4 PV donne accès à un combat facultatif à la place du gardien de mi-parcours. La difficulté adaptative se désactive au départ.

<img src="screenshots/v54/shock393.png" width="216" alt="Décharge prévue"> <img src="screenshots/v54/detour4.png" width="216" alt="Pacte de l’autel"> <img src="screenshots/v54/chest.png" width="216" alt="Bilan de la traversée">

**Les adversaires de la roue**

Depuis le menu, utilisez les flèches autour du nom de la rencontre. Les numéros 5 à 8 ouvrent quatre combats libres, accessibles dès le départ. Sélectionnez le nom d’un ennemi pour le viser et touchez-le de nouveau pour inspecter sa carte. Le bouton **?** détaille les pouvoirs en jeu.

| Rencontre | À essayer |
| --- | --- |
| 05 · Le festin | Enflammez votre arme pour empêcher le Vampire de se soigner et de se déplacer. |
| 06 · Le dernier rite | Éliminez le Nécromancien en premier, puis achevez le Squelette au marteau. |
| 07 · Le reflet | Après avoir lancé un sort offensif, évitez de donner une attaque à la Mimique. Le Parasite éteint une attaque libre les tours pairs. |
| 08 · Le bastion | Approchez-vous de l’Archer ou attaquez le Colosse avec un marteau pour briser son armure. |

Les nouvelles règles s’appliquent aux nouveaux combats libres, aux nouvelles expéditions et à certaines épreuves du dernier chapitre. Les parties en cours et les défis quotidiens conservent leurs règles. Les options **Mouvements réduits** et **Animations rapides** restent dans les réglages.

[Voir les figurines et les captures](screenshots/v52)

**Le grimoire**. Commencez par **Campagne · Apprendre à jouer**. Les quinze combats vont du premier cran de roue au duel contre Janus. En leçon 4, glissez Braise sur la roue et regardez la prévision du Vampire. En leçon 7, préparez Marée puis Foudre sur la même cible.

<img src="screenshots/v5/braise.png" width="216" alt="Braise contre le Vampire"> <img src="screenshots/v5/library.png" width="216" alt="Grimoire"> <img src="screenshots/v5/nox412.png" width="216" alt="Nox">

Dans **Grimoire**, choisissez le héros et ses douze sorts. Consultez le bestiaire pour repérer les faiblesses et résistances. Dans **Atelier**, agencez huit dalles. Les deux camps utilisent vos dalles. La Mimique peut reproduire un sort offensif compatible pendant le tour suivant.

Dans **Collection**, ouvrez les Ringpacks, fabriquez des cartes parmi les 60 dalles et 60 sorts ou essayez les tenues en 3D. Chaque niveau rapporte un coffre. Les douze premiers sorts sont acquis. Votre collection et vos roues restent sur votre appareil.

**Partir en expédition** propose cinq combats ou une traversée de dix combats avec deux boss différents dans les six royaumes. Une première victoire débloque la première des dix ascensions. Le serment des cendres reste facultatif.

**Défi du jour** propose chaque jour à minuit UTC une roue imposée face à deux ennemis prêts à attaquer. Le moteur vérifie que le délai est réalisable sans relique. Le record local privilégie la victoire la plus rapide, puis les PV restants. Le combat libre conserve sa propre sauvegarde.

En combat, touchez les dégâts de votre héros pour voir le calcul. Le bouton **?** ouvre le guide et son **Codex illustré**. Dans les premières leçons, vous pouvez revoir les explications ou jouer sans guidage.

Pour recommencer à zéro, ouvrez **Réglages** puis **Réinitialiser le jeu**. Seul **Effacer ma progression** confirme la suppression définitive dans ce navigateur. Pour rejouer une leçon, choisissez-la dans la campagne sans rien effacer.

## Installation et mises à jour

Ouvrez le jeu dans Chrome sur Android puis touchez **Installer**. Après le premier chargement complet, l’application fonctionne hors ligne. Les mises à jour se téléchargent en ligne et s’appliquent au menu. Pour vérifier manuellement, ouvrez **Réglages** puis **Vérifier les mises à jour**.

Le site publie un seul jeu. Les anciens favoris redirigent vers le menu actuel. Les sauvegardes locales sont indépendantes des fichiers du jeu et restent sur l’appareil.

## Développement

Avec Node 22 ou plus récent, lancez `npm ci`, `npm test` puis `npm run build`. Servez le dossier généré avec `python3 -m http.server 3000 --directory dist`. Les tests tactiles utilisent `npm run test:v4` et les tests d’installation et de mise à jour utilisent `node pwa.test.mjs`.
