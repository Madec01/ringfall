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
        m[2][0] !== previous[2][0])
    )
      return seed
    seed = (seed + 1) >>> 0
  }
  return seed
}
export function chart(seed) {
  let i = 0
  const pick = (...pool) => pool[draw(seed, ++i, pool.length)]
  return [
    [pick('gate', 'bridge', 'hounds')],
    [pick('frost', 'moon'), pick('coals', 'flood')],
    [pick('tide', 'twins', 'kiln')],
    [pick('stars', 'harbour'), pick('elite', 'blades')],
    [pick('janus', 'nox', 'vulcan')],
  ]
}
function site(name, zone, foes, life, limit, goal, rule, flags = {}) {
  return { name, zone, foes, life, limit, goal, rule, ...flags }
}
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
export function loot(t) {
  const n = t.trail.length
  const deck = t.ids.map((id) => cards[id])
  const guard = deck.some((c) => c.kind === 'guard')
  const ok = {
    roots: guard,
    riposte: guard,
    mantle: guard || deck.some((c) => c.guard || c.selfGuard),
    salve: deck.some((c) => c.kind === 'heal'),
    prism: n < 4 && deck.some((c) => c.splash),
    music: deck.some((c) => c.steps),
    furnace: t.marks.length > 0,
    hunter: n < 4,
  }
  const bag = Object.keys(passives).filter(
    (id) => !t.passives.includes(id) && ok[id] !== false,
  )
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
export function claim(t, id) {
  if (!t?.prize || t.phase !== 'camp') return null
  const { options, event, enabled } = loot(t)
  const q = { ...t, prize: false, passives: [...t.passives] }
  if (options.includes(id)) q.passives.push(id)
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
