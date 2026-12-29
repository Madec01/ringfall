// All board decisions depend only on the recorded turn and ring positions.
export const boards = [
  {
    name: 'La Crypte',
    desc: 'Trois couronnes indépendantes. Chaque rotation affecte tous les combattants.',
  },
  {
    name: 'Forge',
    desc: 'Deux axes rougeoient par tour. Leurs occupants gagnent 4 de puissance pour toute action sauf le Vide.',
  },
  {
    name: 'Temple englouti',
    desc: 'Après les actions, la marée déplace une couronne d’un cran. Elle alterne de sens et passe à la couronne suivante.',
  },
  {
    name: 'Sanctuaire gelé',
    desc: 'Une couronne entière se fige pour un tour. Ni rotation, ni échange sur cette couronne. Le gel passe ensuite à la suivante.',
  },
  {
    name: 'Observatoire',
    desc: 'Alignez les glyphes marqués par des étoiles. Le duo élément et propriété confère 7 de puissance hors Vide. Les astres changent tous les deux tours.',
  },
  {
    name: 'Horlogerie interdite',
    desc: 'Toute rotation entraîne la couronne suivante en sens inverse, du même nombre de crans. Action entraîne Élément, Élément entraîne Propriété, Propriété entraîne Action.',
  },
]

const axes = ['Action', 'Élément', 'Propriété']
const constellations = [
  ['Feu', 'Double'],
  ['Eau', 'Zone'],
  ['Ombre', 'Drain'],
  ['Glace', 'Écho'],
  ['Terre', 'Simple'],
  ['Foudre', 'Percée'],
]
const mod = (s) => (s.turn - 1) % 3
export const hotSlots = (s) =>
  [
    [4, 7],
    [1, 7],
    [1, 4],
  ][mod(s)]
export const stars = (s) =>
  constellations[Math.floor((s.turn - 1) / 2) % constellations.length]
export const tide = (s) => ({
  ring: mod(s),
  dir: (s.turn % 2 ? 1 : -1) * (s.phase === 2 ? -1 : 1),
})
export const frozen = (s) =>
  s.active?.kind === 'lock'
    ? s.active.ring
    : s.board === 3
      ? (mod(s) + 1) % 3
      : -1
export function forecast(s) {
  switch (s.board) {
    case 1:
      return (
        'Surchauffe +4 · ' +
        (s.units
          .filter((u) => hotSlots(s).includes(u.slot) && u.hp > 0)
          .map((u) => u.name)
          .join(' + ') || 'axes libres')
      )
    case 2:
      return (
        'Après le tour · ' +
        axes[tide(s).ring] +
        (tide(s).dir > 0 ? ' ↻' : ' ↺') +
        ' 1 cran'
      )
    case 3:
      return 'Gel · couronne ' + axes[frozen(s)] + ' verrouillée'
    case 4:
      return (
        'Conjonction +7 · ' + stars(s).join(' + ').replace('Double', 'Force')
      )
    case 5:
      return s.phase === 2
        ? 'Action → Propriété → Élément → Action'
        : 'Liaison inverse · Action → Élément → Propriété → Action'
    default:
      return 'Couronnes indépendantes'
  }
}
export function legalRotation(s, ring) {
  return [0, 1, 2].includes(ring) && frozen(s) !== ring
}
export function spinBoard(s, ring, steps) {
  if (!legalRotation(s, ring)) return null
  const rows = s.rings.slice()
  const marks = s.marks?.slice()
  const rotate = (i, n) => {
    rows[i] = rows[i].map((_, j) => rows[i][(j - n + 8) % 8])
    if (marks) marks[i] = marks[i].map((_, j) => marks[i][(j - n + 8) % 8])
  }
  rotate(ring, steps)
  if (s.board === 5) rotate((ring + (s.phase === 2 ? 2 : 1)) % 3, -steps)
  return { ...s, rings: rows, ...(marks ? { marks } : {}) }
}
export function endBoardTurn(s) {
  if (s.board === 2) {
    const { ring, dir } = tide(s)
    Object.assign(s, spinBoard(s, ring, dir))
  }
}
export function boardBonus(s, actor) {
  const slot = s.units[actor].slot
  if (s.rings[0][slot] !== 'Vide') {
    if (s.board === 1 && hotSlots(s).includes(slot))
      return { amount: 4, reason: 'surchauffe' }
    if (
      s.board === 4 &&
      stars(s).every((name, i) => s.rings[i + 1][slot] === name)
    )
      return { amount: 7, reason: 'conjonction' }
  }
  return { amount: 0, reason: '' }
}
export const talents = [
  [
    'Exhumation',
    3,
    '+3 en attaque si le Vigile est tombé.',
    (s, e) => !s.units[2].hp,
  ],
  ['Incandescence', 4, '+4 en attaque de feu.', (s, e) => e.element === 'Feu'],
  ['Ressac', 4, '+4 en attaque sur cible mouillée.', (s, e) => s.units[0].wet],
  [
    'Engelure',
    4,
    '+4 en attaque sur cible gelée.',
    (s, e) => s.units[0].frozen,
  ],
  [
    'Syzygie',
    3,
    '+3 en attaque avec Force ou Zone.',
    (s, e) => ['Double', 'Zone'].includes(e.property),
  ],
  [
    'Carillon',
    3,
    '+3 en attaque tous les trois tours.',
    (s) => s.turn % 3 === 0,
  ],
]
export function bossBonus(s, event) {
  const [name, amount, desc, active] = talents[s.board]
  return active(s, event) ? [amount, name] : null
}
