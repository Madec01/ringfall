# RINGFALL IV · L’anneau partagé

**[Jouer à Ringfall](https://madec01.github.io/ringfall/)** · [Règles et essais](V4.md) · [60 cartes et 14 modèles](v4/catalogue.md) · [Crédits](CREDITS.md)

Un jeu tactique en français de MaDeC Games. Construisez votre anneau de huit cartes puis utilisez deux points de manœuvre pour tourner la roue ou déplacer votre chevalier. Les adversaires jouent les mêmes cartes.

**Version 4.4.0 · Les cinq sceaux** — Choisissez « Partir en expédition ». Les cinq rencontres sont tirées parmi 17, avec deux embranchements et trois boss possibles. Après chaque étape, cumulez des reliques passives ou acceptez un marché mystérieux. Le serment des cendres limite votre départ à 20 PV et rapporte 20 ambres si vous gagnez.

<img src="screenshots/v44/map.png" width="216" alt="Carte du voyage"> <img src="screenshots/v44/nox412.png" width="216" alt="Nox"> <img src="screenshots/v44/loot.png" width="216" alt="Ringpack">

Dans **Collection**, ouvrez vos Ringpacks, fabriquez des cartes ou essayez les tenues en 3D. Chaque niveau rapporte un coffre. Les cartes des trois roues enregistrées et de la roue Équilibre sont acquises au premier lancement de cette version. En combat libre, vous pouvez toujours essayer les 60 cartes. La sauvegarde reste locale.

**Défi du jour** propose chaque jour à minuit UTC une roue imposée face à deux ennemis prêts à attaquer. Le moteur vérifie que le délai est réalisable sans relique. Le record local privilégie la victoire la plus rapide, puis les PV restants. Le combat libre conserve sa propre sauvegarde.

## Installation et mises à jour

Ouvrez le jeu dans Chrome sur Android puis touchez **Installer**. Après le premier chargement complet, l’application fonctionne hors ligne. Les mises à jour se téléchargent en ligne et s’appliquent au menu. Pour vérifier manuellement, ouvrez **Réglages** puis **Vérifier les mises à jour**.

Le site publie un seul jeu. Les anciens favoris redirigent vers le menu actuel. Les sauvegardes locales sont indépendantes des fichiers du jeu et restent sur l’appareil.

## Développement

Avec Node 22 ou plus récent, lancez `npm ci`, `npm test` puis `npm run build`. Servez le dossier généré avec `python3 -m http.server 3000 --directory dist`. Les tests tactiles utilisent `npm run test:v4` et les tests d’installation et de mise à jour utilisent `node pwa.test.mjs`.
