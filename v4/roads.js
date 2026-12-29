import { familyOf } from './magic.js'
import { cards } from './engine.js'
import { passives } from './passives.js'

// Une graine enregistrée. Des tirages indépendants pour la carte et chaque butin.
export function draw(seed, offset, max) {
  let x = (seed + Math.imul(offset, 0x9e3779b9)) >>> 0
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d)
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b)
  return ((x ^ (x >>> 16)) >>> 0) % max
}
export function nextSeed(seed, previous) {
  for (let attempt = 0; attempt < 128; attempt++) {
    const m = chart(seed)
    if (
      !previous ||
      (m[0][0] !== previous[0][0] &&
        m[4][0] !== previous[4][0] &&
        m[4][0] !== previous.at(-1)[0] &&
        m[2][0] !== previous[2][0] &&
        chart(seed, false, 1)[4][0] !== previous.at(-1)[0] &&
        chart(seed, true)[9][0] !== previous.at(-1)[0] &&
        chart(seed, true, 1)[9][0] !== previous.at(-1)[0])
    )
      return seed
    seed = (seed + 1) >>> 0
  }
  return seed
}
export function chart(seed, long = false, ascent = 0) {
  let i = 0
  const pick = (...pool) => pool[draw(seed, ++i, pool.length)]
  const rows = [
    [pick('gate', 'bridge', 'hounds')],
    [pick('frost', 'moon'), pick('coals', 'flood')],
    [pick('tide', 'twins', 'kiln')],
    [pick('stars', 'harbour'), pick('elite', 'blades')],
    [pick('janus', 'nox', 'vulcan')],
  ]
  if (ascent >= 2) rows[1] = ['coals', 'flood']
  const chiefs = ['morne', 'vulcan', 'nereus', 'ymir', 'nox', 'janus']
  if (ascent >= 1) rows[4] = [pick(...chiefs)]
  if (!long) {
    if (ascent === 10) rows[4] = ['janus']
    return rows
  }
  if (ascent === 10 && rows[4][0] === 'janus')
    rows[4] = [pick(...chiefs.slice(0, 5))]
  const final =
    ascent === 10 ? 'janus' : pick(...chiefs.filter((x) => x !== rows[4][0]))
  // Les lieux imposés, puis les profondeurs, garantissent six royaumes distincts.
  const visited = new Set([
    { gate: 0, bridge: 2, hounds: 4 }[rows[0][0]],
    { tide: 2, twins: 4, kiln: 1 }[rows[2][0]],
    chiefs.indexOf(rows[4][0]),
    chiefs.indexOf(final),
  ])
  const order = [0, 1, 2, 3, 4, 5].sort(
    (a, b) => draw(seed, a + 100, 1e6) - draw(seed, b + 100, 1e6),
  )
  const depth = order
    .filter((z) => !visited.has(z))
    .concat(order.filter((z) => visited.has(z)))
    .slice(0, 4)
  depth.forEach((z, j) => {
    const key = 'abyss' + z
    rows.push(j % 2 ? [key, key + 'e'] : [key])
  })
  rows.push([final])
  return rows
}
function site(name, zone, foes, life, limit, goal, rule, flags = {}) {
  return { name, zone, foes, life, limit, goal, rule, ...flags }
}
export const depths = {
  morne: site(
    'Morne',
    0,
    3,
    [54, 54],
    10,
    'Exorcisez Morne',
    'Les deux spectres vous traquent. La dalle de votre siège au moment du présage se fissure. À mi-vie, deux sièges opposés explosent pour 7 PV par tour.',
  ),
  nereus: site(
    'Nérée',
    2,
    3,
    [59, 59],
    11,
    'Arrêtez Nérée',
    'Les deux courants avancent ensemble. La marée tourne la roue de deux crans. À mi-vie, Nérée change de sens et échange deux dalles opposées à chaque tour.',
  ),
  ymir: site(
    'Ymir',
    3,
    3,
    [56, 56],
    11,
    'Fendez Ymir',
    'Deux piliers immobiles. Le gel frappe la dalle de votre siège au moment du présage. À mi-vie, les piliers avancent et une attaque gèle à chaque tour.',
  ),
}
const domains = [
  [
    'Crypte',
    'Les ossuaires',
    'Deux sièges à deux crans de distance explosent pour 7 PV.',
  ],
  [
    'Forge',
    'Les scories',
    'La chaleur grave une attaque pour les deux camps (+3).',
  ],
  [
    'Temple englouti',
    'Les abysses',
    'Le courant permute une carte sous votre siège et sa voisine opposée.',
  ],
  [
    'Sanctuaire gelé',
    'Le glacier',
    'Votre dalle au moment du présage gèle un tour.',
  ],
  ['Observatoire', 'Les gémeaux', 'Deux cartes voisines échangent leur place.'],
  ['Horlogerie interdite', 'La spirale', 'La roue bondit de trois crans.'],
]
export const regions = domains.map(([name]) => name)
domains.forEach(([, name, effect], zone) => {
  depths['abyss' + zone] = site(
    name,
    zone,
    1,
    [23, 22],
    8,
    'Vainquez les éclaireurs',
    effect,
  )
  depths['abyss' + zone + 'e'] = site(
    name + ' · Fort',
    zone,
    2,
    [26, 25],
    9,
    'Abattez la garde',
    effect + ' Le fort absorbe 3 dégâts.',
    { elite: true },
  )
})
export const others = {
  bridge: site(
    'Le pont brisé',
    2,
    2,
    [15, 13],
    6,
    'Abattez le Gardien',
    'L’Archer peut survivre. Le fort absorbe 3 dégâts. Le courant entraîne la roue de deux crans vers la droite.',
    { hunt: 1 },
  ),
  hounds: site(
    'La traque',
    4,
    1,
    [16, 16],
    6,
    'Rattrapez le Vagabond',
    'Les deux chasseurs changent de place après chaque tour. Une attaque est gravée tous les deux tours.',
    { hunt: 2 },
  ),
  moon: site(
    'Le cadran',
    5,
    1,
    [16, 14],
    7,
    'Vainquez les deux guetteurs',
    'Les guetteurs tournent en file indienne vers la droite. La roue recule de deux crans tous les deux tours.',
  ),
  flood: site(
    'La crue',
    2,
    2,
    [18, 22],
    8,
    'Éliminez la garnison',
    'Le fort absorbe 3 dégâts. Une marée échange les cartes de votre siège initial et de celui du Gardien tous les deux tours.',
    { elite: true },
  ),
  twins: site(
    'Les miroirs',
    4,
    1,
    [19, 20],
    8,
    'Vainquez les reflets',
    'Les reflets échangent leurs sièges à chaque tour. Deux cartes opposées sont échangées tous les deux tours.',
  ),
  kiln: site(
    'La coulée',
    1,
    1,
    [21, 20],
    7,
    'Éliminez l’Assassin',
    'L’Assassin se rue sur la première attaque voisine disponible. Deux sièges opposés explosent pour 7 PV tous les deux tours.',
    { hunt: 1 },
  ),
  harbour: site(
    'Le brise-glace',
    3,
    2,
    [22, 21],
    5,
    'Survivez et éliminez un ennemi',
    'Tenez cinq tours ou éliminez les deux ennemis. Le fort absorbe 3 dégâts. Le gel vise la carte du Gardien tous les deux tours.',
    { hold: true },
  ),
  blades: site(
    'Les duellistes',
    5,
    1,
    [23, 24],
    9,
    'Vainquez les duellistes',
    'Chaque duelliste chasse une attaque voisine libre. Une rotation de trois crans bouleverse le duel tous les deux tours.',
    { elite: true },
  ),
  nox: site(
    'Nox',
    4,
    3,
    [55, 55],
    11,
    'Bannissez Nox',
    'Deux masques opposés, une vie. Nox échange des cartes opposées. À mi-vie, elle change ses masques de place et gèle une attaque à chaque tour.',
  ),
  vulcan: site(
    'Vulcain',
    1,
    3,
    [60, 60],
    9,
    'Brisez Vulcain',
    'Deux marteaux, une vie. La forge se referme au bout de 9 tours. Deux sièges opposés explosent pour 7 PV. À mi-vie, Vulcain poursuit les attaques voisines et la roue bondit de trois crans à chaque tour.',
  ),
}
const omens = [
  ['La vasque rouge', 'Buvez au prix de 5 PV et recevez les deux reliques.'],
  ['La porte d’ivoire', 'Brûlez 2 braises pour emporter les deux reliques.'],
  [
    'Le cœur du géant',
    'Renoncez aux reliques pour gagner 6 PV maximum et récupérer 6 PV.',
  ],
  [
    'La dette du passeur',
    'Cédez votre première relique pour les deux nouvelles et 4 braises.',
  ],
]
export function availableTalismans(t) {
  const n = t.trail.length
  const beforeFinal = n < (t.map?.length || 5) - 1
  const deck = t.ids.map((id) => cards[id])
  const guard = deck.some((c) => c.kind === 'guard')
  const ok = {
    vow56: deck.some((c) => c.kind === 'skip'),
    anvil: beforeFinal && t.ids.some((id) => familyOf(id) === 'Marteau'),
    forbidden: !!t.build?.deck?.length,
    roots: guard,
    riposte: guard,
    mantle: guard || deck.some((c) => c.guard || c.selfGuard),
    salve: deck.some((c) => c.kind === 'heal'),
    prism: beforeFinal && deck.some((c) => c.splash),
    music: deck.some((c) => c.steps),
    furnace: t.marks.length > 0,
    hunter: beforeFinal,
  }
  // Conserver l’ordre du tirage d’un voyage commencé avant la Traversée enrichie.
  const pool = Object.keys(passives).filter(
    (id) =>
      (t.odyssey || !['mirror56', 'clock56', 'vow56'].includes(id)) &&
      (t.alchemy || !['crown', 'anvil', 'forbidden', 'ghostRing'].includes(id)),
  )
  const bag = pool.filter((id) => !t.passives.includes(id) && ok[id] !== false)
  // Sur dix étapes les pactes doubles peuvent épuiser la réserve éligible.
  if (bag.length < 2)
    bag.push(
      ...pool.filter((id) => !t.passives.includes(id) && !bag.includes(id)),
    )
  return bag
}
export function loot(t) {
  const n = t.trail.length
  const bag = availableTalismans(t)
  const key = 100 * n + t.site.length * 7
  const options = [1, 2].map(
    (j) => bag.splice(draw(t.seed, key + j, bag.length), 1)[0],
  )
  const event = draw(t.seed, key + 3, t.passives.length ? 4 : 3)
  const enabled = [t.hp > 5, t.embers >= 2, true, t.passives.length > 0][event]
  return {
    options,
    event,
    enabled,
    title: omens[event][0],
    desc: omens[event][1],
  }
}
// Une rencontre rare au plus par voyage. Le serment remplace le don du combat.
export function tale(t) {
  const n = t.trail.length
  if (
    !t.odyssey ||
    !t.prize ||
    t.pledge ||
    n + 2 >= t.map.length ||
    draw(t.seed, 4200 + n, 6) !== 0
  )
    return null
  const first = draw(t.seed, 4300 + n, 2) === 0
  return {
    title: first ? 'Le passeur aveugle' : 'La dernière étincelle',
    text: first
      ? 'Un vieil homme serre une cloche fendue contre son cœur. « Guide-moi deux étapes de plus. Je possède encore la rançon de ma barque. »'
      : 'Une enfant veille sur un œuf de cuivre. « Deux batailles suffiront à le réchauffer. Prenez-le sous votre manteau. »',
    due: n + 2,
    price: first ? 3 : 0,
    bonus: first ? 4 : 0,
  }
}
export function claim(t, id) {
  if (!t?.prize || t.phase !== 'camp') return null
  const { options, event, enabled } = loot(t)
  const q = { ...t, prize: false, passives: [...t.passives] }
  if (id === 'tale') {
    const story = tale(t)
    if (!story || t.hp <= story.price) return null
    q.pledge = { title: story.title, due: story.due }
    q.max += story.bonus
    q.hp -= story.price
  } else if (options.includes(id)) q.passives.push(id)
  else if (id === 'omen' && enabled) {
    if (event !== 2) q.passives.push(...options)
    if (event === 0) q.hp -= 5
    if (event === 1) q.embers -= 2
    if (event === 2) {
      q.hp += 6
      q.max += 6
    }
    if (event === 3) {
      q.passives.shift()
      q.embers += 4
    }
  } else return null
  return q
}
