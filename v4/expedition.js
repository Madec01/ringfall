import { converge } from './convergence.js'
import { classWeapon } from './techniques.js'
import { spice } from './valor.js'
import { applyDifficulty } from './chronicle.js'
import { recordPass } from './detours.js'
import { awaken } from './instinct.js'
import { arm } from './ascend.js'
import { others, chart, depths } from './roads.js'
import { prepare } from './passives.js'
import { cards, create, valid, eventFor } from './engine.js'

export const sites = {
  ...others,
  ...depths,
  gate: {
    name: 'La herse',
    zone: 0,
    foes: 1,
    life: [17, 15],
    limit: 6,
    goal: 'Éliminez l’Assassin',
    rule: 'Sa mort ouvre la porte, même si le Vagabond survit. La roue tourne tous les deux tours.',
    hunt: 1,
  },
  frost: {
    name: 'Le dernier feu',
    zone: 3,
    foes: 1,
    life: [16, 16],
    limit: 4,
    goal: 'Survivez et éliminez un ennemi',
    rule: 'Abattez au moins un ennemi et survivez au tour 4. Le givre éteint une carte pendant un tour.',
    hold: true,
  },
  coals: {
    name: 'La fonderie',
    zone: 1,
    foes: 1,
    life: [20, 18],
    limit: 8,
    goal: 'Éliminez les deux ennemis',
    rule: 'Une attaque gagne 4 dégâts pendant un tour, pour les deux camps. Victoire élite · 2 braises en plus.',
    elite: true,
  },
  tide: {
    name: 'Le déluge',
    zone: 2,
    foes: 2,
    life: [22, 24],
    limit: 7,
    goal: 'Abattez l’Archer',
    rule: 'Le Gardien protège l’Archer. Le fort absorbe 3 dégâts. Les marées échangent deux cartes tous les deux tours.',
    hunt: 2,
  },
  stars: {
    name: 'L’occultation',
    zone: 4,
    foes: 1,
    life: [20, 19],
    limit: 8,
    goal: 'Brisez les deux sceaux',
    rule: 'Vainquez les deux porteurs. Une éclipse fissure une attaque pendant un tour.',
  },
  elite: {
    name: 'Les sentinelles',
    zone: 0,
    foes: 2,
    life: [23, 22],
    limit: 9,
    goal: 'Éliminez les deux gardes',
    rule: 'Le fort absorbe 3 dégâts. Les sièges marqués infligent 7 PV à leur occupant tous les deux tours. Victoire élite · 2 braises en plus.',
    elite: true,
  },
  janus: {
    name: 'Janus',
    zone: 5,
    foes: 3,
    life: [46, 46],
    limit: 11,
    goal: 'Terrassez Janus',
    rule: 'Deux faces, une vie. Une attaque gagne +3 tous les deux tours. À mi-vie, Janus avance et il vise trois sièges à chaque tour. Chaque croix frappe pour 7 PV, même à travers une garde. Janus peut aussi être touché.',
  },
}
// Rencontre hors du tirage normal, accessible uniquement par le pacte.
Object.defineProperty(sites, 'orion', {
  value: {
    ...sites.nox,
    name: 'Orion',
    secret: true,
    life: [66, 66],
    goal: 'Éteignez les deux étoiles',
    rule: 'Deux astres, une vie. Une attaque gagne +3. À mi-vie, Orion vise votre siège et ses deux voisins. Victoire · 5 braises.',
  },
})
// Les adversaires de l’autel ne font jamais partie des tirages ordinaires.
Object.defineProperties(sites, {
  vesper: {
    value: {
      ...sites.nox,
      secret: true,
      zone: 5,
      name: 'Vesper',
      goal: 'Arrêtez le pendule',
      life: [67, 67],
      limit: 9,
      rule: 'Deux ailes, une vie. Une carte du héros et une de Vesper échangent leurs places. À mi-vie, la roue avance de trois crans à chaque tour. Victoire · 5 braises.',
    },
  },
  bront: {
    value: {
      ...sites.ymir,
      secret: true,
      name: 'Bront',
      goal: 'Brisez le colosse',
      life: [85, 85],
      limit: 9,
      rule: 'Deux poings, une vie. Une attaque gèle pour un tour. À mi-vie, deux sièges explosent à chaque tour pour 7 dégâts chacun, y compris sous Bront. Victoire · 5 braises.',
    },
  },
})
export const forks = [
  ['gate'],
  ['frost', 'coals'],
  ['tide'],
  ['stars', 'elite'],
  ['janus'],
]
export const charms = { fang: 'Croc de verre', spring: 'Ressort royal' }
export function startTrip(ids, gear, seed) {
  if (!valid(ids)) throw Error('Roue invalide')
  return {
    ids: ids.slice(),
    gear: gear.slice(),
    seed: seed >>> 0,
    hp: 30,
    max: 30,
    embers: 0,
    marks: [],
    charm: null,
    trail: [],
    phase: 'camp',
    fight: null,
  }
}
export function voyage(
  ids,
  gear,
  seed,
  oath = false,
  long = false,
  ascent = 0,
) {
  return {
    ...startTrip(ids, gear, seed),
    oath,
    instinct: true,
    alchemy: true,
    odyssey: true,
    detours: [],
    hp: oath ? 20 : 30,
    max: oath ? 20 : 30,
    map: chart(seed, long, ascent),
    ascent,
    passives: [],
  }
}
export function offers(t) {
  const bag = cards.filter((c) => !t.ids.includes(c.id) && c.rarity > 0)
  const pick = (fn, n) => {
    let a = bag.filter(fn)
    if (!a.length) a = bag
    const id = a[((t.seed >>> n) + t.trail.length) % a.length].id
    bag.splice(
      bag.findIndex((c) => c.id === id),
      1,
    )
    return id
  }
  return [
    pick((c) => c.kind === 'attack' && c.rarity < 3, 2),
    pick((c) => c.kind === 'guard' || c.kind === 'heal', 8),
    pick((c) => c.rarity === 3, 15),
  ]
}
export function paths(t) {
  const n = t.trail.length
  if (n >= 5)
    return (
      [
        ['market', 'forge', 'rest'],
        ['swap', 'spring', 'fang', 'rest'],
        ['market', 'forge', 'rest'],
        ['pact', 'swap', 'rest'],
        ['forge', 'swap', 'rest', 'spring', 'fang'],
      ][n - 5] || []
    )
  return (
    [
      ['march'],
      ['forge', 'swap', 'rest'],
      ['market', 'fang', 'spring', 'rest'],
      ['pact', 'forge', 'swap', 'rest'],
      ['forge', 'swap', 'rest', 'spring', 'fang'],
    ][n] || []
  )
}
export const prices = {
  forge: 2,
  swap: 0,
  rest: 0,
  market: 2,
  fang: 4,
  spring: 4,
  pact: 0,
  march: 0,
}
// Each camp is one decision. Previewing a service never mutates the run.
export function service(t, { kind, a, b }) {
  if (
    t.prize ||
    t.phase !== 'camp' ||
    !paths(t).includes(kind) ||
    prices[kind] > t.embers
  )
    return null
  const q = { ...t, ids: t.ids.slice(), embers: t.embers - prices[kind] }
  const id = t.ids[a]
  if (kind === 'forge') {
    if (
      !['attack', 'guard', 'heal'].includes(cards[id]?.kind) ||
      t.marks.includes(id)
    )
      return null
    q.marks = [...t.marks, id]
  }
  if (kind === 'swap') {
    if (id == null || t.ids[b] == null || a === b) return null
    ;[q.ids[a], q.ids[b]] = [q.ids[b], q.ids[a]]
  }
  if (kind === 'market') {
    if (id == null || !offers(t).includes(b) || t.marks.includes(id))
      return null
    q.ids[a] = b
  }
  if (kind === 'rest') {
    q.hp = Math.min(t.max, t.hp + (t.ascent >= 4 ? 6 : 10))
    if (q.hp === t.hp) {
      q.max += 3
      q.hp += 3
    }
  }
  if (kind === 'pact') {
    if (t.hp <= 5) return null
    q.hp -= 5
    q.embers += 3
    q.blessed = true
  }
  if (kind in charms) {
    if (t.charm === kind) return null
    q.charm = kind
  }
  if (t.trail.length === (t.map?.length || 5) - 1) {
    const recovery = Math.min(q.max - q.hp, q.embers)
    q.hp += recovery
    q.embers -= recovery
  }
  return valid(q.ids) ? q : null
}
export const deadline = (site, rank) =>
  site.limit -
  (rank >= 2 && site.elite ? 3 : rank >= 5 && site.foes === 3 ? 2 : 0)
export function embark(t, site, action) {
  const n = t.trail.length
  const q = service(t, action)
  if (!q || !(t.map || forks)[n]?.includes(site)) return null
  const d = sites[site]
  const seed = (t.seed + Math.imul(n + 1, 0x9e3779b9)) >>> 0
  const base = create(q.ids, d.foes, seed, n || t.map ? seed % 8 : 0)
  if (q.blessed) base.relicLimit = 3
  base.boss = d.foes === 3
  base.trip = site
  base.realm = d.zone
  base.marks = q.marks.slice()
  base.charm = q.charm
  base.limit = deadline(d, q.ascent)
  base.hunt = d.hunt || 0
  base.hold = !!d.hold
  base.units[0].hp = q.hp
  base.units[0].max = q.max
  d.life.forEach((v, i) => (base.units[i + 1].hp = base.units[i + 1].max = v))
  if (q.charm === 'spring') base.points = 3
  if (base.boss) {
    if (site === 'nox') base.units[2].slot = 3
    if (site === 'ymir' || site === 'nereus') base.units[2].slot = 2
    if (t.map && site === 'janus')
      for (const u of base.units.slice(1)) u.hp = u.max = 58
    base.title = d.name
    base.units[1].name = d.name + ' I'
    base.units[2].name = d.name + ' II'
  }
  if (t.map) {
    if (t.alchemy) base.alchemy = true
    base.passives = q.passives.slice()
    prepare(base)
  }
  if (q.build?.convergence) {
    converge(base, q.ids, d.zone % 6, seed % 8, classWeapon[q.build.hero] ?? 0)
    base.crystal.nativeRule = d.rule
  }
  if (q.ascent) base.ascent = q.ascent
  if (q.ascent >= 5 && base.boss) arm(base, 1, [])
  if (q.ascent >= 5 && d.elite) {
    arm(base, 1, [])
    arm(base, 2, [])
  }
  if (q.ascent >= 7) {
    const strongest = base.ids
      .filter((id) => cards[id].kind === 'attack')
      .sort(
        (a, b) =>
          cards[b].value +
          (q.marks.includes(b) ? 3 : 0) -
          cards[a].value -
          (q.marks.includes(a) ? 3 : 0),
      )[0]
    base.spent = [strongest]
  }
  if (q.ascent >= 8 && !base.boss)
    base.units.push({
      ...base.units[1],
      name: 'Squelette',
      slot: 5,
      hp: t.instinct ? 7 : 12,
      max: t.instinct ? 7 : 12,
    })
  if (t.instinct && !base.boss) awaken(base)
  if (t.alchemy) applyDifficulty(base, t)
  if (t.odyssey) {
    base.odyssey = true
    if (d.elite) spice(base, t, site)
  }
  base.upcoming = eventFor(base, q.ascent === 10 && site === 'janus' ? 1 : 2)
  const gear = q.blessed ? ['jump', 'swap', 'wake'] : q.gear.slice()
  const fight = {
    gear,
    start: base,
    base,
    offset: 0,
    target: base.hunt || 1,
    history: [],
    log: [],
  }
  return {
    ...recordPass(q),
    phase: 'fight',
    site,
    action,
    fight,
    blessed: false,
  }
}
export function conclude(t) {
  const s = t.fight?.base
  if (t.phase !== 'fight' || !s?.result) return t
  const won = s.result === 'Victoire',
    elite = !!sites[t.site].elite
  const gain = won ? 2 + (elite ? 2 : sites[t.site].secret ? 3 : 0) : 0
  const settled = won && t.pledge?.due === t.trail.length + 1
  const entry = {
    site: t.site,
    turn: s.turn,
    hp: s.units[0].hp,
    gain,
    won,
    action: t.action,
  }
  const trail = [...t.trail, entry],
    total = t.map?.length || 5
  return {
    ...t,
    prize: !!t.map && won && trail.length < total,
    hp: entry.hp,
    trail,
    embers: t.embers + gain + (settled ? 5 : 0),
    ...(settled ? { pledge: { ...t.pledge, paid: true } } : {}),
    phase: !won ? 'lost' : trail.length === total ? 'won' : 'camp',
    fight: null,
  }
}
export function score(t) {
  return (
    t.trail.reduce(
      (v, r) => v + (r.won ? 100 + r.gain * 10 - r.turn * 3 : 0),
      0,
    ) + t.hp
  )
}
