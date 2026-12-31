import { signature10 } from './boss10.js'
import { apply98 } from './journey98.js'
import { summon, roadBonus } from './life93.js'
import { assist, party } from './company90.js'
import { technique, styleOf } from './techniques.js'
import { stonesOf, resonate } from './runes.js'
// Les indices des illustrations renvoient uniquement aux atlas de la V3.
// Aucun identifiant de collection ou de sauvegarde V3 n’est réutilisé.
export const cards = []
function add(name, kind, value, art, rarity, desc, quote, extras = {}) {
  cards.push({
    id: cards.length,
    name,
    kind,
    value,
    art,
    rarity,
    desc,
    quote,
    ...extras,
  })
}
add(
  'Frappe incendiaire',
  'attack',
  11,
  12,
  1,
  'Inflige 11 dégâts.',
  'La braise ne choisit pas sa main.',
)
add(
  'Coup puissant',
  'attack',
  7,
  9,
  0,
  'Brise jusqu’à 4 de protection, puis inflige 7 dégâts.',
  'La pierre se souvient du premier coup.',
  { shatter: 4 },
)
add(
  'Éclipse',
  'skip',
  0,
  52,
  0,
  'La figurine ne fait rien ce tour.',
  'Même le cuivre ferme les yeux.',
)
add(
  'Frappe précise',
  'attack',
  8,
  20,
  0,
  'Inflige 8 dégâts.',
  'Elle a servi les deux armées.',
)
add(
  'Rempart',
  'guard',
  8,
  0,
  0,
  'Accorde 8 de protection.',
  'La porte reste close.',
)
add(
  'Onde de choc',
  'attack',
  6,
  53,
  1,
  'Inflige 6 dégâts à la cible et 3 à chaque autre adversaire.',
  'Le second coup vient du sol.',
  { splash: 3 },
)
add(
  'Forteresse',
  'guard',
  12,
  56,
  1,
  'Accorde 12 de protection.',
  'Douze tours dressées dans le noir.',
)
add(
  'Fontaine',
  'heal',
  4,
  15,
  0,
  'Rend jusqu’à 4 PV.',
  'Une goutte pour les vivants.',
)
add(
  'Engrenage',
  'move',
  1,
  23,
  0,
  'Fait tourner la roue de 1 cran ↻ en fin de tour.',
  'Chaque dent compte.',
  { steps: 1 },
)
add(
  'Siphon',
  'attack',
  6,
  25,
  1,
  'Inflige 6 dégâts et vole jusqu’à 2 PV perdus par la cible.',
  'Le sang retrouve son chemin.',
  { drain: 2 },
)
add(
  'Lueur',
  'heal',
  3,
  73,
  0,
  'Rend jusqu’à 3 PV et accorde 4 de protection.',
  'Une veilleuse sous la cuirasse.',
  { guard: 4 },
)
add(
  'Tir ciblé',
  'attack',
  5,
  109,
  0,
  'Inflige 5 dégâts à chaque adversaire.',
  'Le ciel se hérisse de plumes.',
  { splash: 5 },
)
add(
  'Aiguille',
  'attack',
  6,
  5,
  1,
  'Inflige 6 dégâts en ignorant la protection.',
  'Le métal a ses coutures.',
  { pierce: true },
)
add(
  'Cœur mécanique',
  'move',
  3,
  39,
  3,
  'Fait tourner la roue de 3 crans ↻ en fin de tour.',
  'Trois battements et le monde bascule.',
  { steps: 3 },
)
add(
  'Éternité',
  'guard',
  5,
  117,
  3,
  'Accorde 5 de protection et reporte le prochain événement d’un tour.',
  'Il reste un grain dans le sablier.',
  { delay: true },
)
add(
  'Percée astrale',
  'attack',
  9,
  49,
  2,
  'Inflige 9 dégâts et fait tourner la roue de 2 crans ↻ en fin de tour.',
  'Celui qui la brandit ne la garde jamais.',
  { steps: 2 },
)
add(
  'Reflux',
  'guard',
  6,
  4,
  2,
  'Accorde 6 de protection. En fin de tour, la roue avance de 2 crans ↺.',
  'Une marée sous les dalles.',
  { steps: -2 },
)
add(
  'Crochet',
  'attack',
  6,
  22,
  2,
  'Inflige 6 dégâts. En fin de tour, la roue avance de 1 cran ↺.',
  'La chaîne ramène le passé.',
  { steps: -1 },
)

add(
  'Armure épineuse',
  'guard',
  6,
  76,
  2,
  'Accorde 6 de garde. Au premier blocage, renvoie jusqu’à 3 dégâts absorbés.',
  'Le fer aussi sait fleurir.',
  { thorns: 3 },
)
add(
  'Source',
  'heal',
  6,
  107,
  1,
  'Rend jusqu’à 6 PV. En fin de tour, la roue tourne de 1 cran ↺.',
  'Une seconde de vie remonte le courant.',
  { steps: -1 },
)
add(
  'Ancrage',
  'guard',
  4,
  61,
  2,
  'Accorde 4 de garde et annule les rotations de fin de ce tour.',
  'Le dernier maillon porte la ville.',
  { anchor: true },
)
add(
  'Permutation',
  'move',
  4,
  24,
  3,
  'Un demi-tour en fin de tour échange toutes les cartes opposées.',
  'Ce qui fut tien revient à ton rival.',
  { steps: 4 },
)
add(
  'Bélier',
  'attack',
  4,
  90,
  0,
  'Inflige 4 dégâts et donne 4 de garde à son utilisateur.',
  'Sous la porte, une armée.',
  { selfGuard: 4 },
)
add(
  'Ricochet',
  'attack',
  4,
  70,
  2,
  'Inflige 4 dégâts à la cible et 7 à chaque autre adversaire.',
  'Le second trait trouve le roi.',
  { splash: 7 },
)

// Cycle des artisans · communes
add(
  'Croc',
  'attack',
  5,
  78,
  0,
  'Inflige 5 dégâts et vole jusqu’à 3 PV perdus par la cible.',
  'La bête boit à la source.',
  { drain: 3 },
)
add(
  'Étau',
  'attack',
  5,
  17,
  0,
  'Brise jusqu’à 9 de garde, puis inflige 5 dégâts.',
  'Un tour de vis suffit.',
  { shatter: 9 },
)
add(
  'Griffes',
  'guard',
  4,
  84,
  0,
  'Accorde 4 de garde. Au premier blocage, renvoie tous les dégâts absorbés.',
  'Frappe donc, si tu l’oses.',
  { thorns: 4 },
)
add(
  'Rosée',
  'heal',
  5,
  7,
  0,
  'Rend jusqu’à 5 PV. En fin de tour, la roue avance de 2 crans ↻.',
  'Le jour se lève au fond du puits.',
  { steps: 2 },
)
add(
  'Ressort',
  'move',
  1,
  60,
  0,
  'Fait tourner la roue de 1 cran ↺ en fin de tour.',
  'Le métal se souvient de sa forme.',
  { steps: -1 },
)
add(
  'Banquise',
  'guard',
  7,
  28,
  0,
  'Accorde 7 de garde. En fin de tour, la roue avance de 1 cran ↻.',
  'Le glacier marche en silence.',
  { steps: 1 },
)
add(
  'Élan',
  'attack',
  7,
  3,
  0,
  'Inflige 7 dégâts. En fin de tour, la roue avance de 1 cran ↻.',
  'Un battement de plus que la mort.',
  { steps: 1 },
)
add(
  'Silex',
  'attack',
  7,
  71,
  0,
  'Inflige 7 dégâts à la cible et 1 à chaque autre adversaire.',
  'La moindre étincelle trouve un témoin.',
  { splash: 1 },
)
add(
  'Revers',
  'attack',
  3,
  93,
  0,
  'Inflige 3 dégâts et donne 6 de garde à son utilisateur.',
  'Le pèlerin suit la voie du fer.',
  { selfGuard: 6 },
)
add(
  'Bandage',
  'heal',
  2,
  74,
  0,
  'Rend jusqu’à 2 PV et accorde 6 de garde.',
  'Deux nœuds pour tenir jusqu’à l’aube.',
  { guard: 6 },
)
add(
  'Fugue',
  'attack',
  5,
  64,
  0,
  'Inflige 5 dégâts. En fin de tour, la roue avance de 2 crans ↺.',
  'Personne ne vit son visage.',
  { steps: -2 },
)
add(
  'Onction',
  'heal',
  7,
  33,
  0,
  'Rend jusqu’à 7 PV.',
  'Le baume des sept veilles.',
)
add(
  'Frelon',
  'attack',
  4,
  108,
  0,
  'Ignore la garde et inflige 4 dégâts à chaque adversaire.',
  'Rien ne ferme toutes les failles.',
  { pierce: true, splash: 4 },
)
add(
  'Brume',
  'guard',
  7,
  69,
  0,
  'Accorde 7 de garde. En fin de tour, la roue avance de 1 cran ↺.',
  'À l’abri des yeux, à l’abri des lames.',
  { steps: -1 },
)
add(
  'Retour',
  'move',
  2,
  41,
  0,
  'Fait tourner la roue de 2 crans ↺ en fin de tour.',
  'Deux pas sur les traces du veilleur.',
  { steps: -2 },
)

// Cycle des sentinelles · rares
add(
  'Épervier',
  'attack',
  5,
  96,
  1,
  'Ignore la garde et inflige 5 dégâts. La roue avance de 1 cran ↻ en fin de tour.',
  'La proie lève les yeux trop tard.',
  { pierce: true, steps: 1 },
)
add(
  'Moisson',
  'attack',
  4,
  43,
  1,
  'Inflige 4 dégâts à chaque adversaire et vole jusqu’à 2 PV à la cible principale blessée.',
  'L’ombre réclame sa part.',
  { splash: 4, drain: 2 },
)
add(
  'Basalte',
  'guard',
  9,
  35,
  1,
  'Accorde 9 de garde. Au premier blocage, renvoie jusqu’à 2 dégâts absorbés.',
  'Le volcan dort sous sa cuirasse.',
  { thorns: 2 },
)
add(
  'Déluge',
  'heal',
  6,
  68,
  1,
  'Rend jusqu’à 6 PV. En fin de tour, la roue avance de 3 crans ↻.',
  'Le fleuve emporte les heures.',
  { steps: 3 },
)
add(
  'Grêle',
  'attack',
  4,
  94,
  1,
  'Brise jusqu’à 3 de garde chez chaque adversaire, puis lui inflige 4 dégâts.',
  'Les toits de plomb résonnent encore.',
  { shatter: 3, splash: 4 },
)
add(
  'Corset',
  'heal',
  4,
  80,
  1,
  'Rend jusqu’à 4 PV et accorde 3 de garde.',
  'Tire les lacets, frère. Plus fort.',
  { guard: 3 },
)
add(
  'Échine',
  'attack',
  6,
  48,
  1,
  'Inflige 6 dégâts et donne 2 de garde à son utilisateur.',
  'Un os pour chaque serment.',
  { selfGuard: 2 },
)
add(
  'Enclume',
  'attack',
  5,
  14,
  1,
  'Inflige 5 dégâts et annule les rotations de fin de ce tour.',
  'Le monde se fige entre deux coups.',
  { anchor: true },
)
add(
  'Trempe',
  'guard',
  10,
  38,
  1,
  'Accorde 10 de garde. En fin de tour, la roue avance de 2 crans ↻.',
  'Le métal chante au contact de l’eau.',
  { steps: 2 },
)
add(
  'Vapeur',
  'heal',
  5,
  21,
  1,
  'Rend jusqu’à 5 PV et annule les rotations de fin de ce tour.',
  'Une buée blanche entre les dents du temps.',
  { anchor: true },
)
add(
  'Corrosion',
  'attack',
  6,
  113,
  1,
  'Brise jusqu’à 6 de garde, puis inflige 6 dégâts.',
  'La rouille ronge les couronnes.',
  { shatter: 6 },
)
add(
  'Trombe',
  'attack',
  5,
  101,
  1,
  'Inflige 5 dégâts à chaque adversaire. La roue avance de 2 crans ↺ en fin de tour.',
  'Nul ne choisit la rive.',
  { splash: 5, steps: -2 },
)

// Cycle des astres · épiques
add(
  'Périgée',
  'attack',
  7,
  88,
  2,
  'Inflige 7 dégâts. En fin de tour, la roue avance de 3 crans ↺.',
  'La lune frôle le haut des tours.',
  { steps: -3 },
)
add(
  'Apogée',
  'guard',
  11,
  89,
  2,
  'Accorde 11 de garde. La roue fait un demi-tour en fin de tour.',
  'Même les flèches ont leur ciel.',
  { steps: 4 },
)
add(
  'Prisme',
  'heal',
  3,
  77,
  2,
  'Rend jusqu’à 3 PV et accorde 4 de garde. Le premier blocage renvoie jusqu’à 2 dégâts absorbés.',
  'La lumière rend les coups.',
  { guard: 4, thorns: 2 },
)
add(
  'Avalanche',
  'attack',
  3,
  115,
  2,
  'Inflige 3 dégâts à la cible et 8 à chaque autre adversaire.',
  'Le premier rocher ne fait que prévenir.',
  { splash: 8 },
)
add(
  'Pacte noir',
  'attack',
  4,
  26,
  2,
  'Ignore la garde et vole les PV perdus par la cible, jusqu’à 4 dégâts.',
  'Une dette écrite à même la peau.',
  { pierce: true, drain: 4 },
)
add(
  'Suaire',
  'guard',
  6,
  99,
  2,
  'Accorde 6 de garde. Le premier blocage renvoie jusqu’à 2 dégâts absorbés. La roue avance de 1 cran ↻ en fin de tour.',
  'Le dernier voile cache une lame.',
  { thorns: 2, steps: 1 },
)

// Cycle des souverains · légendaires
add(
  'Heure brisée',
  'attack',
  5,
  54,
  3,
  'Inflige 5 dégâts et reporte le prochain événement d’un tour.',
  'Le dernier coup de minuit attend toujours.',
  { delay: true },
)
add(
  'Faucheuse',
  'attack',
  6,
  119,
  3,
  'Inflige 6 dégâts à la cible et 2 aux autres adversaires. La roue fait un demi-tour en fin de tour.',
  'La faux passe d’une main à l’autre.',
  { splash: 2, steps: 4 },
)
add(
  'Roi de cuivre',
  'guard',
  5,
  116,
  3,
  'Accorde 5 de garde et annule les rotations de fin de ce tour. Le premier blocage renvoie jusqu’à 3 dégâts absorbés.',
  'Le trône a des racines de métal.',
  { anchor: true, thorns: 3 },
)

export const wheels = [
  [0, 1, 2, 3, 4, 5, 6, 7],
  [12, 0, 15, 17, 9, 1, 5, 3],
  [4, 0, 22, 11, 6, 1, 3, 18],
  [17, 8, 16, 1, 13, 3, 14, 5],
  [0, 2, 5, 12, 9, 15, 6, 11],
  [8, 3, 1, 2, 4, 11, 10, 22],
  [9, 3, 20, 21, 5, 23, 19, 11],
  [0, 10, 19, 3, 12, 9, 7, 16],
  [26, 29, 22, 27, 24, 28, 25, 3],
  [33, 4, 31, 35, 30, 34, 32, 11],
  [41, 40, 37, 39, 38, 4, 36, 0],
  [46, 42, 3, 45, 43, 44, 47, 6],
  [52, 48, 49, 7, 51, 53, 50, 23],
  [58, 56, 55, 9, 57, 54, 59, 8],
]
export const wheelNames = [
  'Équilibre',
  'Assaut',
  'Bastion',
  'Rouages',
  'Audace',
  'Communes',
  'Embuscade',
  'Jouvence',
  'Artisans',
  'Veillées',
  'Essaim',
  'Fonderie',
  'Solstice',
  'Régence',
]

export const strategies = [
  'Apprenez à alterner attaque et défense.',
  'Huit attaques. Achevez la cible avant sa riposte.',
  'Bloquez le premier coup, puis frappez à couvert.',
  'Préparez vos positions avec les rotations de fin de tour.',
  'Des armes puissantes face à face. Surveillez votre vie.',
  'Une roue entièrement commune, sans carte rare.',
  'Visez le plus solide pour éliminer son voisin par ricochet.',
  'Alternez Siphon et soins pour reprendre l’avantage.',
  'Une roue commune pour briser la garde et renvoyer les coups.',
  'Huit communes pour alterner soins, frappes et rotations.',
  'Frappez plusieurs ennemis, même à couvert.',
  'Maîtrisez les rotations grâce à l’Enclume et au Déluge.',
  'Anticipez les grands écarts de l’Apogée et du Périgée.',
  'Décalez les événements et déjouez la Faucheuse.',
]
export function valid(ids) {
  return (
    Array.isArray(ids) &&
    ids.length === 8 &&
    new Set(ids).size === 8 &&
    Array.from(ids).every((id) => Number.isInteger(id) && !!cards[id]) &&
    ids.filter((id) => cards[id].kind === 'attack').length >= 2
  )
}
export const encounters = [
  {
    name: 'Le veilleur',
    desc: 'Le Squelette se relève une fois avec 5 PV. Un choc final empêche son retour.',
    period: 3,
    life: 22,
    enemies: [['Squelette', 0, 27]],
  },
  {
    name: 'La patrouille',
    desc: 'L’Assassin vous suit et frappe plus fort au contact (+3). Le Vagabond tourne autour de la roue.',
    period: 3,
    life: 23,
    enemies: [
      ['Assassin', 7, 18],
      ['Vagabond', 1, 16],
    ],
  },
  {
    name: 'La garde de nuit',
    desc: 'L’Archer gagne 3 dégâts à trois sièges ou plus. Le Gardien le suit pour le protéger. Le fort absorbe 3 dégâts.',
    period: 2,
    life: 25,
    enemies: [
      ['Gardien', 7, 22],
      ['Archer', 1, 20],
    ],
  },
  {
    name: 'Janus',
    desc: 'Un seul boss, deux actions. Visez le côté le moins protégé. Les zones ne touchent Janus qu’une fois. Après une dalle éteinte, Janus vise une attaque voisine libre. Dès mi-vie, il avance à chaque tour. Gravure (+3 sur une attaque pendant un tour) et rotation alternent.',
    period: 2,
    life: 26,
    enemies: [
      ['Janus I', 7, 50],
      ['Janus II', 0, 50],
    ],
  },
]
function fracture(seed, turn) {
  let x = Math.imul(seed ^ Math.imul(turn, 0x9e3779b9), 0x85ebca6b)
  x = Math.imul(x ^ (x >>> 16), 0xc2b2ae35)
  x ^= x >>> 13
  return { turn, steps: (x & 2 ? 1 : -1) * (1 + (x & 1)) }
}
function nextEvent(s, turn) {
  const event = fracture(s.seed, turn)
  if (s.encounter === 3 && s.upcoming?.engrave == null) {
    // Le tirage dépend des identifiants, jamais de la position de la roue.
    const attacks = s.ids
      .filter((id) => cards[id].kind === 'attack')
      .sort((a, b) => a - b)
    const engrave =
      attacks[((s.seed ^ Math.imul(turn, 2654435761)) >>> 0) % attacks.length]
    return { turn, steps: 0, engrave }
  }
  if (s.upcoming?.steps === event.steps) event.steps *= -1
  return event
}
const unit = (name, slot, hp) => ({
  name,
  hp,
  max: hp,
  shield: 0,
  owner: null,
  slot,
})
export function create(
  ids = wheels[0],
  encounterIndex = 0,
  seed = 1,
  initialShift = 0,
) {
  const e = encounters[encounterIndex]
  if (!valid(ids) || !e) throw new Error('Roue ou rencontre invalide')
  seed = seed >>> 0
  return rotate(
    {
      ids,
      encounter: encounterIndex,
      seed,
      turn: 1,
      limit: 12,
      spent: [],
      result: null,
      points: 2,
      used: [],
      fort: encounterIndex === 2 ? 1 : null,
      rune: null,
      upcoming: nextEvent({ ids, encounter: encounterIndex, seed }, e.period),
      units: [
        unit('Chevalier', 4, e.life),
        ...e.enemies.map((a) => unit(...a)),
      ],
    },
    initialShift,
  )
}
// Les sièges sont numérotés depuis midi dans le sens horaire.
export function rotate(s, steps) {
  if (!Number.isInteger(steps)) throw new Error('Rotation invalide')
  return { ...s, ids: s.ids.map((_, i) => s.ids[(i - steps) & 7]) }
}
export const spent = (state, id) => !!state.spent?.includes(id)
const copy = (units) => units.map((u) => ({ ...u }))
export function effective(s, id) {
  const card = cards[id]
  const extra =
    (['attack', 'guard', 'heal'].includes(card.kind)
      ? (s.cardLevels?.[id] || 1) - 1
      : 0) +
    (s.marks?.includes(id) ? 3 : 0) +
    (s.rune === id && card.kind === 'attack' ? (s.trip === 'coals' ? 4 : 3) : 0)
  return extra ? { ...card, value: card.value + extra } : card
}
const free = (units, slot) => !units.some((u) => u.hp && u.slot === slot)
export function maneuver(s, op) {
  if (s.result || !op || !Number.isInteger(op.n)) return null
  const { type, n } = op
  if (type === 'call93') return summon(s)
  if (type === 'mirror' || type === 'ultimate') return powerMove(s, type, n)
  const points = s.points ?? 2
  const free97 = type === 'turn' && s.k97?.schools[0] === 3 && !s.crank97
  const cost = free97 ? 0 : s.jam ? 2 : 1
  if (type === 'inner' || type === 'turn') {
    if (points < cost || Math.abs(n) !== 1) return null
    if (type === 'inner')
      return s.inner && s.splitMode !== 'boss'
        ? { ...s, inner: shiftInner(s.inner, n), points: points - cost }
        : null
    const q = rotate(s, n)
    if (s.k97) q.turns98 = (s.turns98 || 0) + 1
    if (free97) q.crank97 = true
    if (s.inner && s.splitMode === 'opposite') q.inner = shiftInner(s.inner, -n)
    return { ...q, points: points - cost }
  }
  if (n < 0 || n > 7) return null
  const used = s.used ?? []
  const use = () => [...used, type]
  if (
    type !== 'move' &&
    (used.length >= (s.relicLimit ?? 2) || used.includes(type))
  )
    return null
  if (type === 'move' || type === 'jump') {
    if (!free(s.units, n)) return null
    if (type === 'move' && (!points || distance(n, s.units[0].slot) !== 1))
      return null
    const units = copy(s.units)
    units[0].slot = n
    return type === 'move'
      ? { ...s, units, points: points - 1 }
      : { ...s, units, used: use() }
  }
  if (type === 'swap') {
    const ids = [...s.ids],
      m = (n + 1) & 7
    ;[ids[n], ids[m]] = [ids[m], ids[n]]
    return { ...s, ids, used: use() }
  }
  if (type === 'wake' && spent(s, s.ids[n]))
    return { ...s, spent: s.spent.filter((id) => id !== s.ids[n]), used: use() }
  return null
}
const distance = (a, b) => Math.min((a - b) & 7, (b - a) & 7)
function reposition(state, notes, events) {
  const {
    units,
    encounter,
    ids,
    spent,
    trip,
    title,
    enraged,
    ascent,
    instinct,
    scorched,
  } = state
  const [hero, a, b] = units
  // L’ordre fixe réserve chaque destination immédiatement, y compris si
  // un ennemi a été tué. En cas d’égalité on préfère le sens horaire.
  function move(u, step) {
    if (!step) return
    u.slot = (u.slot + step) & 7
    notes.push(u.name + (step === 1 ? ' ↻' : ' ↺'))
  }
  function follow(u, other, away = false) {
    if (!u.hp || !other.hp) return
    const score = (slot) => (away ? -1 : 1) * distance(slot, other.slot)
    let best = u.slot
    for (const step of [1, -1]) {
      const n = (u.slot + step) & 7
      if (free(units, n) && score(n) < score(best)) best = n
    }
    if (best !== u.slot) move(u, best === ((u.slot + 1) & 7) ? 1 : -1)
  }
  // Après une dalle éteinte, la priorité va à une attaque disponible.
  const ready = (slot) =>
    !spent.includes(ids[slot]) && cards[ids[slot]].kind === 'attack'
  const skipped = (i) =>
    events.some(
      (e) =>
        e.actor === i &&
        (e.paused || (trip && cards[e.card].kind !== 'attack')),
    )
  function seek(i) {
    const u = units[i]
    if (
      !u.hp ||
      (!skipped(i) && !ascent && trip !== 'blades' && trip !== 'kiln')
    )
      return false
    const step = [1, -1].find((d) => {
      const slot = (u.slot + d) & 7
      return free(units, slot) && ready(slot)
    })
    move(u, step)
    return !!step
  }
  if (state.ash?.bound === 'Nérée' && !b) return
  if (state.ash?.signature && a.hp && !b) {
    switch (state.ash.signature) {
      case 'Nérée':
        if (free(units, (a.slot + 1) & 7)) move(a, 1)
        return
      case 'Orion':
        follow(a, hero, true)
        return
      case 'Horloger':
        move(
          a,
          [1, -1].find(
            (d) => free(units, (a.slot + d) & 7) && ready((a.slot + d) & 7),
          ),
        )
        return
    }
  }
  if (units[3]?.hp) {
    const decision = state.tactics === true ? pursuit(state, 3) : null
    if (decision != null) move(units[3], decision)
    else if (!seek(3)) follow(units[3], hero)
  }
  if (trip === 'nereus' || trip === 'morne' || trip === 'ymir') {
    if (trip === 'ymir' && !enraged) return
    if (trip === 'morne') {
      if (!seek(1)) follow(a, hero)
      if (!seek(2)) follow(b, hero)
      return
    }
    const direction = trip === 'nereus' && enraged ? -1 : 1
    const d = [direction, -direction].find((step) =>
      [a, b].every((u) => free(units, (u.slot + step) & 7)),
    )
    move(a, d)
    move(b, d)
    return
  }
  if (
    (trip === 'twins' || trip === 'hounds' || (trip === 'nox' && enraged)) &&
    a.hp &&
    b.hp
  ) {
    ;[a.slot, b.slot] = [b.slot, a.slot]
    notes.push(a.name + ' ⇄ ' + b.name)
    return
  }
  if (trip === 'moon') {
    for (const u of [b, a])
      if (u.hp && free(units, (u.slot + 1) & 7)) move(u, 1)
    return
  }
  if (instinct && encounter !== 3) {
    for (const [i, u] of units.entries()) {
      if (!i || i === 3 || !u.hp) continue
      if (state.tactics === true) {
        const decision = pursuit(state, i)
        if (decision != null) {
          move(u, decision)
          continue
        }
      }
      if (u.name === 'Assassin' && trip !== 'kiln' && !ascent) follow(u, hero)
      else if (u.name === 'Archer') {
        if (!ascent || !seek(i)) follow(u, hero, true)
      } else if (u.name === 'Assassin') {
        if (!seek(i)) follow(u, hero)
      } else if (u.name === 'Colosse') follow(u, hero)
      else if (u.name === 'Vampire' && !scorched) {
        const choices = [1, -1].filter(
          (d) => free(units, (u.slot + d) & 7) && ready((u.slot + d) & 7),
        )
        choices.sort(
          (x, y) =>
            cards[ids[(u.slot + y) & 7]].value -
            cards[ids[(u.slot + x) & 7]].value,
        )
        move(u, choices[0])
      } else if (u.name === 'Gardien') {
        if (!seek(i)) follow(u, b)
      } else if (u.name === 'Vagabond' && !seek(i))
        move(
          u,
          [-1, 1].find((d) => free(units, (u.slot + d) & 7)),
        )
      else if (u.name === 'Parasite' || u.name === 'Mimique' || trip === 'kiln')
        seek(i)
    }
    return
  }
  if (encounter === 1) {
    if (!seek(1)) follow(a, hero)
    if (b.hp && !seek(2))
      move(
        b,
        [-1, 1].find((d) => free(units, (b.slot + d) & 7)),
      )
  }
  if (encounter === 2) {
    if (!seek(1)) follow(a, b)
    if (!seek(2)) follow(b, hero, true)
  }
  if (encounter === 3) {
    if (trip === 'nox') {
      const d = [1, -1].find((step) =>
        [a, b].every((u) => free(units, (u.slot + step) & 7)),
      )
      move(a, d)
      move(b, d)
      return
    }
    const right = (b.slot + 1) & 7,
      left = (a.slot - 1) & 7
    // Attraction et permutation peuvent séparer les deux visages.
    const clear = (d) => [a, b].every((u) => ((u.slot + d) & 7) !== hero.slot)
    const fresh = skipped(1) || skipped(2)
    const attack =
      fresh &&
      (clear(1) && ready(right) ? 1 : clear(-1) && ready(left) ? -1 : 0)
    if (trip === 'vulcan' && enraged) {
      if (clear(1) && ready(right)) {
        move(a, 1)
        move(b, 1)
        return
      }
      if (clear(-1) && ready(left)) {
        move(a, -1)
        move(b, -1)
        return
      }
    }
    if (!attack && a.hp * 2 > a.max) return
    const step = attack || (clear(1) ? 1 : -1)
    if (!clear(step)) return
    a.slot = (a.slot + step) & 7
    b.slot = (b.slot + step) & 7
    notes.push((title || 'Janus') + (step === 1 ? ' ↻' : ' ↺'))
  }
}
const sign = (steps) => (steps > 0 ? '↻ ' : '↺ ') + Math.abs(steps)
import { pursuit, clockStep, schemes, ward } from './strategy.js'
import { powerMove, empower, endValor } from './valor.js'
import { boardEnd, boardAction, forecast, shiftInner } from './boards.js'
import {
  runeAction,
  runeAfter,
  runeRevive,
  runeRotation,
  runeEnd,
} from './runes.js'
import { react } from './reactions.js'
import { triggers } from './passives.js'
import { advantage, recall, imitate, corrupt } from './instinct.js'
import { casting, spells, familyOf } from './magic.js'
import { refill, refreshHand } from './hand.js'
import { ascend } from './ascend.js'
import { provenance } from './khaatys.js'
export function resolve(s, targetIndex = 1, trace = null) {
  const events = [],
    notes = []
  let steps = 0,
    anchored = false
  if (s.result) return { next: s, events, notes, steps }
  const units = copy(s.units),
    hero = units[0],
    upcoming = { ...s.upcoming }
  const stones = s.core ? stonesOf(s) : []
  let next = { ...s, units, upcoming, points: 2, rune: null }
  if (s.k97) next.turns98 = 0
  const perks = s.passives?.length ? triggers(s, next) : null
  const selected =
    targetIndex > 0 && units[targetIndex]?.hp
      ? targetIndex
      : units.findIndex((u, i) => i && u.hp)
  const spell = s.magic ? casting(s, next, selected) : null
  if (s.instinct) {
    next.echo = spell?.id ?? null
    next.rot = null
    next.scorched = false
    if (s.tactics === true) delete next.scorchedAt
    for (const u of units) {
      delete u.copied
      delete u.stunned
      delete u.shattered
    }
  }
  function finish() {
    if (s.instinct)
      for (const [i, u] of units.entries()) {
        delete u.stunned
        delete u.shattered
        delete u.copied
        if (u.name === 'Mimique') u.originSlot = s.units[i].slot
      }
    if (spell) {
      next.origin = hero.slot
      refill({ ...s, spell: spell.id, second: spell.second }, next)
      next.spell = null
    }
    endValor(s, next, events)
    ascend(s, next, notes)
  }
  for (const [actor, user] of units.entries()) {
    for (const u of units)
      if (u.owner === actor) {
        u.shield = 0
        u.owner = null
        delete u.thorns
      }
    if (
      actor === 1 &&
      s.called93 === s.turn &&
      s.ash?.ally90?.id === 'maelle'
    ) {
      hero.shield += s.ash.trusted ? 7 : 5
      hero.owner = 0
    }
    if (!user.hp) continue
    const card = s.ids[user.slot],
      parts = []
    const sleeping =
      s.inner?.[user.slot] === 'null' ||
      s.mute === card ||
      user.stunned ||
      actor === spell?.muted ||
      (spent(s, card) && (actor !== 0 || !spell?.wake))
    if (sleeping && !(s.k97 && !actor && spell?.id != null && !user.stunned)) {
      parts.push(
        s.inner?.[user.slot] === 'null'
          ? 'Néant'
          : s.mute === card
            ? 'Éclipse'
            : user.stunned
              ? 'Revient au prochain tour'
              : actor === spell?.muted
                ? 'Silence'
                : 'Dalle éteinte',
      )
      if (!actor) perks?.rest(parts)
      events.push({
        actor,
        target: actor,
        card,
        paused: true,
        label: parts.join(' · '),
        units: copy(units),
      })
      continue
    }
    const baseCard = sleeping
      ? { kind: 'skip', value: 0 }
      : s.k97
        ? provenance(s, actor, effective(s, card), parts)
        : effective(s, card)
    // Optional read-only trace of the first action, never stored in combat state.
    const meter = actor === 0 ? trace : null
    meter?.('base', cards[card].value)
    meter?.('level', cards[card].value + (s.cardLevels?.[card] || 1) - 1)
    meter?.('engrave', baseCard.value)
    const original = spell
      ? spell.modify(baseCard, actor, parts, meter)
      : baseCard
    meter?.('spell', original.value)
    let c = perks
      ? perks.modify(original, actor, selected, card, parts)
      : original
    meter?.('perk', c.value)
    if (!actor && s.ash) {
      const ally = s.ash.ally90
      const help = assist(s, c)
      const cover = ally?.id === 'maelle' && ally.kit && c.kind === 'attack'
      if (cover) c = { ...c, selfGuard: (c.selfGuard || 0) + 1 }
      if (help || cover) {
        if (help) {
          c = { ...c, value: c.value + help }
          if (c.kind === 'guard' && c.guard) c.guard += help
          meter?.('ally', c.value)
        }
        parts.push(
          party[ally.id].name +
            ' +' +
            (help || 1) +
            (cover || c.kind === 'guard' ? ' garde' : ' dégâts'),
        )
      }
      const bonus =
        c.kind === 'attack'
          ? s.ash.attack
          : c.kind === 'guard'
            ? s.ash.guard
            : 0
      if (bonus) {
        c = { ...c, value: c.value + bonus }
        if (c.kind === 'guard' && c.guard) c.guard += bonus
        parts.push('Équipement +' + bonus)
        meter?.('kit', c.value)
      }
    }
    const family =
      c.kind === 'attack' && s.inner?.[user.slot] === 'volt'
        ? 'Foudre'
        : (!actor && s.testElement && c.kind === 'attack'
            ? s.testElement
            : null) ||
          (!actor && spell?.tag) ||
          familyOf(baseCard)
    if (actor === 1 && s.ash?.signature)
      c = signature10(
        s.ash.signature,
        c,
        family,
        distance(user.slot, hero.slot),
        parts,
      )
    const lifeBonus = actor ? 0 : roadBonus(s, c, family)
    if (lifeBonus) {
      c = { ...c, value: c.value + lifeBonus }
      parts.push('Aventure +' + lifeBonus)
      meter?.('road', c.value)
    }
    if (s.crystal) {
      c = technique(s, actor, selected, c, family, parts)
      meter?.('weapon', c.value)
    }
    const boost =
      s.instinct && actor && c.kind === 'attack' && advantage(user, hero)
    if (boost) {
      c = { ...c, value: c.value + 3 }
      parts.push(user.name === 'Archer' ? 'Distance +3' : 'Embuscade +3')
    }
    if (s.instinct && user.name === 'Mimique')
      c = imitate(s, next, actor, c, parts)
    if (s.odyssey) c = empower(s, actor, selected, c, parts)
    meter?.('ultimate', c.value)
    if (s.inner || s.rule) c = boardAction(s, actor, c, parts)
    meter?.('ring', c.value)
    for (const stone of stones)
      c = runeAction(stone, next, actor, actor ? 0 : selected, c, family, parts)
    if (actor)
      for (const core of s.hostile || [])
        c = runeAction(
          { ...s, core, coreMode: 'reverse' },
          next,
          actor,
          0,
          c,
          family,
          parts,
        )
    if (s.partner) c = resonate(s, actor, c, family, parts)
    if (s.k97 && !actor) {
      c = apply98(s, next, c, family, parts, units[selected], spell)
    }
    meter?.('rune', c.value)
    if (s.k97 && !actor && c.kind === 'attack') {
      const cap =
        (baseCard.kind === 'attack' ? baseCard.value : 0) +
        8 +
        (c.affinity97 || 0)
      if (c.value > cap) {
        c = { ...c, value: Math.max(0, cap) }
        parts.push('Plafond +8')
      }
    }
    let reaction = null
    if (s.alchemy) {
      c = { ...c }
      if (!actor && family === 'Poison' && c.kind === 'attack')
        c.primer = 'poison'
      reaction = react(
        c,
        user,
        units[actor ? 0 : selected],
        spells[user.copied]?.tag || family,
        parts,
      )
    }
    meter?.('reaction', c.value)
    let drained = 0
    const guard = c.guard || (c.kind === 'guard' ? c.value : 0)
    const target =
      c.kind === 'attack'
        ? actor === 0
          ? selected
          : 0
        : guard && user.name === 'Gardien'
          ? s.tactics === true
            ? ward(units, actor)
            : units[2]?.hp
              ? 2
              : actor
          : actor
    function damage(i, budget) {
      const u = units[i]
      const count = i === target ? meter : null
      if (s.fort === u.slot) {
        const absorb = Math.min(3, budget)
        budget -= absorb
        count?.('fort', -absorb, true)
        parts.push('siège −' + absorb)
      }
      if (s.instinct && !actor) {
        if (u.name === 'Squelette')
          u.shattered = family === 'Marteau' || reaction === 'purify'
        if (u.name === 'Vampire' && family === 'Feu') {
          next.scorched = true
          if (s.tactics === true)
            next.scorchedAt = (next.scorchedAt || 0) | (1 << i)
          parts.push('Vol bloqué')
        }
        if (u.armor) {
          if (family === 'Marteau' || family === 'Percée' || c.pierce) {
            u.armor = 0
            parts.push('Armure brisée')
          } else {
            const absorb = Math.min(u.armor, budget)
            u.armor -= absorb
            budget -= absorb
            count?.('armor', -absorb, true)
            parts.push('Armure −' + absorb)
          }
        }
      }
      const broken = Math.min(c.shatter || 0, u.shield)
      const blocked = c.pierce ? 0 : Math.min(budget, u.shield - broken)
      const loss = Math.min(budget - blocked, u.hp)
      count?.('shield', -blocked, true)
      count?.('limit', loss - budget + blocked, true)
      u.shield -= broken + blocked
      if (!u.shield) u.owner = null
      u.hp -= loss
      if (!u.hp) {
        u.shield = 0
        u.owner = null
      }
      if (broken) parts.push('−' + broken + ' garde')
      if (blocked) parts.push(blocked + ' bloqués')
      if (blocked && u.thorns && user.hp) {
        const hit = Math.min(u.thorns, blocked, user.hp)
        delete u.thorns
        user.hp -= hit
        parts.push('épines −' + hit + ' PV sur ' + user.name)
      }
      if (!u.shield) delete u.thorns
      if (loss) parts.push('−' + loss + ' PV')
      return loss
    }
    function heal(amount) {
      const gain = Math.min(amount, user.max - user.hp)
      user.hp += gain
      parts.push('+' + gain + ' PV')
    }
    if (c.kind === 'attack') {
      let loss = damage(target, c.value)
      if (c.repeat && units[target].hp && user.hp) {
        parts.push('Deuxième frappe')
        meter?.('repeat', c.value, true)
        loss += damage(target, c.value)
      }
      for (const stone of stones)
        runeAfter(stone, next, actor, target, loss, parts)
      if (c.burn && units[target].hp) {
        const u = units[target]
        const burn = Math.min(c.burn, u.hp)
        meter?.('burn', burn, true)
        u.hp -= burn
        if (!u.hp) {
          u.shield = 0
          u.owner = null
          delete u.thorns
        }
        parts.push('Brûlure −' + burn + ' PV')
      }
      if (!actor) perks?.recover(target, loss, heal, parts)
      if (!actor && s.charm === 'fang' && loss && user.hp) heal(2)
      if (
        s.instinct &&
        user.name === 'Vampire' &&
        (s.tactics === true
          ? !(next.scorchedAt & (1 << actor))
          : !next.scorched) &&
        user.hp
      ) {
        drained = Math.min(loss, 3, user.max - user.hp)
        if (drained) {
          parts.push('Vol de vie')
          heal(drained)
        }
      }
      if (c.drain && user.hp) {
        parts.push(user.name)
        heal(Math.min(loss, c.drain))
      }
      if (c.splash && actor === 0 && s.encounter !== 3)
        units.forEach((u, i) => {
          if (i && i !== target && u.hp) {
            parts.push(u.name)
            damage(i, c.splash)
          }
        })
    }
    if (c.restore) heal(c.restore)
    if (c.kind === 'heal') heal(c.value)
    if ((guard || c.selfGuard) && user.hp) {
      const protectedUnit = c.selfGuard ? user : units[target]
      protectedUnit.shield =
        c.selfGuard && user.name === 'Mimique'
          ? c.selfGuard
          : guard || c.selfGuard
      if (s.k97) protectedUnit.shield = Math.min(14, protectedUnit.shield)
      protectedUnit.owner = actor
      if (c.thorns) protectedUnit.thorns = c.thorns
      else delete protectedUnit.thorns
      parts.push(
        (c.selfGuard ? user.name + ' ' : '') +
          '+' +
          protectedUnit.shield +
          ' garde',
      )
    }
    if (c.kind === 'skip') parts.push('Passe')
    if (c.steps) {
      steps += c.steps
      parts.push(sign(c.steps))
    }
    if (c.anchor) {
      anchored = true
      parts.push('Ancrage')
    }
    if (c.delay) {
      upcoming.turn++
      parts.push('Report')
    }
    if (s.encounter === 3) {
      // Un corps pour les PV et les soins, une garde par face.
      const face = actor || target
      if (face) units[3 - face].hp = units[face].hp
      if (!units[1].hp)
        for (const u of units.slice(1)) {
          u.shield = 0
          u.owner = null
          delete u.thorns
        }
    }
    for (const stone of stones) runeRevive(stone, next, parts)
    if (s.instinct) recall(s, units, parts)
    if (s.alchemy)
      for (const u of units)
        if (!u.hp || u.stunned) {
          delete u.mark
          delete u.wet
          delete u.conductor
        }
    events.push({
      ...(s.k97 &&
      !actor &&
      c.kind === 'attack' &&
      (sleeping || cards[card].kind !== 'attack')
        ? { spellStrike: spells[spell.id]?.name }
        : {}),
      ...(s.crystal ? { weapon: styleOf(s, actor)[3] || 'Épée' } : {}),
      ...(c.ultimate != null ? { ultimate: c.ultimate } : {}),
      ...(s.odyssey && c.steps ? { movesWheel: true } : {}),
      ...(reaction ? { reaction, reactionBonus: c.reactionBonus || 0 } : {}),
      actor,
      target,
      card,
      ...(s.core || s.rule || s.inner
        ? { family: c.primer === 'poison' ? 'Poison' : family }
        : {}),
      ...(s.instinct
        ? {
            family: c.primer === 'poison' ? 'Poison' : family,
            ...(boost ? { boost: 3 } : {}),
            ...(drained ? { drained } : {}),
            ...(user.copied != null ? { copy: user.copied } : {}),
          }
        : {}),
      ...(!actor && c.kind === 'attack' ? { power: c.value } : {}),
      label: parts.join(' · '),
      units: copy(units),
    })
    if (
      !hero.hp ||
      !units.slice(1).some((u) => u.hp) ||
      (s.hunt && !units[s.hunt].hp)
    ) {
      next.result = hero.hp ? 'Victoire' : 'Défaite'
      break
    }
  }
  if (!next.result && upcoming.turn === s.turn && upcoming.blast) {
    for (const [actor, u] of units.entries()) {
      if (!u.hp || !upcoming.blast.includes(u.slot)) continue
      if (
        s.encounter === 3 &&
        actor === 2 &&
        upcoming.blast.includes(units[1].slot)
      )
        continue
      const loss = Math.min(7, u.hp)
      u.hp -= loss
      for (const stone of stones) runeRevive(stone, next, notes)
      if (s.encounter === 3 && actor) units[3 - actor].hp = u.hp
      if (s.instinct) {
        delete u.shattered
        recall(s, units, notes)
      }
      notes.push(u.name + ' −' + loss + ' PV')
      events.push({
        actor,
        target: actor,
        card: s.ids[u.slot],
        blast: true,
        label: 'Déflagration −' + loss + ' PV',
        units: copy(units),
      })
    }
    if (!hero.hp || !units.slice(1).some((u) => u.hp))
      next.result = hero.hp ? 'Victoire' : 'Défaite'
  }
  if (!next.result && s.turn >= s.limit)
    next.result =
      s.hold && units.slice(1).some((u) => !u.hp)
        ? 'Victoire'
        : s.trip
          ? 'Défaite'
          : 'Égalité'
  if (next.result) {
    finish()
    return { next, events, steps: 0, notes }
  }
  const phase =
    (s.boss || s.trip === 'janus') &&
    !s.enraged &&
    units[1].hp * 2 <= units[1].max
  if (phase) next.enraged = true
  if (upcoming.turn === s.turn) {
    if (upcoming.pair) {
      const [a, b] = upcoming.pair.map((id) => s.ids.indexOf(id))
      next.ids = s.ids.slice()
      ;[next.ids[a], next.ids[b]] = [next.ids[b], next.ids[a]]
      notes.push('Échange des dalles')
    }
    if (upcoming.ice != null) notes.push('Gel · ' + cards[upcoming.ice].name)
    steps += upcoming.steps
    if (upcoming.engrave != null) {
      next.rune = upcoming.engrave
      notes.push(cards[next.rune].name + (s.trip === 'coals' ? ' +4' : ' +3'))
    }
    next.upcoming =
      s.rule && s.rule !== 'native'
        ? upcoming
        : s.trip
          ? eventFor(next, s.turn + (next.enraged ? 1 : 2))
          : nextEvent(s, s.turn + encounters[s.encounter].period)
  } else if (upcoming.turn !== s.upcoming.turn)
    notes.push(
      (s.trip ? 'Événement reporté au tour ' : 'Rotation reportée au tour ') +
        upcoming.turn,
    )
  // Une dalle est disponible dès qu’elle a passé une résolution sans occupant.
  next.spent = events.filter((e) => !e.blast).map((e) => e.card)
  perks?.recharge(upcoming, notes)
  spell?.recharge()
  if (
    upcoming.turn === s.turn &&
    upcoming.ice != null &&
    !next.spent.includes(upcoming.ice)
  )
    next.spent.push(upcoming.ice)
  if (phase && (!s.rule || s.rule === 'native') && s.trip) {
    next.upcoming = eventFor(next, next.upcoming.turn)
    notes.push((s.title || 'Janus') + ' · Phase II')
  }
  // Cartes, fracture et Horloger partagent une rotation, annulable par ancrage.
  if (s.tactics === true) steps += clockStep(next, events, steps)
  if (anchored && steps) {
    steps = 0
    notes.push('Rotation annulée')
  }
  for (const stone of stones) steps = runeRotation(stone, next, steps, notes)
  steps = steps % 8
  if (steps > 4) steps -= 8
  if (steps < -4) steps += 8
  if (steps) {
    next = rotate(next, steps)
    notes.push('Roue ' + sign(steps))
  }
  if (s.tactics === true) {
    const clock = events.find((e) => e.clock)
    if (clock) {
      if (!steps) clock.clock = 0
      notes.push(
        clock.clock
          ? 'Horloger · ' + sign(clock.clock)
          : 'Horloger · rotation neutralisée',
      )
    }
  }
  reposition(next, notes, events)
  if (s.instinct && s.tactics !== true && s.turn % 2 === 0) corrupt(next, notes)
  for (const stone of stones) runeEnd(stone, next, notes)
  boardEnd(s, next, upcoming, notes)
  if (s.tactics === true) schemes(s, next, events, notes, upcoming)
  if (upcoming.rule && s.turn === upcoming.turn)
    next.upcoming = forecast(next, s.turn + s.period)
  next.turn++
  finish()
  if (upcoming.turn === s.turn && upcoming.rule === 'flux' && next.book)
    refreshHand(next)

  return { next, events, steps, notes }
}

export function eventFor(s, turn) {
  const x = (s.seed ^ Math.imul(turn, 0x85ebca6b)) >>> 0
  if (
    turn === s.turn + 2 &&
    ((s.ascent >= 3 && !s.boss) || (s.ascent >= 10 && s.trip === 'janus'))
  )
    turn--
  const e = { turn, steps: 0 }
  const attacks = s.ids.filter((id) => cards[id].kind === 'attack')
  const mark = attacks[x % attacks.length]
  const seat = s.units[0].slot
  if (s.lastStand)
    return { ...e, blast: [(seat + 7) % 8, seat, (seat + 1) % 8] }
  if (s.trip?.startsWith('abyss')) {
    switch (s.realm) {
      case 0:
        return { ...e, blast: [seat, (seat + 2) % 8] }
      case 1:
        return { ...e, engrave: mark }
      case 2:
        return { ...e, pair: [s.ids[seat], s.ids[(seat + 4) % 8]] }
      case 3:
        return { ...e, ice: s.ids[seat] }
      case 4:
        return { ...e, pair: [s.ids[x % 8], s.ids[(x + 1) % 8]] }
      case 5:
        return { ...e, steps: x & 1 ? 3 : -3 }
    }
  }
  switch (s.trip) {
    case 'morne':
      return s.enraged
        ? { ...e, blast: [seat, (seat + 4) % 8] }
        : { ...e, ice: s.ids[seat] }
    case 'nereus':
      return s.enraged
        ? { ...e, pair: [s.ids[seat], s.ids[(seat + 4) % 8]] }
        : { ...e, steps: 2 }
    case 'ymir':
      return s.enraged ? { ...e, ice: mark } : { ...e, ice: s.ids[seat] }
    case 'bridge':
      return { ...e, steps: 2 }
    case 'moon':
      return { ...e, steps: -2 }
    case 'blades':
      return { ...e, steps: x & 1 ? 3 : -3 }
    case 'hounds':
      return { ...e, engrave: mark }
    case 'flood':
      return { ...e, pair: [s.ids[4], s.ids[7]] }
    case 'harbour':
      return { ...e, ice: s.ids[s.units[1].slot] }
    case 'vulcan':
    case 'kiln': {
      if (s.enraged) return { ...e, steps: x & 1 ? 3 : -3 }
      const slot = s.units[0].slot
      return { ...e, blast: [slot, (slot + 4) % 8] }
    }
    case 'nox':
    case 'twins':
      if (s.enraged) return { ...e, ice: mark }
      return { ...e, pair: [s.ids[x % 4], s.ids[(x % 4) + 4]] }
    case 'gate':
      return { ...e, steps: (x & 1 ? 1 : -1) * (1 + ((x >>> 6) % 2)) }
    case 'frost':
    case 'stars':
      return { ...e, ice: mark }
    case 'coals':
      return { ...e, engrave: mark }
    case 'tide':
      return { ...e, pair: [mark, s.ids[(s.ids.indexOf(mark) + 4) % 8]] }
    case 'vesper':
      return s.enraged
        ? { ...e, steps: 3 }
        : { ...e, pair: [s.ids[seat], s.ids[s.units[1].slot]] }
    case 'bront':
      return s.enraged
        ? { ...e, blast: [seat, (seat + 2) % 8] }
        : { ...e, ice: mark }
    case 'orion': {
      const hot = s.units
        .slice(1)
        .map((u) => s.ids[u.slot])
        .filter((id) => cards[id].kind === 'attack')
      return s.enraged
        ? { ...e, blast: [(seat + 7) % 8, seat, (seat + 1) % 8] }
        : { ...e, engrave: hot.length ? hot[x % hot.length] : mark }
    }
    case 'janus':
      if (!s.enraged) return { ...e, engrave: mark }
    // At casting time, lock the seat, never the moving character.
    case 'elite': {
      const slot = s.units[0].slot
      return { ...e, blast: [(slot + 7) % 8, slot, (slot + 1) % 8] }
    }
    default:
      throw Error('Lieu inconnu')
  }
}
