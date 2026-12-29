# RINGFALL V · L’anneau partagé

**[Jouer à Ringfall](https://madec01.github.io/ringfall/)** · [Règles et essais](V4.md) · [60 cartes et 14 modèles](v4/catalogue.md) · [Crédits](CREDITS.md)

Un jeu tactique en français de MaDeC Games. Construisez votre anneau de huit cartes puis utilisez deux points de manœuvre pour tourner la roue ou déplacer votre chevalier. Les adversaires jouent les mêmes cartes.

**Version 5.0.1 · Le grimoire**. Commencez par **Campagne · Apprendre à jouer**. Les quinze combats vont du premier cran de roue au duel contre Janus. En leçon 4, glissez Braise sur la roue et regardez la prévision du Vampire. En leçon 7, préparez Marée puis Foudre sur la même cible.

<img src="screenshots/v5/braise.png" width="216" alt="Braise contre le Vampire"> <img src="screenshots/v5/library.png" width="216" alt="Grimoire"> <img src="screenshots/v5/nox412.png" width="216" alt="Nox">

Dans **Grimoire**, choisissez le héros et ses douze sorts. Consultez le bestiaire pour repérer les faiblesses et résistances. Dans **Atelier**, agencez huit dalles. Les deux camps utilisent vos dalles. Seul le héros utilise vos sorts.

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
