import { spinBoard, frozen } from './boards.js'
export const ringNames = ['Action', 'Élément', 'Propriété']
const decks = [
  ['fracture'],
  ['overload'],
  ['invert'],
  ['lock'],
  ['eclipse', 'mutation', 'align'],
  ['resonate'],
]
const extras = [
  ['invert', 'lock'],
  ['fracture', 'resonate'],
  ['mutation', 'eclipse'],
  ['invert', 'overload'],
  ['invert', 'overload'],
  ['fracture', 'invert'],
]
const names = {
  fracture: 'Fracture temporelle',
  overload: 'Surcharge',
  invert: 'Inversion des pôles',
  lock: 'Engrenage grippé',
  eclipse: 'Éclipse',
  mutation: 'Mutation',
  align: 'Conjonction',
  resonate: 'Résonance',
}
export function schedule(s, turn, forced) {
  let x =
    (s.seed ^
      Math.imul(turn, 0x9e3779b1) ^
      Math.imul(s.board + 1, 0x85ebca6b)) >>>
    0
  const pick = (n) => {
    x ^= x << 13
    x ^= x >>> 17
    x ^= x << 5
    return (x >>> 0) % n
  }
  let ring = pick(3)
  const steps = (pick(2) ? 1 : -1) * (1 + pick(3))
  const deck = decks[s.board]
  const kind =
    forced ||
    (s.expedition
      ? [...deck, ...extras[s.board]][
          pick(deck.length + extras[s.board].length)
        ]
      : deck[(Math.floor(turn / s.period) - 1) % deck.length])
  if (s.board === 3) {
    const avoid = frozen({ board: 3, turn: turn + Number(kind === 'lock') })
    if (ring === avoid) ring = (ring + 1) % 3
  }
  const free = (ring + 1 + pick(2)) % 3,
    slot = pick(4),
    action = ['Épée', 'Marteau', 'Arc'][pick(3)]
  const element = ['Feu', 'Eau', 'Glace', 'Ombre', 'Foudre', 'Terre'][pick(6)]
  const value = ['Double', 'Zone', 'Percée', 'Drain'][pick(4)]
  const label = {
    fracture: ringNames[ring] + (steps > 0 ? ' ↻ ' : ' ↺ ') + Math.abs(steps),
    invert: ringNames[ring] + ' ' + (slot + 1) + ' ↔ ' + (slot + 5),
    overload: ringNames[ring] + ' 2 PA · ' + ringNames[free] + ' offert',
    lock: ringNames[ring] + ' bloqué',
    eclipse: action + ' → Vide',
    mutation: 'Propriété ' + (slot + 5) + ' → ' + value,
    align: element + ' + arme • +5',
    resonate: '1er cran lié',
  }[kind]
  return {
    kind,
    turn,
    ring,
    steps,
    free,
    slot,
    action,
    element,
    value,
    title: names[kind],
    label,
  }
}
export function arm(s, seed, expedition) {
  s.seed = seed >>> 0
  s.period = expedition ? 2 + (s.seed % 3) : [3, 2, 3, 2, 2, 3][s.board]
  s.expedition = expedition
  s.upcoming = schedule(s, s.period)
  if (s.passives?.delay) s.upcoming.turn++
}
export function advance(s) {
  const e = s.upcoming
  delete s.active
  delete s.freeUsed
  if (!e || s.turn !== e.turn) return
  if (e.cancelled) {
    s.upcoming = schedule(s, s.turn + s.period)
    return
  }
  if (e.kind === 'fracture') {
    const shifted = spinBoard(s, e.ring, e.steps)
    if (shifted) Object.assign(s, shifted)
  } else if (e.kind === 'invert' || e.kind === 'mutation') {
    const i = e.kind === 'invert' ? e.ring : 2
    if (frozen(s) === i) {
      s.lastEvent = { ...e, label: 'Bloqué par le gel' }
      s.upcoming = schedule(s, s.turn + s.period)
      return
    } else {
      const row = s.rings[i].slice(),
        a = e.slot,
        b = a + 4
      if (e.kind === 'invert') [row[a], row[b]] = [row[b], row[a]]
      else row[b] = row[b] === e.value ? 'Simple' : e.value
      s.rings = s.rings.slice()
      s.rings[i] = row
    }
  } else s.active = e
  s.lastEvent = e
  s.upcoming = schedule(s, s.turn + s.period)
}
export function visibleRings(s) {
  if (s.active?.kind !== 'eclipse') return s.rings
  return [
    s.rings[0].map((v) => (v === s.active.action ? 'Vide' : v)),
    ...s.rings.slice(1),
  ]
}
export function price(s, r) {
  const e = s.active
  if (e?.kind !== 'overload') return 1
  return e.ring === r ? 2 : e.free === r && !s.freeUsed ? 0 : 1
}
export function announcement(s) {
  const e = s.upcoming
  return e?.cancelled
    ? 'Événement annulé'
    : e
      ? (e.turn === s.turn ? 'Fin du tour' : 'Fin T' + e.turn) +
        ' · ' +
        e.title +
        ' · ' +
        e.label
      : ''
}
export function explain(e) {
  if (!e) return ''
  return {
    fracture: 'Rotation après les actions. Les couronnes liées suivent.',
    invert:
      'Échange permanent de deux glyphes opposés après la marée. Cases comptées depuis le nord, sens horaire.',
    lock: 'Bloque rotations et gravures pendant le tour suivant. Au Sanctuaire, remplace le gel prévu.',
    overload:
      'Pendant un tour, chaque cran manuel coûte 2 PA sur la première couronne. Le premier cran manuel de la seconde est gratuit.',
    eclipse:
      'Toutes les copies de cette arme deviennent des Vides pendant un tour. Les gravures et rotations sont conservées.',
    mutation:
      'Modifie la propriété de cette case pour le reste du combat. Si le symbole est déjà présent, il devient Simple. Nord = 1, sens horaire.',
    align:
      'Toute attaque de cet élément gagne 5 de puissance pendant un tour. Le bonus permanent des étoiles reste distinct.',
    resonate:
      'Au prochain tour, le premier cran manuel avance aussi la couronne suivante. Dans l’Horlogerie, la troisième couronne suit votre geste.',
  }[e.kind]
}
