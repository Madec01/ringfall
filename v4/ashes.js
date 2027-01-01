import { reach, chooseRoad, coach, travelCoach } from './wayfarer.js'
import { local, silenced } from './districts11.js'
import { tells10 } from './boss10.js'
import {
  challenger,
  lock10,
  options10,
  choose10,
  travel10,
  storyStart,
  tasks10,
} from './saga10.js'
import { survey } from './journey98.js'
import { grade98, slot98 } from './journey98.js'
import { count, victory } from './life93.js'
import { active } from './company90.js'
import { activeSuit, forgeOpen, yieldMetal } from './loot89.js'
import { scenes, chooseStory, thread } from './stories87.js'
import { styles } from './techniques.js'
import {
  migrate,
  cost76,
  remaining,
  tick,
  land,
  supplies,
  capacity,
  sleep,
  price,
  engagement,
  terrainNames,
  used,
  limit,
} from './travel76.js'
import { ascend, descend, room, vaultAct, vaultQuests } from './vault73.js'
// Les Marches de Cendre. Toute la simulation tient dans un objet JSON.
// Les sites et leurs contrats sont stables, la marche des patrouilles,
// les reliefs secondaires et les caches dépendent de la graine.
const radius = 8
const hex = [
  [1, 0],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [0, -1],
  [1, -1],
]
const distance = (a, b) =>
  Math.max(
    Math.abs(a.q - b.q),
    Math.abs(a.r - b.r),
    Math.abs(a.q + a.r - b.q - b.r),
  )
const randomizer = (seed) => () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const layout = [
  [
    -4,
    2,
    'village',
    'Brumelande',
    'home',
    '« Le roi a disparu derrière trois portes d’airain. Prends le coffre près de la route. » — Maëlle',
  ],
  [
    -3,
    2,
    'chest',
    'La malle du guet',
    'cache',
    'Une épée repose sous une vieille cape. Le fourreau porte le blason du guet.',
    1,
  ],
  [
    -5,
    0,
    'tower',
    'Tour du Corbeau',
    'raven',
    'Un archer sans chair veille sur le premier sceau. Son carquois est vide. Sa lame, intacte.',
  ],
  [
    -2,
    -2,
    'mill',
    'Moulin des soupirs',
    'mill',
    'Une roue broie le second sceau. Le meunier veut sauver sa récolte avant de couper la vanne.',
  ],
  [
    2,
    -2,
    'village',
    'Rochebrune',
    'east',
    '« Le troisième sceau est enterré sous la mine. Ceux qui en reviennent entendent toujours les pics. » — Edda',
  ],
  [
    4,
    -4,
    'mine',
    'Mine du couchant',
    'mine',
    'Une galerie rougeoyante. Les pillards ont scellé leur butin dans le métal du dernier sceau.',
  ],
  [
    6,
    -1,
    'fort',
    'Le Cadran noir',
    'king',
    'Janus règne sur les cendres depuis la chute du roi. Les deux visages gardent la même vie.',
  ],
  [
    -6,
    3,
    'camp',
    'Le chariot brisé',
    'cart',
    'Des traces de sang mènent aux bois. Un enfant murmure « Ils ont emmené la guérisseuse… »',
  ],
  [
    -7,
    5,
    'cave',
    'Antre des ronces',
    'healer',
    'Une femme captive tresse un garrot de lierre. Son geôlier sommeille sur la clef.',
  ],
  [
    -5,
    6,
    'shrine',
    'Fontaine du cerf',
    'deer',
    'Une goutte d’eau pour chaque année perdue. La pierre semble respirer.',
  ],
  [
    -2,
    5,
    'chest',
    'Barque du passeur',
    'boat',
    'Sous les filets, un coffret cache une vieille monnaie.',
    10,
  ],
  [
    -1,
    7,
    'ruin',
    'Les pieux noirs',
    'stakes',
    'Les sentinelles d’os gardent les reliques des contrebandiers.',
  ],
  [
    -7,
    1,
    'chest',
    'La tombe du barde',
    'bard',
    'Une dernière mélodie gravée dans le bois.',
    6,
  ],
  [
    -3,
    -4,
    'ruin',
    'La nef éventrée',
    'nave',
    'Un brasier rit au milieu des bancs écroulés. Dessous, des réserves d’huile.',
  ],
  [
    -1,
    -6,
    'tower',
    'Flèche du nord',
    'spire',
    'Des échelles rongées de sel montent vers un nid de rapaces.',
  ],
  [
    -2,
    0,
    'shrine',
    'La borne de verre',
    'glass',
    'Une carte entière flotte dans le verre. Un seul éclat de lumière subsiste.',
  ],
  [
    1,
    -7,
    'camp',
    'Bivouac des exilés',
    'exile',
    'Leurs provisions sont presque épuisées. Une femme tient une lame ancienne sur ses genoux.',
  ],
  [
    3,
    -7,
    'chest',
    'Reliquaire blanc',
    'white',
    'Un cerf d’argent se détache sur le verrou.',
    11,
  ],
  [
    5,
    -6,
    'cave',
    'Gueule de givre',
    'ice',
    'Un chevalier de glace sommeille sous la roche. Son armure porte des runes bleues.',
  ],
  [
    7,
    -6,
    'shrine',
    'Autel des vents',
    'wind',
    'Deux offrandes. La première recoud les plaies, la seconde dévoile les terres lointaines.',
  ],
  [
    7,
    -4,
    'tower',
    'Phare des braises',
    'fire',
    'Le dernier guetteur refuse d’éteindre son fanal. Ses alliés montent la garde.',
  ],
  [
    4,
    -1,
    'chest',
    'Le frêne creux',
    'ash',
    'Un bouclier poli par le temps recouvre un coffre.',
    8,
  ],
  [
    2,
    1,
    'camp',
    'Les trois sœurs',
    'sisters',
    '« Le pont du sud est dangereux. Retrouve la cloche du temple et nous paierons ton passage. »',
  ],
  [
    1,
    4,
    'ruin',
    'Temple des noyés',
    'bell',
    'Les écailles de bronze d’une cloche affleurent. Des ombres se lèvent dans la vase.',
  ],
  [
    1,
    6,
    'chest',
    'Jetée oubliée',
    'jetty',
    'Le coffre d’un capitaine attend le retour de la marée.',
    13,
  ],
  [
    3,
    4,
    'tower',
    'Guet du sud',
    'south',
    'Des vautours décrivent de grands cercles au-dessus du poste déserté.',
  ],
  [
    4,
    2,
    'shrine',
    'Lueur des marais',
    'marsh',
    'Des fleurs phosphorescentes s’ouvrent à la tombée du jour.',
  ],
  [
    5,
    2,
    'mine',
    'Les veines d’or',
    'ore',
    'Le filon craque. Un coup de plus pourrait ouvrir la voûte… ou l’effondrer.',
  ],
  [
    7,
    0,
    'cave',
    'Caveau des rois',
    'tomb',
    'Un pacte ancien retient les morts sous cette voûte. Leur trésor pourrait renverser Janus.',
  ],
  [
    2,
    -5,
    'ruin',
    'Les quatre arches',
    'arches',
    'Une mosaïque inachevée attend la dernière pièce de son motif.',
  ],
]
export const items = [
  ['Épée du voyageur', 'weapon', 0, 0, 0, 0, 0],
  ['Épée du guet', 'weapon', 1, 1, 0, 0, 9],
  ['Masse d’acier', 'weapon', 2, 2, 0, 0, 24],
  ['Couperet du roi', 'weapon', 3, 3, 0, 0, 52],
  ['Lame de l’aube', 'weapon', 4, 3, 1, 2, 68],
  ['Gambison', 'armor', 0, 0, 0, 0, 0],
  ['Brigandine', 'armor', 1, 0, 1, 3, 12],
  ['Haubert', 'armor', 2, 0, 2, 5, 25],
  ['Égide du frêne', 'armor', 3, 0, 3, 4, 36],
  ['Cuirasse de givre', 'armor', 4, 0, 3, 9, 55],
  ['Sou du passeur', 'charm', 0, 0, 0, 0, 14, '+3 or par victoire'],
  ['Cerf d’argent', 'charm', 0, 0, 0, 6, 16],
  ['Lanterne', 'charm', 0, 0, 0, 0, 15, 'Vue étendue de 1 case'],
  ['Dent de requin', 'charm', 0, 1, 0, 0, 23],
  ['Tresse de lierre', 'charm', 0, 0, 0, 0, 21, '+5 PV après une victoire'],
  ['Médaillon de pierre', 'charm', 0, 0, 2, 0, 18],
  ['Croissant d’ivoire', 'weapon', 2, 1, 2, 0, 25],
  ['Cotte d’épines', 'armor', 2, 1, 0, 3, 27],
  ['Rubis des exilés', 'charm', 0, 1, 1, 0, 42],
  ['Glaive des marées', 'weapon', 3, 2, 0, 5, 37],
  ['Hache du guet', 'weapon', 5, 2, 1, 0, 45],
  ['Cuirasse du Prévôt', 'armor', 5, 0, 2, 7, 48],
  ['Bottes du rôdeur', 'charm', 0, 0, 0, 0, 10, 'Forêt en 1 h'],
  ['Sac d’explorateur', 'charm', 0, 0, 0, 0, 8, 'Jusqu’à 7 provisions'],
  ['Arc de la lisière', 'weapon', 6, 1, 0, 0, 8],
  ['Dagues de suie', 'weapon', 7, 1, 0, 0, 12],
  ['Bâton du veilleur', 'weapon', 8, 1, 0, 2, 18],
  ['Marteau solaire', 'weapon', 9, 2, 0, 0, 72],
  ['Fanal rouge', 'weapon', 3, 0, 0, 0, 22, 'Lame d’Orme'],
  ['Grèves de cuivre', 'boots', 0, 0, 0, 0, 10, 'Après un pas, +1 garde'],
].map(([name, slot, tier, attack, guard, hp, price, special], id) => ({
  id,
  name,
  slot,
  tier,
  attack,
  guard,
  hp,
  price,
  desc:
    special ||
    [
      attack && '+' + attack + ' dégâts',
      guard && '+' + guard + ' garde',
      hp && '+' + hp + ' PV max.',
    ]
      .filter(Boolean)
      .join(' · ') ||
    'Équipement de départ',
}))
for (const item of items)
  if (item.slot === 'weapon') item.desc += ' · ' + styles[item.id][1]
export function stats(w) {
  const set = activeSuit(w.equipped)
  const list = Object.values(w.equipped)
    .filter((id) => id != null)
    .map((id) => items[id])
  const sum = (k) => list.reduce((v, m) => v + m[k], set?.[k] || 0)
  return {
    weapon: items[w.equipped.weapon].tier,
    armor: items[w.equipped.armor].tier,
    max:
      32 +
      (w.k97?.level || 0) * 2 +
      count(w, 3) * 3 +
      sum('hp') +
      (w.k97
        ? grade98(w, w.equipped.charm) + grade98(w, w.equipped.boots)
        : 0) +
      (set?.max || 0),
    hp: w.hp,
    attack: sum('attack') + grade98(w, w.equipped.weapon),
    guard: sum('guard') + (w.k97 ? 0 : grade98(w, w.equipped.armor)),
  }
}
export const rewardPrice = (id) => Math.floor(items[id].price / 2)
const keyCell = (w, key) => w.cells.find((c) => c.site?.key === key)
const at = (w, q, r) => w.cells.find((c) => c.q === q && c.r === r)?.id
const has = (w, key) => keyCell(w, key).site.done
const enemy = (w, id) => w.enemies.find((u) => u.pos === id)
export const passable = (w, id) =>
  !!w.cells[id] && !['water', 'mountain'].includes(land(w.cells[id]))
function reveal(w, range = 2) {
  for (const c of w.cells)
    if (
      !w.seen.includes(c.id) &&
      distance(w.cells[w.pos], c) <=
        range +
          (w.equipped.charm === 12 ? 1 : 0) +
          (land(w.cells[w.pos]) === 'pass'
            ? 3
            : land(w.cells[w.pos]) === 'plain' && !w.cells[w.pos].site
              ? 1
              : 0)
    )
      w.seen.push(c.id)
}
function reachable(w, filter) {
  const via = new Map([[w.pos, null]])
  for (const [id] of via)
    for (const n of w.cells[id].near)
      if (!via.has(n) && passable(w, n) && filter(id, n)) via.set(n, id)
  return via
}
export const travelCost = cost76
export const elapsed = (w) => w.hours ?? w.steps
// Bucketed shortest paths. A discovered route may end at the edge of the fog.
export function pathTo(
  w,
  id,
  { explore = false, avoid = false, discover = false } = {},
) {
  if (w.fight || !passable(w, id) || id === w.pos) return []
  const blocked = avoid ? new Set(w.enemies.flatMap((u) => u.route)) : null
  const known = new Set(w.seen),
    via = new Map(),
    best = new Map([[w.pos, 0]]),
    buckets = [[w.pos]]
  for (let cost = 0; cost < buckets.length; cost++) {
    for (const cur of buckets[cost] || []) {
      if (best.get(cur) !== cost) continue
      if (cur === id) {
        const route = []
        for (let n = id; n !== w.pos; n = via.get(n)) route.unshift(n)
        return route
      }
      if (!explore && enemy(w, cur)) continue
      for (const n of w.cells[cur].near) {
        if (
          !passable(w, n) ||
          blocked?.has(n) ||
          (!explore && !known.has(n) && n !== id)
        )
          continue
        const bonus = discover
          ? known.has(n)
            ? w.cells[n].site && !w.cells[n].site.done
              ? 1
              : 5
            : 2
          : 1
        const t = cost + travelCost(w, n) * bonus
        if (t >= (best.get(n) ?? Infinity)) continue
        best.set(n, t)
        via.set(n, cur)
        ;(buckets[t] ??= []).push(n)
      }
    }
  }
  return []
}
// Both the HUD and the confirmed walk use this exact simulation.
export function journey74(w, route) {
  const start = elapsed(w),
    taken = []
  const messages = []
  for (const id of route) {
    if (w.road12?.pending) break
    if (w.fight || !passable(w, id) || !w.cells[w.pos].near.includes(id)) break
    if (travelCost(w, id) > remaining(w)) break
    const message = step(w, id)
    taken.push(id)
    if (w.fight) break
    if (message) messages.push(message)
    if (w.saga && !w.surface) {
      const event = reach(w, stats(w).max)
      if (event) messages.push(event)
      if (w.road12.pending) break
    }
  }
  return {
    taken,
    msg: messages.join(' · '),
    hours: elapsed(w) - start,
    day: w.day,
    contact: w.fight?.name || null,
    effect: w.fight?.effect?.text || '',
    ...(w.road12?.pending ? { discovery: true } : {}),
    halt: !w.road12?.pending && !w.fight && taken.length < route.length,

    stop: w.pos,
  }
}
// Plot a whole journey without exposing or mutating unrevealed sites.
export function routes75(w, id, via = null) {
  const result = []
  for (const [name, flags] of [
    ['Rapide', {}],
    ['Prudent', { avoid: true }],
    ['Exploration', { discover: true }],
  ]) {
    const options = { explore: true, ...flags }
    const first = via == null ? [] : pathTo(w, via, options)
    if (via != null && !first.length) continue
    const last = pathTo(via == null ? w : { ...w, pos: via }, id, options)
    if (!last.length) continue
    let path = first.concat(last)
    let stopover = null
    if (flags.discover && via == null && !w.surface && result[0]?.total >= 3) {
      // Only offer known optional stops within a small time budget.
      let best = result[0].total + 4
      for (const n of w.seen) {
        const site = w.cells[n].site
        if (
          n === id ||
          n === w.pos ||
          !site ||
          site.done ||
          !['shrine', 'ruin', 'chest'].includes(site.kind)
        )
          continue
        if (
          distance(w.cells[w.pos], w.cells[n]) +
            distance(w.cells[n], w.cells[id]) >=
          best
        )
          continue
        const to = pathTo(w, n, { explore: true })
        const rest = pathTo({ ...w, pos: n }, id, { explore: true })
        const detour = to.concat(rest)
        const duration = detour.reduce((sum, k) => sum + travelCost(w, k), 0)
        if (
          !to.length ||
          !rest.length ||
          duration >= best ||
          to.includes(id) ||
          rest.includes(w.pos)
        )
          continue
        best = duration
        stopover = n
        path = detour
      }
    }
    if (stopover == null && result.some((r) => r.path.join() === path.join()))
      continue
    const copy = structuredClone(w)
    const leg = journey74(
      copy,
      stopover == null ? path : path.slice(0, path.indexOf(stopover) + 1),
    )
    result.push({
      ...leg,
      stopover,
      name,
      path,
      total: path.reduce((s, n) => s + travelCost(w, n), 0),
      loss: w.hp - copy.hp,
      unknown: leg.taken.some((n) => !w.seen.includes(n)),
    })
  }
  return result
}
export function activity(w, search = false) {
  if (w.fight || !remaining(w)) return ''
  const c = w.cells[w.pos]
  if (search && (w.surface || c.searched)) return ''
  const hit = tick(w, 1)
  if (hit) return startFight(w, hit)
  if (!search) return 'Une heure passe.'
  c.searched = true
  reveal(w, 3)
  if (
    (land(c) === 'marsh' || c.site?.kind === 'ruin') &&
    supplies(w) < capacity(w)
  ) {
    w.food = supplies(w) + 1
    return '+1 provision · environs révélés'
  }
  return 'Environs révélés · 3 cases'
}
export function direction(w, id) {
  const a = w.cells[w.pos],
    b = w.cells[id]
  if (!b || a === b) return 'Sur place'
  const dr = b.r - a.r,
    dq = b.q - a.q
  const angle = Math.atan2(dr * 1.5, Math.sqrt(3) * (dq + dr / 2))
  return (
    [
      'Est',
      'Sud-est',
      'Sud',
      'Sud-ouest',
      'Ouest',
      'Nord-ouest',
      'Nord',
      'Nord-est',
    ][(Math.round((angle * 4) / Math.PI) + 8) % 8] +
    ' · ' +
    distance(a, b) +
    ' case' +
    (distance(a, b) > 1 ? 's' : '')
  )
}
export function newWorld(seed = 1) {
  const rng = randomizer(seed)
  const w = {
    seed,
    cells: [],
    pos: 0,
    seen: [],
    enemies: [],
    steps: 0,
    day: 1,
    hp: 32,
    gold: 8,
    bag: [0, 5],
    equipped: { weapon: 0, armor: 5, charm: null },
    fight: null,
    victory: false,
    victories: 0,
    checkpoint: 'home',
    flags: {},
  }
  for (let r = -radius; r <= radius; r++)
    for (let q = -radius; q <= radius; q++) {
      if (Math.abs(q + r) > radius) continue
      const site = layout.find((row) => row[0] === q && row[1] === r)
      const terrain =
        q === 0
          ? [-3, 2, 6].includes(r)
            ? 'bridge'
            : 'water'
          : !site && rng() < 0.34
            ? 'forest'
            : 'plain'
      w.cells.push({
        q,
        r,
        id: w.cells.length,
        terrain,
        site: site
          ? { kind: site[2], name: site[3], key: site[4], done: false }
          : null,
      })
    }
  for (const c of w.cells)
    c.near = hex
      .map(([x, y]) => at(w, c.q + x, c.r + y))
      .filter((x) => x != null)
  w.pos = keyCell(w, 'home').id
  const routes = [
    [-4, 4, -3, 4, 'Éclaireur des roseaux', 'goblin', 1],
    [-6, 0, -6, 1, 'Porte-cendres', 'skeleton', 1],
    [-1, -1, -1, -2, 'Rôdeur du moulin', 'goblin', 1],
    [1, -3, 1, -4, 'Piquier de la rive', 'skeleton', 2],
    [3, 0, 3, -1, 'Le coupe-bourse', 'goblin', 2],
    [2, 4, 2, 3, 'Lancier des marais', 'skeleton', 2],
    [5, -3, 5, -2, 'Chasseur de têtes', 'goblin', 3],
    [6, -5, 6, -4, 'Chevalier de basalte', 'skeleton', 3],
  ]
  w.enemies = routes.map(([q, r, x, y, name, type, level], id) => {
    let pair = [at(w, q, r), at(w, x, y)]
    if (rng() < 0.5) pair.reverse()
    return { id, pos: pair[0], next: pair[0], route: pair, name, type, level }
  })
  for (const c of w.cells) {
    if (
      c.site ||
      !c.q ||
      distance(c, w.cells[w.pos]) < 2 ||
      Math.abs(c.q) === 1 ||
      w.enemies.some((u) => u.route.includes(c.id)) ||
      rng() > 0.19
    )
      continue
    c.terrain = 'mountain'
    const all = reachable(w, () => true)
    if (w.cells.some((v) => passable(w, v.id) && !all.has(v.id)))
      c.terrain = 'plain'
  }
  migrate(w)
  reveal(w)
  return w
}
function give(w, id) {
  const item = items[id]
  if (w.bag.includes(id)) {
    const coins = rewardPrice(id)
    w.gold += coins
    return item.name + ' déjà obtenu · +' + coins + ' or'
  }
  w.bag.push(id)
  const old = items[w.equipped[slot98(w, id, item.slot)]]
  if (!old || !old.price) {
    equip(w, id)
    return item.name + ' équipé · ' + item.desc
  }
  return item.name + ' dans le sac · ' + item.desc
}
export function equip(w, id) {
  if (w.fight || !w.bag.includes(id)) return ''
  const item = items[id]
  if (slot98(w, id, item.slot) === 'charm' && id !== 23 && supplies(w) > 5)
    return 'Utilisez les provisions en surplus avant de retirer le sac.'
  w.equipped[slot98(w, id, item.slot)] = id
  w.hp = Math.min(w.hp, stats(w).max)
  reveal(w)
  return item.name + ' équipé'
}
export function recycle(w, id) {
  if (
    !forgeOpen(w) ||
    !w.bag.includes(id) ||
    Object.values(w.equipped).includes(id) ||
    !yieldMetal(items[id])
  )
    return ''
  w.bag.splice(w.bag.indexOf(id), 1)
  if (w.k97?.improved) delete w.k97.improved[id]
  if (w.forged) w.forged = w.forged.filter((i) => i !== id)
  const n = yieldMetal(items[id])
  w.metal = (w.metal || 0) + n
  return items[id].name + ' recyclé · +' + n + ' métal'
}
export function craft(w, id) {
  if (!forgeOpen(w) || !(w.metal >= 2)) return ''
  if (id === 27 && !w.bag.includes(id)) {
    if (w.metal < 6) return ''
    w.metal -= 6
    w.bag.push(27)
    return 'Marteau solaire créé · dans le sac'
  }
  if (
    w.k97 ||
    !Object.values(w.equipped).includes(id) ||
    !w.bag.includes(id) ||
    items[id].slot === 'charm' ||
    w.forged?.includes(id)
  )
    return ''
  w.metal -= 2
  ;(w.forged ??= []).push(id)
  return items[id].name + ' · Forgé +1'
}
export function sell(w, id) {
  if (
    w.fight ||
    w.cells[w.pos].site?.kind !== 'village' ||
    !w.bag.includes(id) ||
    Object.values(w.equipped).includes(id) ||
    [4, 27, 28].includes(id) ||
    !rewardPrice(id)
  )
    return 'Vente impossible'
  if (w.k97?.improved) delete w.k97.improved[id]
  if (w.forged) w.forged = w.forged.filter((i) => i !== id)
  w.bag.splice(w.bag.indexOf(id), 1)
  w.gold += rewardPrice(id)
  return itemSale(id)
}
function itemSale(id) {
  return items[id].name + ' vendu · +' + rewardPrice(id) + ' or'
}
const seals = ['raven', 'mill', 'mine']
const sealCount = (w) => seals.filter((k) => has(w, k)).length
// Nom, type, palier, PV, royaume, butin, allié.
const guards = {
  raven: ['Sentinelle du Corbeau', 'skeleton', 1, 16, 0, 6],
  mill: ['Saboteur', 'goblin', 1, 20, 2, 12],
  mine: ['Maître des pics', 'goblin', 3, 21, 1, 2, 'skeleton'],
  king: ['Janus', 'boss', 4, 75, 5, 4],
  healer: ['Geôlier', 'goblin', 1, 17, 0, 14],
  stakes: ['Ossuaire', 'skeleton', 2, 22, 0, 16],
  ice: ['Le chevalier blanc', 'skeleton', 3, 28, 3, 9],
  fire: ['Gardien des braises', 'goblin', 3, 24, 1, 3, 'goblin'],
  bell: ['Le noyé', 'skeleton', 2, 25, 2, 19],
  tomb: ['Le dernier roi', 'skeleton', 3, 28, 4, 18, 'skeleton'],
}
function startFight(w, patrol = null) {
  const site = w.cells[w.pos].site
  const [name, type, level, enemyHp, realm, loot, ally] = patrol
    ? [
        patrol.name,
        patrol.type,
        patrol.level,
        11 + patrol.level * 5,
        patrol.type === 'goblin' ? 1 : 0,
      ]
    : challenger(w, site.key) || guards[site.key]
  w.fight = {
    name,
    type,
    level,
    enemyHp,
    realm,
    ally: ally || null,
    loot: loot ?? null,
    patrol: patrol?.id ?? null,
    site: patrol ? null : site?.key || null,
    effect: engagement(w, patrol),
  }
  return name + ' vous défie'
}
function clear(w, s) {
  s.done = true
  if (s.key === 'throne')
    return w.bell === 'break'
      ? 'La cloche se tait. Les mineurs remontent enfin vers la lumière.'
      : 'Le Prévôt tombe. Sous vos pieds, les mineurs continuent de compter les pièces.'
  if (s.key === 'king') {
    w.victory = true
    if (w.saga) return ''
    return 'Janus est tombé. Les Marches sont libres !'
  }
  return !w.saga && seals.includes(s.key)
    ? 'Sceau obtenu · ' + sealCount(w) + '/3'
    : ''
}
const line = (...parts) => parts.filter(Boolean).join(' · ')
export function resolveAshes(w, win, hp) {
  const battle = w.fight
  if (!battle) return ''
  w.fight = null
  tick(w, 1, false)
  const cap = stats(w).max
  if (!win) {
    delete w.continueTo
    delete w.trip76
    if (w.surface) ascend(w)
    const fee = Math.min(5, w.gold)
    w.gold -= fee
    w.pos = keyCell(w, w.checkpoint).id
    w.hp = cap
    reveal(w)
    return (
      'Secouru à ' +
      w.cells[w.pos].site.name +
      ' · −' +
      fee +
      ' or. Vos objets sont conservés.'
    )
  }
  const before = Math.max(
    1,
    hp == null ? w.hp : hp - (w.overtime && used(w) > limit(w) ? 1 : 0),
  )
  w.hp = Math.min(
    cap,
    before + (w.equipped.charm === 14 ? 5 : 0) + (active(w) === 'nox' ? 3 : 0),
  )
  const noxHeal = Math.max(0, w.hp - before - (w.equipped.charm === 14 ? 5 : 0))
  const progress = victory(w, noxHeal, battle.type === 'boss')
  w.victories++
  if (w.surface) w.vaultWins = (w.vaultWins || 0) + 1
  if (battle.patrol != null)
    w.enemies = w.enemies.filter((e) => e.id !== battle.patrol)
  const message =
    w.saga && battle.name === 'Horloger'
      ? 'Les chaînes cèdent.'
      : battle.site
        ? clear(w, keyCell(w, battle.site).site)
        : ''
  const amount =
    5 +
    3 * battle.level +
    (w.equipped.charm === 10 ? 3 : 0) +
    (battle.site === 'bell' ? 12 : 0)
  w.gold += amount
  return line(
    message,
    w.hp > before &&
      (active(w) === 'nox' ? 'Nox' : '') +
        (w.equipped.charm === 14
          ? active(w) === 'nox'
            ? ' et tresse'
            : 'Tresse'
          : '') +
        ' · +' +
        (w.hp - before) +
        ' PV',
    '+' + amount + ' or',
    battle.loot != null && give(w, battle.loot),
    battle.site === 'healer' && 'Soins renforcés dans les sanctuaires',
    progress,
  )
}
export function step(w, id) {
  if (w.fight || !passable(w, id) || !w.cells[w.pos].near.includes(id))
    return ''
  const cost = travelCost(w, id)
  if (cost > remaining(w)) return ''
  w.pos = id
  survey(w)
  const arrival = tick(w, cost)
  w.steps++
  if (w.surface) return ''
  reveal(w)
  if (arrival) return startFight(w, arrival)
  const site = w.cells[id].site
  if (site?.kind === 'village') {
    w.checkpoint = site.key
    w.flags[site.key] = true
  }
  if (site?.key === 'cart' || site?.key === 'sisters') {
    if (!site.done) {
      site.done = true
      return site.key === 'cart'
        ? 'Retrouvez la guérisseuse dans l’Antre des ronces.'
        : 'La cloche vous attend au Temple des noyés.'
    }
  }
  return ''
}
const shop = {
  home: [24, 25, 26, 22, 23, 6, 2, 12, 15],
  east: [24, 25, 26, 22, 23, 7, 3, 17, 16, 13, 11],
}
const price10 = (w, id) =>
  items[id].price - (id === 28 && w.saga?.choices.fire === 2 ? 10 : 0)
function options(w, s) {
  const actions = [...scenes(w, s.key), ...options10(w, s.key)]
  function add(id, label, disabled = false) {
    actions.push({ id, label, disabled })
  }
  const key = s.key
  const area = local(w)
  if (area)
    add(
      'tour11',
      (area.enemy ? 'Explorer les salles' : 'Parcourir les quartiers') +
        ' · ' +
        area.path.length +
        '/3',
    )
  if (s.kind === 'village') {
    const dest = coach(w)
    if (dest)
      add(
        'coach',
        'Diligence vers ' +
          dest.site.name +
          ' · 4 or · 2 h' +
          (w.overtime
            ? ' · nuit −' +
              Math.max(0, Math.min(2, used(w) + 2 - limit(w))) +
              ' PV'
            : ''),
        w.gold < 4 || remaining(w) < 2 || !!enemy(w, dest.id),
      )
    if (key === 'home') add('down', 'Descendre · La prison de verre')
    add('rest', 'Auberge · tous les PV et 12 h · 4 or', w.gold < 4)
    add(
      'food',
      'Provision · ' + price(w) + ' or · ' + supplies(w) + '/' + capacity(w),
      w.gold < price(w) || supplies(w) >= capacity(w),
    )
    for (const id of [
      ...shop[key],
      ...(w.k97 ? [29, ...(w.tale?.end && key === 'home' ? [28] : [])] : []),
    ])
      if (!w.bag.includes(id)) {
        const t = items[id]
        add(
          'buy' + id,
          t.name + ' · ' + price10(w, id) + ' or · ' + t.desc,
          w.gold < price10(w, id),
        )
      }
    return actions
  }
  if (s.done) return actions
  if (s.kind === 'chest') add('open', 'Ouvrir le coffre')
  if (key === 'mill') {
    add('pay', 'Payer le grain · 9 or', w.gold < 9)
    add('sacrifice', 'Retenir la roue · −6 PV', w.hp <= 6)
  }
  if (guards[key] || challenger(w, key)) {
    const [name, , , hp, , , ally] = challenger(w, key) || guards[key]
    const lock = lock10(w, key)
    const locked = w.saga ? !!lock : key === 'king' && sealCount(w) < 3
    add(
      'fight',
      locked
        ? lock || 'Sceaux requis · ' + sealCount(w) + '/3'
        : 'Affronter ' +
            name +
            ' · ' +
            hp +
            ' PV · 1 h' +
            (engagement(w) ? ' · ' + engagement(w).text : '') +
            (ally ? ' et son allié' : '') +
            (silenced(w, name)
              ? ' · Pouvoir scellé'
              : w.saga && tells10[name]
                ? ' · ' + tells10[name]
                : ''),
      locked,
    )
  }
  if (s.kind === 'shrine') {
    add(
      'heal',
      'Récupérer ' + (has(w, 'healer') ? 20 : 12) + ' PV',
      w.hp === stats(w).max,
    )
    add('scout', 'Dévoiler les environs · 5 cases')
  }
  if (key === 'exile') {
    add('donate', 'Partager 8 or contre une lame', w.gold < 8)
    add('escort', 'Escorter les familles · −4 PV, +12 or', w.hp <= 4)
  }
  if (key === 'nave' || key === 'ore') {
    add('coins', 'Prendre 9 or')
    add('dig', 'Creuser plus loin · −5 PV, +20 or', w.hp <= 5)
  }
  if (!w.saga && key === 'arches') {
    add('solve', 'Achever la mosaïque · 3 coffres ouverts', chests(w) < 3)
  }
  if (key === 'spire' || key === 'south') {
    add('scout', 'Grimper au sommet · vue sur 5 cases')
    add('coins', 'Fouiller le poste · +9 or')
  }
  return actions
}
const ground = {
  plain: 'Prairie',
  mountain: 'Sommet infranchissable',
  water: 'Rivière',
  bridge: 'Pont de pierre',
  forest: 'Bois',
}
export function describe(w, id = w.pos) {
  const c = w.cells[id]
  if (!c || !w.seen.includes(id))
    return {
      title: 'Brume',
      text: 'Approchez pour découvrir ces terres.',
      actions: [],
    }
  if (w.surface) return room(w, id, stats(w).max)
  const u = enemy(w, id),
    s = c.site
  const lore = s && layout.find((row) => row[4] === s.key)?.[5]
  const title = u?.name || s?.name || terrainNames[land(c)] || ground[c.terrain]
  let text = u
    ? (u.role || 'Patrouille') +
      ' · ' +
      (11 + u.level * 5) +
      ' PV. Le combat commence au contact.'
    : s?.kind === 'village'
      ? lore +
        (price(w) === 1
          ? ' · Caravane de passage, provisions à moitié prix'
          : ' · Auberge et ravitaillement')
      : s?.done
        ? 'Lieu exploré.'
        : lore ||
          {
            water: 'Cherchez un pont.',
            mountain: 'Contournez le relief.',
            bridge: 'Les trois ponts permettent de traverser.',
          }[c.terrain] ||
          'Aucune menace en vue.'
  if (s?.key === 'home' && w.depths?.cells[6].site.done)
    text =
      w.bell === 'break'
        ? '« Les mineurs sont revenus avec le jour. Il en manquait un. Le Prévôt. » — Maëlle'
        : '« Tu as de l’or dans ta bourse. Mais la mine résonne toujours. » — Maëlle'
  if (s?.key === 'cart')
    text = has(w, 'healer')
      ? 'La guérisseuse est rentrée auprès de son fils.'
      : lore
  if (s?.key === 'sisters')
    text = has(w, 'bell') ? 'Les cloches résonnent à nouveau.' : lore
  return {
    title,
    text,
    actions: id === w.pos && s && !w.fight ? options(w, s) : [],
  }
}
export function act(w, id) {
  if (w.road12?.pending)
    return /^road12-[012]$/.test(id)
      ? chooseRoad(w, +id.at(-1), stats(w).max, reveal)
      : ''
  if (id === 'coach') return travelCoach(w, stats(w).max, reveal, survey)
  if (w.saga && typeof id === 'string') {
    if (id === 'scene10' || id === 'tour11') return ''
    if (id.startsWith('choose10-'))
      return choose10(w, w.cells[w.pos].site?.key, +id.slice(9), give)
    if (id.startsWith('link10-')) {
      const msg = travel10(w, id)
      if (msg) {
        survey(w)
        reveal(w)
      }
      return msg
    }
  }
  if (typeof id === 'string' && id.startsWith('story-')) {
    const result = chooseStory(w, id, give, reveal)
    if (result && id === 'story-start') storyStart(w)
    return result
  }
  if (!describe(w).actions.some((a) => a.id === id && !a.disabled)) return ''
  const s = w.cells[w.pos].site
  if (id === 'down') {
    delete w.continueTo
    delete w.trip76
    return descend(w)
  }
  if (w.surface) return vaultAct(w, id, give, stats(w).max)
  if (id === 'fight') return startFight(w)
  if (id === 'rest') return sleep(w, stats(w).max, true)
  if (id === 'food') {
    w.gold -= price(w)
    w.food = supplies(w) + 1
    return '+1 provision · ' + w.food + '/' + capacity(w)
  }
  if (id.startsWith('buy')) {
    const n = Number(id.slice(3))
    w.gold -= price10(w, n)
    return give(w, n)
  }
  const message = clear(w, s)
  switch (id) {
    case 'open': {
      const item = layout.find((a) => a[4] === s.key)[6]
      const bonus = 3 + (((w.seed + w.pos) >>> 0) % 5)
      w.gold += bonus
      const food = supplies(w) < capacity(w)
      if (food) w.food = supplies(w) + 1
      return line(give(w, item), '+' + bonus + ' or', food && '+1 provision')
    }
    case 'heal': {
      const before = w.hp
      w.hp = Math.min(stats(w).max, w.hp + (has(w, 'healer') ? 20 : 12))
      return '+' + (w.hp - before) + ' PV'
    }
    case 'scout':
      reveal(w, 5)
      return 'Les brumes se dissipent.'
    case 'donate':
      w.gold -= 8
      return give(w, 16)
    case 'solve':
      return give(w, 18)
    case 'pay':
      w.gold -= 9
      return line(message, '−9 or')
    case 'sacrifice':
      w.hp -= 6
      return line(message, '−6 PV')
    case 'dig':
      w.hp -= 5
      w.gold += 20
      return '−5 PV · +20 or'
    case 'escort':
      w.hp -= 4
      w.gold += 12
      return '−4 PV · +12 or'
    case 'coins':
      w.gold += 9
      return '+9 or'
  }
}
const chests = (w) =>
  w.cells.filter((c) => c.site?.kind === 'chest' && c.site.done).length
export function quests(w) {
  if (w.surface) return vaultQuests(w)
  const tasks = []
  const add = (title, text, goal, done = false) =>
    tasks.push({
      title,
      text: done ? 'Terminée' : text,
      goal: done ? null : keyCell(w, goal).id,
      done,
    })
  add(
    'L’épée du guet',
    'Ouvrez la malle du guet.',
    'cache',
    has(w, 'cache') || w.victories > (w.vaultWins || 0),
  )
  add(
    w.saga ? 'Le registre du guet' : 'Le premier sceau',
    'Libérez la Tour du Corbeau.',
    'raven',
    has(w, 'raven'),
  )
  add(
    'Le grain ou le sang',
    'Délivrez la roue du moulin.',
    'mill',
    has(w, 'mill'),
  )
  add(
    'La traversée',
    'Rejoignez Rochebrune par le pont nord.',
    'east',
    w.checkpoint === 'east' || has(w, 'mine') || w.flags.east,
  )
  add(
    'Le fer et les cendres',
    'Reprenez la Mine du couchant.',
    'mine',
    has(w, 'mine'),
  )
  add(
    'La chute de Janus',
    'Ouvrez le Cadran noir · ' + sealCount(w) + '/3 sceaux.',
    'king',
    w.victory,
  )
  add(
    'La guérisseuse',
    'Délivrez la captive de l’Antre des ronces.',
    'healer',
    has(w, 'healer'),
  )
  add(
    'Le chant des noyés',
    'Retrouvez la cloche du temple.',
    'bell',
    has(w, 'bell'),
  )
  add(
    'Le chevalier blanc',
    'Arrachez son armure au gardien de la grotte.',
    'ice',
    has(w, 'ice'),
  )
  add(
    'Le dernier roi',
    'Brisez le pacte du Caveau des rois.',
    'tomb',
    has(w, 'tomb'),
  )
  const chest = w.cells.find((c) => c.site?.kind === 'chest' && !c.site.done)
  add(
    'La mosaïque',
    'Ouvrez trois coffres puis visitez les Quatre arches · ' +
      Math.min(3, chests(w)) +
      '/3.',
    chests(w) >= 3 ? 'arches' : chest.site.key,
    has(w, 'arches'),
  )
  add(
    'La prison de verre',
    'Descendez sous Brumelande.',
    'home',
    !!w.depths?.cells[6].site.done,
  )
  const next = thread(w)
  if (next) add('Le dernier sonneur', next[1], next[0])
  else if (w.tale?.end) add('Le dernier sonneur', '', 'home', true)
  if (w.secret)
    add('La fausse quille', 'Fouillez la barque du passeur.', 'boat', !!w.hoard)
  if (w.saga) {
    const story = tasks10(w)
    const secondary = tasks.filter((q) =>
      [
        'Le dernier sonneur',
        'La prison de verre',
        'La fausse quille',
        'La guérisseuse',
      ].includes(q.title),
    )
    return [
      ...story,
      ...(!w.saga.wins.raven ? tasks.slice(0, 2) : []),
      ...secondary,
    ]
  }
  return tasks
}
export function objective(w) {
  const list = quests(w)
  const q =
    (w.saga && !w.surface && tasks10(w)[0]) ||
    list.find((q) => q.title === 'Le dernier sonneur' && !q.done) ||
    list.find((q) => !q.done)
  return q
    ? { ...q, text: line(q.text.replace(/\.$/, ''), direction(w, q.goal)) }
    : {
        title: 'Les Marches sont libres',
        text: 'Explorez les derniers recoins.',
        goal: null,
        done: true,
      }
}
