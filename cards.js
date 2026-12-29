// Les règles lisent des ordres sérialisables, jamais de code issu de la sauvegarde.
export const cards = []
const families = [
  'Rouages',
  'Sortilèges',
  'Remparts',
  'Arsenal',
  'Alchimie',
  'Destin',
]
function c(name, cost, family, quote, desc, commands) {
  const id = cards.length,
    k = id % 60
  const rarity = k < 24 ? 0 : k < 42 ? 1 : k < 54 ? 2 : 3
  const kind = commands.startsWith('@') ? 'ring' : 'enemy'
  const ops = commands.replace(/^@/, '').split(' ')
  // Ces cartes retournent au fond du deck au lieu de passer par la défausse.
  const persistent = [
    1, 4, 8, 17, 22, 26, 33, 39, 46, 54, 61, 64, 68, 73, 78, 82, 88, 99, 106,
    116,
  ].includes(id)
  cards.push({
    id,
    name,
    cost,
    family: families[family],
    quote,
    desc,
    kind,
    ops,
    rarity,
    persistent,
  })
}
c(
  'Brèche',
  1,
  2,
  'Chaque mur possède une porte.',
  'Dissipe et interdit la protection de la cible ce tour.',
  'shatter breach',
)
c(
  'Inversion',
  1,
  0,
  'Deux dents ont changé de maître.',
  'Échange votre glyphe et son voisin horaire.',
  '@swap:4:5',
)
c(
  'Entrave',
  2,
  1,
  'Le fer se souvient du froid.',
  '−8 à l’attaque de la cible ce tour.',
  'weak:8',
)
c(
  'Élan',
  1,
  0,
  'La roue devance la main.',
  'Tourne de deux crans horaires.',
  '@spin:2',
)
c(
  'Reflux',
  1,
  0,
  'Même la mer recule.',
  'Tourne de deux crans antihoraires.',
  '@spin:-2',
)
c(
  'Aiguille',
  1,
  0,
  'Le passé est à portée de doigt.',
  'Échange votre glyphe et son voisin antihoraire.',
  '@swap:4:3',
)
c(
  'Face cachée',
  2,
  0,
  'Sous la roue dort son reflet.',
  'Échange votre glyphe avec celui d’en face.',
  '@swap:4:0',
)
c(
  'Rosée',
  1,
  4,
  'La crypte respire.',
  'Mouille la cible pour deux tours.',
  'wet',
)
c('Givre', 1, 4, 'Un souffle suffit.', 'Gèle la cible pour deux tours.', 'ice')
c(
  'Cautère',
  1,
  4,
  'La flamme sèche la plaie.',
  'Supprime vos états et réduit l’attaque ciblée de 2.',
  'clean weak:2',
)
c(
  'Dérobade',
  1,
  3,
  'Une botte oubliée.',
  'Réinitialise votre répétition et vise cet ennemi.',
  'reset aim',
)
c(
  'Cendre',
  1,
  1,
  'La pierre garde la chaleur.',
  'Grave Terre sur la cible et réduit son attaque de 2 ce tour.',
  'etch:1:Terre weak:2',
)
c(
  'Dague',
  1,
  3,
  'La pointe cherche une faille.',
  'Vise la cible et ajoute 4 à votre Épée.',
  'aim Épée:4',
)
c(
  'Carquois',
  1,
  3,
  'Une plume pour chaque tombe.',
  'Vise la cible et ajoute 5 à votre Arc.',
  'aim Arc:5',
)
c(
  'Enclume',
  1,
  3,
  'Frappe au troisième son.',
  'Vise la cible et ajoute 4 à votre Marteau.',
  'aim Marteau:4',
)
c(
  'Digue',
  1,
  2,
  'La crue se brise ici.',
  'Mouille la cible et ajoute 3 à votre Bouclier.',
  'wet Bouclier:3',
)
c(
  'Fiole vide',
  0,
  4,
  'À la dernière goutte.',
  'Retire une dose de soin à la cible.',
  'dry',
)
c(
  'Étau',
  1,
  0,
  'Le centre ne bouge jamais.',
  'Échange les glyphes des deux adversaires.',
  '@swap:7:1',
)
c(
  'Poussière',
  0,
  1,
  'Un nom gravé s’efface.',
  'Remplace la propriété ciblée par Simple.',
  'etch:2:Simple',
)
c(
  'Lanterne',
  1,
  5,
  'Le jour perce la voûte.',
  'Réduit la malédiction de 2 ce tour et vise la cible.',
  'curse:2 aim',
)
c(
  'Parade',
  1,
  2,
  'L’acier répond à l’acier.',
  'Vise la cible et protège de 3 ce tour.',
  'aim ward:3',
)
c(
  'Vapeur',
  1,
  4,
  'Ainsi fondent les larmes.',
  'Mouille la cible et dégèle votre héros.',
  'wet thaw',
)
c(
  'Crochet',
  1,
  0,
  'La serrure tourne à gauche.',
  'Avance d’un cran horaire et gagne 1 de protection.',
  '@spin:1 ward:1',
)
c(
  'Pignon',
  1,
  0,
  'Les heures mordent.',
  'Recule d’un cran et ajoute 1 à votre attaque.',
  '@spin:-1 attack:1',
)
// Cartes rares
c(
  'Chassé-croisé',
  2,
  0,
  'Le chasseur porte la marque.',
  'Échange vos actions avec la cible.',
  'steal:0',
)
c(
  'Transfusion',
  1,
  4,
  'Le sang prend la couleur du ciel.',
  'Échange vos éléments avec la cible et la vise.',
  'steal:1 aim',
)
c(
  'Faux serment',
  1,
  5,
  'La promesse change de bouche.',
  'Échange vos propriétés avec la cible.',
  'steal:2',
)
c(
  'Marée',
  2,
  4,
  'Les niches se remplissent.',
  'Mouille les deux ennemis et change votre élément en Foudre.',
  'bothWet hero:1:Foudre',
)
c(
  'Banquise',
  2,
  4,
  'Deux ombres sous la glace.',
  'Gèle les deux adversaires.',
  'bothIce',
)
c(
  'Demi-tour',
  2,
  0,
  'La lune tourne le dos.',
  'Tourne de quatre crans.',
  '@spin:4',
)
c(
  'Reflet',
  2,
  0,
  'Les miroirs mentent à gauche.',
  'Inverse la couronne autour de votre axe.',
  '@mirror',
)
c(
  'Insomnie',
  1,
  1,
  'Les morts peinent à dormir.',
  'Vise la cible, ajoute 4 à votre attaque si elle est gelée.',
  'aim frozen:4',
)
c(
  'Siphon',
  2,
  2,
  'Tout rempart a son prix.',
  'Vole la protection de la cible pour ce tour.',
  'drainShield shatter',
)
c(
  'Suture',
  1,
  4,
  'Recoudre le fil du destin.',
  'Vise la cible et renforce votre Soin de 6.',
  'aim Soin:6',
)
c(
  'Sel noir',
  1,
  4,
  'Un grain dans le calice.',
  'Retire une dose à la cible et la mouille.',
  'dry wet',
)
c(
  'Basalte',
  2,
  2,
  'Du feu naît la roche.',
  'Gagne 6 de protection et change l’élément ciblé en Feu.',
  'ward:6 etch:1:Feu',
)
c(
  'Dissolution',
  1,
  1,
  'La rouille chante sous la pluie.',
  'Détruit le bouclier ciblé et mouille son porteur.',
  'shatter wet',
)
c(
  'Dernier mot',
  2,
  5,
  'Nul ne répondra.',
  'Vise la cible et ajoute 8 à votre attaque si elle a 25 PV ou moins.',
  'aim finish:8',
)
c(
  'Trempe',
  1,
  3,
  'Un bain de nuit durcit le fer.',
  'Vise la cible et ajoute 5 à votre attaque d’Eau.',
  'aim Eau:5',
)
c(
  'Cliquet',
  1,
  0,
  'Un pas pour trois dents.',
  'Effectue un cycle horaire entre les trois figurines.',
  '@cycle:1',
)
c(
  'Fausse piste',
  1,
  0,
  'Le gobelin a perdu sa trace.',
  'Échange le glyphe du Gobelin avec celui d’en face.',
  '@swap:1:5',
)
c(
  'Retour',
  1,
  0,
  'Les os oublient leur place.',
  'Échange le glyphe du Squelette avec celui d’en face.',
  '@swap:7:3',
)
// Épiques
c(
  'Rupture',
  2,
  1,
  'Le néant a faim.',
  'Inscrit Vide à la place de l’action ciblée.',
  'etch:0:Vide',
)
c(
  'Moisson',
  2,
  3,
  'La faux touche les deux rives.',
  'Vise la cible et grave Zone sur votre propriété.',
  'aim hero:2:Zone',
)
c(
  'Fissure',
  3,
  3,
  'La pierre crie sous le poids.',
  'Vise la cible, la gèle et grave Marteau devant vous.',
  'hero:0:Marteau ice aim',
)
c(
  'Feu follet',
  2,
  1,
  'Deux feux pour un secret.',
  'Vise la cible et grave Feu et Double devant vous.',
  'aim hero:1:Feu hero:2:Double',
)
c(
  'Remontoir',
  2,
  0,
  'Une minute rendue au monde.',
  'Tourne de trois crans horaires et efface votre répétition.',
  '@spin:3 reset',
)
c(
  'Nuit blanche',
  2,
  5,
  'L’aube attendra.',
  'Réduit la malédiction de 6 et gèle la cible.',
  'curse:6 ice',
)
c(
  'Échine',
  2,
  2,
  'Les anciens veillent encore.',
  'Gagne 4 de protection et réduit l’attaque ciblée de 5.',
  'ward:4 weak:5',
)
c(
  'Coup royal',
  2,
  3,
  'La couronne pèse sur la lame.',
  'Vise la cible, grave Épée et Percée devant vous.',
  'aim hero:0:Épée hero:2:Percée',
)
c(
  'Sablier',
  2,
  0,
  'Les grains remontent la pente.',
  'Tourne de trois crans antihoraires et purge vos états.',
  '@spin:-3 clean',
)
c(
  'Rappel',
  2,
  4,
  'Le flacon se remplit de pluie.',
  'Vole une dose si possible et gèle la cible.',
  'dose ice',
)
c(
  'Éclipse',
  2,
  1,
  'La lumière a une dette.',
  'Vise la cible, grave Ombre et Drain devant vous.',
  'aim hero:1:Ombre hero:2:Drain',
)
c(
  'Étincelle',
  2,
  4,
  'Le cuivre attire le ciel.',
  'Mouille et vise la cible, ajoute 5 à votre attaque de Foudre.',
  'wet aim Foudre:5',
)
// Légendaires
c(
  'L’Heure brisée',
  2,
  5,
  'Le temps trébuche entre deux coups.',
  'Tourne d’un cran horaire puis annule ce cran après votre action.',
  '@spin:1 rewind',
)
c(
  'Palimpseste',
  3,
  0,
  'Les noms se volent à minuit.',
  'Échange vos trois glyphes avec ceux de la cible.',
  'steal:0 steal:1 steal:2',
)
c(
  'Citadelle',
  3,
  2,
  'Ses murs ont tenu mille ans.',
  'Gagne 12 de protection, brise le bouclier ciblé et annule l’événement prévu ce tour.',
  'ward:12 shatter cancel',
)
c(
  'Noyade',
  3,
  4,
  'Le ciel tombe dans le puits.',
  'Mouille les deux ennemis, grave Foudre et Zone devant vous et vise la cible.',
  'bothWet hero:1:Foudre hero:2:Zone aim',
)
c(
  'Souveraine',
  3,
  3,
  'La lame connaît son nom.',
  'Vise la cible, grave Épée, Feu et Double devant vous et efface votre répétition.',
  'aim hero:0:Épée hero:1:Feu hero:2:Double reset',
)
c(
  'Pacte d’hiver',
  3,
  1,
  'Le gel réclame les vivants.',
  'Gèle les ennemis et grave Vide sur la cible, même sur une couronne gelée.',
  'bothIce etch:0:Vide',
)
// Extension
c(
  'Ressort',
  1,
  0,
  'Le bronze bondit.',
  'Échange votre glyphe avec le deuxième voisin horaire.',
  '@swap:4:6',
)
c(
  'Contrepoids',
  1,
  0,
  'La masse tombe à rebours.',
  'Échange votre glyphe avec le deuxième voisin antihoraire.',
  '@swap:4:2',
)
c(
  'Guetteur',
  1,
  0,
  'La tour voit les deux tombes.',
  'Échange le glyphe du Squelette avec son voisin horaire.',
  '@swap:7:0',
)
c(
  'Larcin',
  1,
  0,
  'Un tintement dans la poche.',
  'Échange le glyphe du Gobelin avec son voisin antihoraire.',
  '@swap:1:0',
)
c(
  'Fugue',
  1,
  0,
  'La ronde change de sens.',
  'Cycle antihoraire entre les trois figurines.',
  '@cycle:-1',
)
c(
  'Cire',
  1,
  1,
  'La flamme a scellé la cire.',
  'Grave Feu sur l’ennemi et réduit son attaque de 4.',
  'etch:1:Feu weak:4',
)
c(
  'Pavé',
  1,
  2,
  'La rue devient un mur.',
  'Grave Terre devant vous et vise la cible.',
  'hero:1:Terre aim',
)
c(
  'Luciole',
  1,
  4,
  'Le ciel tient dans une cage.',
  'Grave Foudre devant vous et vise la cible.',
  'hero:1:Foudre aim',
)
c(
  'Déluge',
  1,
  4,
  'La pluie frappe les vitraux.',
  'Grave Eau devant vous, purge vos états et vise la cible.',
  'hero:1:Eau clean aim',
)
c(
  'Fumée',
  1,
  1,
  'Les yeux brûlent.',
  'Remplace l’élément ciblé par Ombre et votre propriété par Percée.',
  'etch:1:Ombre hero:2:Percée',
)
c(
  'Flèche',
  1,
  3,
  'Une ligne jusqu’au cœur.',
  'Grave Arc devant vous et vise la cible.',
  'hero:0:Arc aim',
)
c(
  'Silex',
  1,
  3,
  'Le frottement fait naître le feu.',
  'Grave Feu devant vous et vise la cible.',
  'hero:1:Feu aim',
)
c(
  'Miroitement',
  1,
  1,
  'La glace suit le regard.',
  'Grave Glace devant vous et vise la cible.',
  'hero:1:Glace aim',
)
c(
  'Paume',
  1,
  2,
  'Une main arrête la lame.',
  'Grave Bouclier devant vous et réduit l’attaque ciblée de 1.',
  'hero:0:Bouclier weak:1',
)
c(
  'Bandage',
  1,
  4,
  'Le tissu garde la mémoire.',
  'Grave Soin devant vous et retire une dose à la cible.',
  'hero:0:Soin dry',
)
c(
  'Longue-vue',
  0,
  3,
  'Le duel commence au loin.',
  'Vise la cible et ajoute 3 à votre attaque si elle a un bouclier.',
  'aim armored:3',
)
c(
  'Ronce',
  1,
  2,
  'La haie pousse entre les os.',
  'Réduit l’attaque de chaque ennemi de 2.',
  'allWeak:2',
)
c(
  'Prisme',
  1,
  1,
  'Toute terre contient un cristal.',
  'Vise la cible et ajoute 5 à votre attaque de Terre.',
  'aim Terre:5',
)
c(
  'Croc',
  1,
  3,
  'Un goût de métal.',
  'Vise la cible et ajoute 4 à votre attaque avec Drain.',
  'aim Drain:4',
)
c(
  'Oubli',
  0,
  5,
  'Les souvenirs tombent en neige.',
  'Efface votre répétition et la dernière action de la cible.',
  'reset forget',
)
c(
  'Corset',
  1,
  2,
  'Le cuir serre les côtes.',
  'Vise la cible et réduit son attaque de 3 ce tour.',
  'aim weak:3',
)
c(
  'Corbeau',
  1,
  5,
  'Son cri revient trois fois.',
  'Grave Écho devant vous et vise la cible.',
  'hero:2:Écho aim',
)
c(
  'Éclat',
  1,
  4,
  'Le verre attire les étincelles.',
  'Mouille la cible et ajoute 2 à votre attaque avec Simple.',
  'wet Simple:2',
)
c(
  'Pointe',
  1,
  3,
  'Plus mince que la pluie.',
  'Vise la cible et ajoute 4 à votre attaque avec Percée.',
  'aim Percée:4',
)
// Rares
c(
  'Griffes',
  2,
  3,
  'La bête garde ses proies.',
  'Grave Drain devant vous et réduit l’attaque ciblée de 4.',
  'hero:2:Drain weak:4',
)
c(
  'Mue',
  2,
  4,
  'La peau ancienne devient cuirasse.',
  'Purge vos états et gagne 5 de protection, vise la cible.',
  'clean ward:5 aim',
)
c(
  'Carré',
  2,
  0,
  'Quatre cloches, une voix.',
  'Échange les glyphes opposés sur les deux diagonales.',
  '@swap:1:5 swap:7:3',
)
c(
  'Cloche',
  2,
  0,
  'Le battant frappe midi.',
  'Échange les positions opposées sur les axes vertical et horizontal.',
  '@swap:0:4 swap:2:6',
)
c(
  'Périgée',
  2,
  0,
  'La lune frôle le tombeau.',
  'Avance de deux crans horaires puis échange les glyphes ennemis.',
  '@spin:2 swap:1:7',
)
c(
  'Apogée',
  2,
  0,
  'La lune s’efface au loin.',
  'Recule de deux crans puis échange votre glyphe avec celui d’en face.',
  '@spin:-2 swap:0:4',
)
c(
  'Bastion',
  2,
  2,
  'La pierre survit au maître.',
  'Grave Terre et Bouclier devant vous et vise la cible.',
  'hero:1:Terre hero:0:Bouclier aim',
)
c(
  'Carême',
  2,
  5,
  'La faim aiguise les sens.',
  'Vise la cible et ajoute 7 à votre attaque si vous n’avez plus de dose.',
  'aim empty:7',
)
c(
  'Souillure',
  2,
  4,
  'Le remède a tourné.',
  'Retire une dose à la cible et remplace son action par Soin.',
  'dry etch:0:Soin',
)
c(
  'Crosse',
  2,
  3,
  'Le bois assomme aussi.',
  'Grave Arc devant vous et réduit l’attaque ciblée de 5.',
  'hero:0:Arc weak:5',
)
c(
  'Grêle',
  2,
  4,
  'Les grêlons marquent les vivants.',
  'Gèle et mouille la cible.',
  'ice wet',
)
c(
  'Nœud',
  2,
  1,
  'La corde étouffe le chant.',
  'Réduit de 5 l’attaque ciblée et remplace sa propriété par Simple.',
  'weak:5 etch:2:Simple',
)
c(
  'Épervier',
  2,
  3,
  'La griffe cherche la chair.',
  'Vise la cible et ajoute 6 à votre attaque si elle est mouillée.',
  'aim damp:6',
)
c(
  'Courroux',
  2,
  5,
  'La douleur nous réveille.',
  'Vise la cible et ajoute 7 à votre attaque à mi-vie ou moins.',
  'aim rage:7',
)
c(
  'Cavalcade',
  2,
  3,
  'Le sabot brise le rythme.',
  'Réinitialise votre répétition, vise la cible et ajoute 3 à votre attaque.',
  'reset aim attack:3',
)
c(
  'Suaire',
  2,
  2,
  'Le lin cache les plaies.',
  'Réduit la malédiction de 4 et l’attaque ciblée de 3.',
  'curse:4 weak:3',
)
c(
  'Limon',
  2,
  4,
  'Le marais réclame un tribut.',
  'Mouille les ennemis et réduit de 4 l’attaque de la cible.',
  'bothWet weak:4',
)
c(
  'Trombe',
  2,
  0,
  'La roue vacille au vent.',
  'Effectue un cycle horaire entre figurines puis avance d’un cran horaire.',
  '@cycle:1 spin:1',
)
// Épiques
c(
  'Pénombre',
  2,
  1,
  'La nuit frappe deux fois.',
  'Grave Ombre et Double devant vous et vise la cible.',
  'hero:1:Ombre hero:2:Double aim',
)
c(
  'Couleuvrine',
  2,
  3,
  'Le tonnerre traverse la nef.',
  'Grave Arc et Foudre devant vous et vise la cible.',
  'hero:0:Arc hero:1:Foudre aim',
)
c(
  'Croisade',
  2,
  2,
  'Les pèlerins portent le fer.',
  'Vise la cible et ajoute 5 à votre attaque et 4 de protection.',
  'aim attack:5 ward:4',
)
c(
  'Pression',
  2,
  4,
  'Tout barrage finit par céder.',
  'Vole la protection de la cible ce tour et la gèle.',
  'drainShield shatter ice',
)
c(
  'Volute',
  2,
  0,
  'Une spirale emporte les aiguilles.',
  'Tourne de quatre crans puis inverse la couronne autour de votre axe.',
  '@spin:4 mirror',
)
c(
  'Guérison',
  2,
  4,
  'Les sources percent les murs.',
  'Vole une dose si possible et grave Soin devant vous.',
  'dose hero:0:Soin',
)
c(
  'Frelon',
  2,
  3,
  'Le dard traverse le métal.',
  'Vise la cible, détruit son bouclier et ajoute 5 à votre attaque.',
  'aim shatter attack:5',
)
c(
  'Salve',
  2,
  3,
  'Les traits obscurcissent le ciel.',
  'Grave Arc et Zone devant vous, efface votre répétition et vise la cible.',
  'hero:0:Arc hero:2:Zone reset aim',
)
c(
  'Cri du puits',
  2,
  1,
  'L’abîme répond.',
  'Grave Écho devant vous, ajoute 4 à votre attaque et gèle la cible.',
  'hero:2:Écho attack:4 ice',
)
c(
  'Silence',
  2,
  5,
  'Les prières se taisent.',
  'Réduit les attaques ennemies de 5 et retire une dose à la cible.',
  'allWeak:5 dry',
)
c(
  'Vigile',
  2,
  2,
  'Seul le gardien ne dort pas.',
  'Réduit la malédiction de 5, vole la protection ciblée ce tour.',
  'curse:5 drainShield shatter',
)
c(
  'Corrosion',
  2,
  4,
  'La pluie dévore les statues.',
  'Brise le bouclier ciblé et grave Eau et Zone devant vous.',
  'shatter hero:1:Eau hero:2:Zone',
)
// Légendaires
c(
  'Ciel fendu',
  3,
  4,
  'La voûte tremble et se déchire.',
  'Vise et mouille la cible, grave Arc, Foudre et Double devant vous.',
  'aim wet hero:0:Arc hero:1:Foudre hero:2:Double',
)
c(
  'Avalanche',
  3,
  3,
  'La montagne s’effondre sur son roi.',
  'Vise et gèle la cible, grave Marteau et Zone devant vous.',
  'aim ice hero:0:Marteau hero:2:Zone',
)
c(
  'Roi de cuivre',
  3,
  0,
  'Les rouages s’inclinent.',
  'Échange les glyphes ennemis, avance d’un cran horaire et gagne 10 de protection.',
  '@swap:1:7 spin:1 ward:10',
)
c(
  'Éternité',
  3,
  5,
  'Le soleil refuse de mourir.',
  'Reporte le prochain événement d’un tour, réduit la malédiction de 9, gèle la cible et gagne 6 de protection.',
  'curse:9 ice ward:6 delay',
)
c(
  'Garde noire',
  3,
  2,
  'La nuit a ses sentinelles.',
  'Réduit les attaques ennemies de 8, détruit le bouclier ciblé et grave Drain devant vous.',
  'allWeak:8 shatter hero:2:Drain',
)
c(
  'Faucheuse',
  3,
  1,
  'La mort compte ses dettes.',
  'Vise la cible, grave Zone devant vous et ajoute 10 à votre attaque si elle a 25 PV ou moins.',
  'aim hero:2:Zone finish:10',
)
