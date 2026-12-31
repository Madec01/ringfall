import { territory } from './territory10.js'
import { cards } from './engine.js'
import { setBoard } from './boards.js'
import { runeStart } from './runes.js'

// The two brass sockets in the workshop are guarantees. Other sockets form the draw pile.
export const sockets = [3, 4]
export const hearts = [
  ['Cendres', 0xffb770, 'fracture', [12, 8, 24, 38]],
  ['Braise', 0xff6332, 'charge', [0, 48, 31, 20]],
  ['Marées', 0x45cffa, 'tide', [50, 16, 42, 27]],
  ['Givre', 0x9fe5ff, 'ice', [43, 29, 54, 10]],
  ['Éclipse', 0xba86ff, 'eclipse', [15, 37, 55, 56]],
  ['Temps', 0xfed269, 'swap', [51, 57, 52, 14]],
  ['Racines', 0x88eb95, 'fort', [26, 18, 40, 19]],
  ['Venin', 0xadf15c, 'curse', [49, 37, 24, 9]],
  ['Orage', 0x887aff, 'echo', [5, 13, 35, 23]],
  ['Verre', 0x61fff2, 'mutate', [53, 10, 12, 16]],
]
export function locationHeart(w) {
  const c = w.cells[w.pos]
  if (w.surface) return 9
  if (w.saga)
    return w.fight?.site
      ? ({ raven: 0, tomb: 0, mine: 1, bell: 2, ice: 3, arches: 4, king: 5 }[
          w.fight.site
        ] ?? territory(w, c))
      : territory(w, c)
  const fixed = {
    mine: 1,
    raven: 4,
    king: 5,
    mill: 6,
    ice: 3,
    bell: 2,
    healer: 6,
    tomb: 0,
  }
  return (
    fixed[c.site?.key] ??
    { forest: 6, marsh: 7, pass: 8, bridge: 2 }[c.land || c.terrain] ??
    w.fight.realm ??
    0
  )
}
const packs = {
  Squelette: [1, 12, 8, 22, 25, 3, 4, 33],
  Gobelin: [17, 23, 37, 11, 26, 21, 24, 38],
  Assassin: [12, 24, 17, 26, 9, 38, 28, 21],
  Vagabond: [17, 23, 8, 5, 21, 34, 11, 38],
  Gardien: [22, 1, 6, 41, 20, 18, 4, 59],
  Archer: [11, 23, 37, 39, 12, 43, 5, 16],
  Vampire: [9, 55, 19, 58, 24, 37, 27, 15],
  Mage: [5, 0, 13, 50, 43, 14, 53, 21],
  Golem: [1, 46, 41, 22, 54, 6, 18, 45],
  Nécromancien: [55, 9, 56, 40, 58, 37, 25, 27],
  Janus: [15, 52, 57, 12, 54, 59, 13, 5],
}
const pick = (arr, seed) => arr[seed % arr.length]
const attack = (id) => cards[id].kind === 'attack'
export function mergeWheel(ids, names, seed, heart, marks = [], preferred) {
  const roll = Math.imul(seed ^ 0xb5297a4d, 0x9e3779b1) >>> 0
  const hero = sockets.map((i) => ids[i])
  const pool = ids.filter(
    (id) => !hero.includes(id) && (hero.some(attack) || attack(id)),
  )
  hero.push(
    pool.includes(preferred)
      ? preferred
      : (pick(
          pool.filter((id) => marks.includes(id)),
          roll,
        ) ?? pick(pool, roll)),
  )
  const taken = new Set(hero)
  const foe = [],
    place = []
  const add = (dest, group, filter = () => true) => {
    const id = group.find((n) => !taken.has(n) && filter(n))
    if (id == null) return false
    dest.push(id)
    taken.add(id)
    return true
  }
  const decks = names.map(
    (n) =>
      packs[n.replace(/ I+$/, '')] ||
      packs[heart === 1 ? 'Golem' : heart === 4 ? 'Nécromancien' : 'Mage'],
  )
  const all = decks.flat()
  const attacks = cards.filter((c) => attack(c.id)).map((c) => c.id)
  const loc = hearts[heart][3]
  add(place, loc, attack) || add(place, attacks)
  add(place, loc, (id) => !attack(id)) || add(place, [8, 10, 18, 21, 29, 37, 4])
  for (let i = 0; i < 2; i++) {
    const deck = decks[i % decks.length]
    if (i === 0 && deck === packs.Squelette && add(foe, [1])) continue
    const options = deck.filter((id) => attack(id) && !taken.has(id))
    add(
      foe,
      [pick(options, (roll >>> (8 + i * 5)) % 3)].filter(Number.isInteger),
    ) ||
      add(foe, all, attack) ||
      add(foe, attacks)
  }
  add(foe, all, (n) => !attack(n)) || add(foe, [4, 7, 10, 18, 20, 21, 29, 37])
  const wheel = [
    foe[0],
    place[0],
    foe[2],
    hero[0],
    hero[1],
    place[1],
    hero[2],
    foe[1],
  ]
  const origins = Object.fromEntries(
    [hero, foe, place].flatMap((a, i) => a.map((n) => [n, i])),
  )
  return { wheel, origins }
}
export const sources = ['Vous', 'Adversaires', 'Lieu']
export function converge(s, ids, heart, shift = 0, weapon = 0) {
  const { wheel, origins } = mergeWheel(
    ids,
    s.units.slice(1).map((u) => u.name),
    s.seed,
    heart,
    s.marks,
    s.k97?.preferred,
  )
  const [name, color, rule] = hearts[heart]
  s.crystal = { name, color, origins, weapon }
  s.hostile =
    s.encounter === 3
      ? [
          { id: 17, level: 3 },
          { id: 15, level: 4 },
        ]
      : s.units.length > 2
        ? [{ id: 17, level: 2 }]
        : []
  if (s.ash?.site === 'raven') {
    // Teach the skeleton weakness with the strongest available guard break.
    const first = wheel.indexOf(
      wheel
        .filter(attack)
        .sort(
          (a, b) =>
            (cards[b].shatter || 0) * 2 +
            cards[b].value -
            (cards[a].shatter || 0) * 2 -
            cards[a].value,
        )[0],
    )
    if (first >= 0) shift = 4 - first
  }
  s.ids = wheel.map((_, i) => wheel[(i - shift) & 7])
  if (s.cardLevels)
    s.cardLevels = s.cardLevels.map((l, i) => (origins[i] === 0 ? l : 1))
  s.holo = s.holo?.filter((i) => origins[i] === 0) || []
  runeStart(s)
  if (s.trip && !s.lab) {
    // Preserve site objectives, signature events and boss phases.
    s.crystal.native = true
  } else
    setBoard(
      s,
      rule,
      rule === 'tide' ? 2 : 3,
      s.encounter === 3 ? 'phase' : 'off',
    )
  return s
}
