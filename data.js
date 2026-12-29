export const rings = [
  ['Vide', 'Bouclier', 'Arc', 'Soin', 'Épée', 'Marteau', 'Bouclier', 'Épée'],
  ['Eau', 'Terre', 'Ombre', 'Foudre', 'Feu', 'Glace', 'Feu', 'Glace'],
  ['Drain', 'Simple', 'Percée', 'Zone', 'Simple', 'Écho', 'Zone', 'Double'],
]
export const encounter = [
  { name: 'Chevalier', slot: 4, max: 65, doses: 2 },
  { name: 'Squelette', slot: 7, max: 92, doses: 1 },
  { name: 'Gobelin', slot: 1, max: 79, doses: 1 },
]
export const cards = [
  {
    name: 'Brèche',
    cost: 1,
    kind: 'enemy',
    desc: 'Dissipe la protection de la cible et bloque tout nouveau bouclier sur elle ce tour.',
  },
  {
    name: 'Inversion',
    cost: 1,
    kind: 'ring',
    desc: 'Échange votre glyphe avec son voisin dans le sens horaire. L’échange est permanent.',
  },
  {
    name: 'Entrave',
    cost: 2,
    kind: 'enemy',
    desc: 'Réduit de 8 la puissance d’attaque de la cible pour ce tour.',
  },
  {
    name: 'Élan',
    cost: 1,
    kind: 'ring',
    desc: 'Avance la couronne de deux crans dans le sens horaire pour 1 PA.',
  },
]
export const statuses = {
  wet: { name: 'Mouillé', duration: 2 },
  frozen: { name: 'Gelé', duration: 2 },
}
export const weapons = { Épée: 10, Marteau: 11, Arc: 9 }
export const help = `
<p>Alignez les trois glyphes sous votre figurine. Les ennemis utilisent les mêmes couronnes. Glissez sur un anneau pour le tourner d’un cran (1 PA). Touchez un adversaire pour le viser. Utilisez au plus une carte par tour.</p>
<p><b>Ordre fixe</b> · Chevalier, Squelette, Gobelin. Une figurine vaincue perd son action. Maintenez une intention pour lire le calcul exact. Les positions et les échanges persistent.</p>
<p><b>Armes</b> · Épée 10, Arc 9, Marteau 11. Les ennemis frappent avec 4 de moins. Chaque répétition consécutive de votre arme lui retire 5 de puissance (−5, −10…). Le Squelette gagne 4 en attaque les tours impairs. Le Gobelin gagne 4 en attaque les tours pairs. Sur Bouclier, il protège votre cible si elle vit, sinon lui-même.</p>
<p><b>Bouclier</b> · 10 de protection jusqu’à la prochaine action de son créateur. Pas de cumul, la valeur la plus haute prévaut. <b>Soin</b> · 11 PV, deux doses pour vous, une par ennemi. <b>Vide</b> · passe le tour.</p>
<p><b>Éléments d’attaque</b> · Feu brûle (+2). Glace gèle (−3 en attaque). Marteau sur gel provoque une fracture (+7). Eau mouille. Foudre sur mouillé (+6) inflige aussi 5 à l’autre ennemi. Ombre vole 2 PV si la frappe blesse. Gel et humidité nécessitent une blessure. Ils sont consommés par leur réaction ou prennent fin au terme du tour suivant. Terre ajoute 5 au bouclier.</p>
<p><b>Propriétés</b> · Simple ne modifie rien. Double ajoute la moitié de la base. Écho ajoute 8 si l’action est répétée. Zone propage 60 % de la puissance à l’autre allié ou adversaire. Percée ignore la protection. Drain rend 3 PV si la frappe blesse. Les dégâts secondaires n’activent aucune réaction.</p>
<p><b>Malédiction</b> · Dès le tour 4, perdez des PV à la fin de chaque tour tant qu’un ennemi vit. Ces dégâts ignorent les boucliers et augmentent de 1 par tour.</p>`
