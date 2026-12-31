// Adventure-only state. Never borrow combat stats, deck or sockets from a profile.
export const schools = [
  ['Duelliste', 'Après un pas, attaque +2.', 'Après un pas, garde +1.'],
  [
    'Bastion',
    'Après une garde, prochaine attaque +2 au tour suivant.',
    'Première parade du combat +2.',
  ],
  [
    'Pyromancie',
    'Vos frappes de feu gagnent 1 dégât.',
    'Votre premier feu donne 2 de garde.',
  ],
  [
    'Mécanique',
    'Votre premier cran par combat est gratuit.',
    'Un réveil par sort donne 2 de garde.',
  ],
  [
    'Herboristerie',
    'Un soin de dalle rend 2 PV de plus.',
    'Bivouac nourri +2 PV.',
  ],
  [
    'Éclaireur',
    'À 3 sièges ou plus, attaque +2.',
    'Traverser une forêt coûte 1 h.',
  ],
]
export const gates = [0, 20, 50, 90, 140, 200, 270, 350, 440, 540, 650]
export function birth(a, b, extra, known) {
  const deck = [0, 5, 8, ...extra]
  if (
    !schools[a] ||
    !schools[b] ||
    a === b ||
    deck.length !== 5 ||
    new Set(deck).size !== 5 ||
    !deck.every((i) => known.includes(i))
  )
    throw Error('Choix incomplet')
  return {
    schools: [a, b],
    deck,
    ids: [11, 7, 8, 1, 3, 4, 10, 5],
    stash: [],
    levels: {},
    etch: {},
    ink: {},
    xp: 0,
    level: 0,
    copper: 0,
    found: [],
    ranks: [0, 0],
  }
}
export function grow(w, key, n) {
  const k = w.k97
  if (!k || k.found.includes(key)) return
  k.found.push(key)
  k.xp += n
  while (k.xp >= gates[k.level + 1]) {
    k.level++
    w.hp += 2
  }
}
export const tier = (k) => Math.floor(k.level / 2)
export function practice(k, i) {
  if (
    ![0, 1].includes(i) ||
    k.ranks[i] >= 3 - i ||
    k.ranks[0] + k.ranks[1] >= Math.ceil(k.level / 2)
  )
    return false
  k.ranks[i]++
  return true
}
export function canFit(ids, cards) {
  return (
    ids.length === 8 &&
    new Set(ids).size === 8 &&
    ids.every((i) => cards[i]) &&
    ids.filter((i) => cards[i].kind === 'attack').length >= 2
  )
}
export function trade(w, kind, i, j, cards) {
  const k = w.k97
  if (!k || w.run || w.fight) return false
  const rank = tier(k),
    owned = k.ids.includes(i) || k.stash.includes(i)
  function pay(g, c = 0) {
    if (w.gold < g || k.copper < c) return false
    w.gold -= g
    k.copper -= c
    return true
  }
  if (kind === 'swap' && k.ids.includes(i) && owned && i !== j) {
    const next = k.ids.map((n) => (n === i ? j : n === j ? i : n))
    if (!canFit(next, cards) || (!k.ids.includes(j) && !k.stash.includes(j)))
      return false
    k.ids = next
    k.stash = k.stash.map((n) => (n === j ? i : n))
  } else if (kind === 'level' && owned) {
    const n = k.levels[i] || 0
    if (n >= 2 || rank < 1 + 2 * n || !pay(n ? 8 : 4, n + 1)) return false
    k.levels[i] = n + 1
  } else if (
    kind === 'etch' &&
    owned &&
    ['Feu', 'Faille', 'Refuge'].includes(j)
  ) {
    if (
      k.etch[i] === j ||
      (!k.etch[i] &&
        Object.keys(k.etch).length >= (rank >= 3 ? 2 : rank >= 1 ? 1 : 0)) ||
      (!k.freeEtch && !pay(5))
    )
      return false
    if (k.freeEtch) k.freeEtch--
    k.etch[i] = j
  } else if (kind === 'melt' && k.stash.includes(i)) {
    k.stash.splice(k.stash.indexOf(i), 1)
    delete k.levels[i]
    delete k.etch[i]
    k.copper++
  } else if (kind === 'ink' && k.deck.includes(i)) {
    const n = k.ink[i] || 0
    if (
      n >= 2 ||
      (n === 1 &&
        (k.level < 5 ||
          Object.values(k.ink).filter((x) => x === 2).length >= 2)) ||
      (!k.freeInk && !pay(n ? 9 : 5))
    )
      return false
    if (k.freeInk) k.freeInk--
    k.ink[i] = n + 1
  } else if (
    kind === 'buy' &&
    !owned &&
    cards[i] &&
    k.stash.length < 8 &&
    pay(6)
  )
    k.stash.push(i)
  else return false
  return true
}
export function findTile(w, id) {
  const k = w.k97
  if (k.ids.includes(id) || k.stash.includes(id) || k.stash.length >= 8) {
    k.copper++
    return false
  }
  k.stash.push(id)
  return true
}
export function provenance(s, actor, c, parts) {
  const k = s.k97,
    id = s.ids[s.units[actor].slot],
    owner = s.crystal.origins[id],
    etch = k.etch[id]
  const x = { ...c }
  let change = owner === 2 ? 0 : owner === Number(!!actor) ? 1 : -1
  if (!actor && s.spell === 39 && owner === 1) change = 1
  if (!actor && s.spell === 43 && owner === 2) change = 1
  const power = ['attack', 'guard', 'heal'].includes(c.kind)
  if (change && power) {
    x.value = Math.max(1, c.value + change)
    if (x.kind === 'guard' && x.guard) x.guard = x.value
    parts.push(
      ['Votre dalle', 'Dalle adverse', 'Lieu'][owner] +
        (change > 0 ? ' +1' : ' −1'),
    )
  }
  if (etch === 'Feu' && x.kind === 'attack') x.tag = 'Feu'
  if (etch === 'Faille') x.shatter = (x.shatter || 0) + 2
  const bonus = (etch === 'Refuge' ? 2 : 0) + (power ? 0 : k.levels[id] || 0)
  if (bonus) {
    if (c.kind === 'guard') {
      x.value += bonus
      x.guard = x.value
    } else x.selfGuard = (x.selfGuard || 0) + bonus
  }
  return x
}
