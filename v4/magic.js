import { weave } from './weave95.js'
import { cards, effective } from './engine.js'

export const heroes = [
  {
    name: 'Chevalier',
    desc: 'Vos protections donnent 2 de garde en plus. Les bonus directs de dégâts des sorts perdent 1 point.',
  },
  {
    name: 'Assassin',
    desc: 'Après un déplacement, +2 dégâts à la cible principale. Vous commencez avec 4 PV en moins.',
  },
  {
    name: 'Alchimiste',
    desc: 'Feu, Eau, Glace, Foudre, Ombre et Lumière gagnent 2 dégâts. Les autres attaques perdent 1 dégât.',
  },
  {
    name: 'Mécanicien',
    desc: 'Jouer une dalle qui tourne la roue donne 3 de garde. Vos cartes de soin rendent 1 PV de moins.',
  },
  {
    name: 'Maudit',
    desc: 'À mi-vie ou moins, payez 1 PV pour +4 dégâts si vous avez au moins 2 PV.',
  },
]
function affinities(weak, strong) {
  return { weak, strong }
}
export const bestiary = {
  Nécromancien: affinities('Lumière', 'Ombre'),
  Mimique: affinities('Glace', 'Feu'),
  Parasite: affinities('Feu', 'Eau'),
  Colosse: affinities('Marteau', 'Lame'),
  Squelette: affinities('Marteau', 'Arc'),
  Gobelin: affinities('Glace', 'Distance'),
  Gardien: affinities('Marteau', 'Lame'),
  Assassin: affinities('Arc', 'Lame'),
  Archer: affinities('Contact', 'Distance'),
  Vagabond: affinities('Glace', 'Marteau'),
  Spectre: affinities('Lumière', 'Lame'),
  Vampire: affinities('Feu', 'Ombre'),
  Golem: affinities('Percée', 'Arc'),
  Mage: affinities('Contact', 'Foudre'),
  Horloger: affinities('Marteau', 'Arc'),
  Automate: affinities('Foudre', 'Feu'),
  Janus: affinities('Arc', 'Marteau'),
  Nox: affinities('Lumière', 'Ombre'),
  Vulcain: affinities('Eau', 'Feu'),
  Morne: affinities('Lumière', 'Arc'),
  Nérée: affinities('Foudre', 'Eau'),
  Bront: affinities('Marteau', 'Lame'),
  Vesper: affinities('Lumière', 'Ombre'),
  Orion: affinities('Ombre', 'Lumière'),
  Ymir: affinities('Feu', 'Glace'),
}
export function affinity(u) {
  const name = typeof u === 'string' ? u : u?.name
  return bestiary[name?.replace(/ I+$/, '')] || affinities('', '')
}
const elements = ['Feu', 'Eau', 'Glace', 'Foudre', 'Ombre', 'Lumière']
export function familyOf(card) {
  const c = typeof card === 'number' ? cards[card] : card
  if (!c) return ''
  if (c.kind !== 'attack')
    return { guard: 'Garde', heal: 'Soin', move: 'Rouage', skip: 'Repos' }[
      c.kind
    ]
  if (c.tag) return c.tag
  if (c.id === 43) return 'Glace'
  if (c.pierce) return 'Percée'
  if (c.shatter || [1, 22, 25, 32, 46].includes(c.id)) return 'Marteau'
  if ([11, 23].includes(c.id)) return 'Arc'
  return (
    {
      0: 'Feu',
      5: 'Foudre',
      9: 'Ombre',
      15: 'Lumière',
      50: 'Eau',
      54: 'Glace',
      58: 'Ombre',
    }[c.id] || 'Lame'
  )
}
const families = [
  'Enchantement',
  'Protection',
  'Élément',
  'Mécanisme',
  'Soin',
  'Altération',
]
const rows = [
  [
    11,
    2,
    'Braise',
    'Feu +3',
    'Attaque · convertit en Feu et ajoute 3 dégâts.',
    { attack: 3, tag: 'Feu' },
  ],
  [
    44,
    0,
    'Fissure',
    'Brise la garde',
    'Attaque · devient Marteau, brise la garde et ajoute 2 dégâts.',
    { attack: 2, tag: 'Marteau', shatter: 99 },
  ],
  [
    30,
    1,
    'Riposte',
    'Renvoi 5',
    'Protection · renvoie jusqu’à 5 dégâts de plus au premier blocage.',
    { need: 'guard', thorns: 5 },
  ],
  [51, 4, 'Rosée', '+3 PV', 'Récupérez 3 PV avant votre action.', { heal: 3 }],
  [
    8,
    5,
    'Givre',
    'Attaque −4',
    'L’attaque de la cible perd 4 dégâts ce tour. En alchimie, la cible gèle.',
    { need: 'danger', weaken: 4, primer: 'ice' },
  ],
  [
    66,
    1,
    'Égide',
    '+3 garde',
    'Ajoutez 3 de garde à votre action.',
    { guard: 3 },
  ],
  [
    27,
    2,
    'Marée',
    'Eau +2',
    'Attaque · Eau +2. Mouille la cible pour préparer une décharge.',
    { attack: 2, tag: 'Eau', wet: true },
  ],
  [
    82,
    2,
    'Foudre',
    'Éclair +2',
    'Attaque · Foudre +2. Si la cible est mouillée, +3 supplémentaires et 3 de zone. La cible sèche.',
    { attack: 2, tag: 'Foudre' },
  ],
  [
    46,
    3,
    'Remontoir',
    'Rallume',
    'Jouez votre dalle éteinte. Elle se décharge normalement.',
    { need: 'spent', wake: true },
  ],
  [
    106,
    3,
    'Emprise',
    'Roue ↻ 1',
    'Ajoute un cran horaire en fin de tour. En alchimie, huile la cible.',
    { steps: 1, primer: 'oil' },
  ],
  [
    83,
    0,
    'Pointe',
    'Perce la garde',
    'Attaque · Percée +1, ignore la garde. En alchimie, empoisonne la cible.',
    { attack: 1, tag: 'Percée', pierce: true, primer: 'poison' },
  ],
  [
    32,
    4,
    'Sève',
    'Vol de vie 3',
    'Attaque · augmente le vol de vie de 3 PV, limité aux dégâts infligés.',
    { attack: 0, drain: 3 },
  ],
  [
    13,
    0,
    'Carquois',
    'Arc +2',
    'Attaque · devient Arc, +2 à la cible et +1 de zone.',
    { attack: 2, tag: 'Arc', splash: 1 },
  ],
  [
    58,
    0,
    'Souveraine',
    'Lame +4',
    'Attaque · devient Lame et ajoute 4 dégâts.',
    { attack: 4, tag: 'Lame' },
  ],
  [
    75,
    0,
    'Longue-vue',
    'Arc +5 loin',
    'Attaque · Arc +5 à trois sièges ou plus, sinon +1.',
    { attack: 1, tag: 'Arc', far: 4 },
  ],
  [
    97,
    0,
    'Courroux',
    '+6 si blessé',
    'Attaque · +6 dégâts à mi-vie ou moins, sinon +1.',
    { attack: 1, wounded: 5 },
  ],
  [
    98,
    0,
    'Cavalcade',
    '+4 après pas',
    'Attaque · +4 dégâts après déplacement, sinon +1.',
    { attack: 1, walk: 3 },
  ],
  [
    81,
    0,
    'Corbeau',
    'Zone +4',
    'Attaque · ajoute 4 dégâts aux autres adversaires.',
    { attack: 0, splash: 4, need: 'group' },
  ],
  [
    103,
    0,
    'Canon',
    'Zone +3',
    'Attaque · Marteau +2 à la cible et +3 de zone.',
    { attack: 2, tag: 'Marteau', splash: 3 },
  ],
  [
    102,
    0,
    'Écho',
    '+50 %',
    'Attaque · ajoute la moitié de la valeur de la dalle, arrondie au supérieur, en un seul impact.',
    { attack: 0, echo: true },
  ],
  [
    104,
    0,
    'Croisade',
    '+2 et garde 2',
    'Attaque · +2 dégâts et 2 de garde.',
    { attack: 2, guard: 2 },
  ],
  [
    62,
    0,
    'Guetteur',
    '+4 si immobile',
    'Attaque · +4 dégâts sans changer de siège, sinon +1.',
    { attack: 1, still: 3 },
  ],
  [
    85,
    1,
    'Mue',
    'Garde +5',
    'Protection · ajoute 5 de garde.',
    { need: 'guard', guard: 5 },
  ],
  [
    72,
    1,
    'Miroir',
    'Garde et renvoi',
    'Ajoute 3 de garde et renvoie jusqu’à 3 dégâts de plus au premier blocage.',
    { guard: 3, thorns: 3 },
  ],
  [
    118,
    1,
    'Garde noire',
    'Garde +8',
    'Sacrifiez 2 PV pour 8 de garde.',
    { cost: 2, guard: 8 },
  ],
  [
    112,
    1,
    'Vigile',
    'Garde +6',
    'Si la cible attaque, gagnez 6 de garde.',
    { need: 'danger', guard: 6 },
  ],
  [
    86,
    1,
    'Carré',
    'Garde +7',
    'Contre deux ennemis distincts, gagnez 7 de garde.',
    { need: 'group', guard: 7 },
  ],
  [
    10,
    1,
    'Dérobade',
    'Pas · garde 6',
    'Après un déplacement, gagnez 6 de garde.',
    { need: 'walk', guard: 6 },
  ],
  [
    65,
    1,
    'Cire',
    'Garde et ancre',
    'Gagnez 3 de garde et annulez les rotations de fin de tour.',
    { guard: 3, anchor: true },
  ],
  [
    29,
    1,
    'Demi-tour',
    'Garde 4 · ↺ 1',
    'Gagnez 4 de garde et ajoutez un cran antihoraire en fin de tour.',
    { guard: 4, steps: -1 },
  ],
  [
    19,
    2,
    'Lanterne',
    'Lumière +3',
    'Attaque · Lumière +3 et 1 de garde.',
    { attack: 3, tag: 'Lumière', guard: 1 },
  ],
  [
    45,
    2,
    'Feu follet',
    'Feu · brûlure',
    'Attaque · Feu +2 puis brûlure immédiate de 2 PV à travers la garde.',
    { attack: 2, tag: 'Feu', burn: 2 },
  ],
  [
    57,
    2,
    'Noyade',
    'Eau et gel',
    'Attaque · Eau +1. Mouille la cible et réduit son attaque de 3.',
    { attack: 1, tag: 'Eau', wet: true, weaken: 3 },
  ],
  [
    59,
    2,
    'Blizzard',
    'Glace +2',
    'Attaque · Glace +2. L’attaque de la cible perd 4 dégâts.',
    { attack: 2, tag: 'Glace', weaken: 4 },
  ],
  [
    114,
    2,
    'Orage',
    'Foudre +4',
    'Attaque · Foudre +4. Sur une cible mouillée, +3 supplémentaires et 3 de zone, puis elle sèche.',
    { attack: 4, tag: 'Foudre' },
  ],
  [
    67,
    2,
    'Luciole',
    'Lumière · soin',
    'Attaque · Lumière +1. Récupérez 3 PV.',
    { attack: 1, tag: 'Lumière', heal: 3 },
  ],
  [
    110,
    2,
    'Abîme',
    'Ombre +3',
    'Attaque · Ombre +3, vol de vie augmenté de 3.',
    { attack: 3, tag: 'Ombre', drain: 3 },
  ],
  [
    100,
    2,
    'Limon',
    'Eau · garde 3',
    'Attaque · Eau +1 et 3 de garde. Mouille la cible.',
    { attack: 1, tag: 'Eau', wet: true, guard: 3 },
  ],
  [
    79,
    2,
    'Aval',
    'Glace · ↺ 2',
    'Attaque · Glace +3 et deux crans antihoraires en fin de tour.',
    { attack: 3, tag: 'Glace', steps: -2 },
  ],
  [
    1,
    3,
    'Inversion',
    'Roue ↺ 1',
    'Ajoute un cran antihoraire en fin de tour.',
    { steps: -1 },
  ],
  [
    50,
    3,
    'Sablier',
    'Report',
    'Reporte l’événement prévu d’un tour.',
    { delay: true },
  ],
  [
    6,
    3,
    'Face cachée',
    'Rejouer',
    'Votre dalle active reste disponible au prochain tour, sauf gel.',
    { echoSlot: true },
  ],
  [
    87,
    3,
    'Cloche',
    'Roue ↻ 2',
    'Ajoute deux crans horaires en fin de tour.',
    { steps: 2 },
  ],
  [
    95,
    3,
    'Nœud',
    'Ancrage',
    'Annule toutes les rotations de fin de tour.',
    { anchor: true },
  ],
  [
    47,
    3,
    'Insomnie',
    'Réveil · +2',
    'Jouez votre dalle éteinte et gagnez 2 de garde.',
    { wake: true, need: 'spent', guard: 2 },
  ],
  [
    55,
    3,
    'Palimpseste',
    'Réveil général',
    'Les dalles des deux camps restent actives après ce tour, sauf gel.',
    { refresh: true },
  ],
  [
    31,
    3,
    'Aube',
    '+1 PM demain',
    'Un point de manœuvre en plus au tour suivant, maximum 3.',
    { point: true },
  ],
  [
    16,
    4,
    'Dernier fond',
    'Soin +4',
    'Soin · augmente le soin de 4 PV.',
    { need: 'heal', bonusHeal: 4 },
  ],
  [
    34,
    4,
    'Sel noir',
    '−2 PV · +6',
    'Attaque · sacrifiez 2 PV pour 6 dégâts de plus.',
    { attack: 6, cost: 2 },
  ],
  [
    91,
    4,
    'Carême',
    'Soin +6',
    'À mi-vie ou moins, récupérez 6 PV.',
    { need: 'wounded', heal: 6 },
  ],
  [
    63,
    4,
    'Larcin',
    'Vol 2 · perce',
    'Attaque · devient Percée, ignore la garde, vol de vie augmenté de 2.',
    { attack: 0, tag: 'Percée', pierce: true, drain: 2 },
  ],
  [
    105,
    4,
    'Distillation',
    'Trop-plein',
    'Soin · votre excédent de soin devient de la garde. Ne se cumule pas avec le Vase sacré.',
    { need: 'overflow', overflow: true },
  ],
  [
    42,
    4,
    'Sacrifice',
    'Éclipse · 12',
    'Éclipse · sacrifiez 3 PV. Votre dalle devient une attaque Ombre de 12.',
    { need: 'skip', cost: 3, convert: 12, tag: 'Ombre' },
  ],
  [
    2,
    5,
    'Entrave',
    'Attaque −6',
    'L’attaque de la cible perd 6 dégâts ce tour.',
    { need: 'danger', weaken: 6 },
  ],
  [
    36,
    5,
    'Rouille',
    'Brise 6',
    'Attaque · Marteau +3. Brise jusqu’à 6 points de garde supplémentaires.',
    { attack: 3, shatter: 6, tag: 'Marteau' },
  ],
  [
    37,
    5,
    'Dernier mot',
    'Attaque −8',
    'Sacrifiez 2 PV. L’attaque de la cible perd 8 dégâts.',
    { need: 'danger', weaken: 8, cost: 2 },
  ],
  [
    40,
    5,
    'Leurre',
    '−3 · ↻ 1',
    'L’attaque de la cible perd 3 dégâts. Ajoute un cran horaire en fin de tour.',
    { need: 'danger', weaken: 3, steps: 1 },
  ],
  [
    92,
    5,
    'Souillure',
    'Soin interdit',
    'Neutralise le soin de la dalle de la cible et vous rend 2 PV.',
    { need: 'medic', deny: true, heal: 2 },
  ],
  [
    18,
    5,
    'Poussière',
    'Garde annulée',
    'Neutralise la protection de la dalle de garde de la cible.',
    { need: 'defense', deny: true },
  ],
  [
    111,
    5,
    'Silence',
    'Cible muette',
    'Empêche la cible de jouer sa dalle ce tour.',
    { need: 'awake', silence: true },
  ],
]
const quotes = [
  'La pierre garde la chaleur.',
  'La pierre crie sous le poids.',
  'Les miroirs mentent à gauche.',
  'Le flacon se remplit de pluie.',
  'Un souffle suffit.',
  'La rue devient un mur.',
  'Les niches se remplissent.',
  'Le verre attire les étincelles.',
  'Une minute rendue au monde.',
  'Une spirale emporte les aiguilles.',
  'Plus mince que la pluie.',
  'Tout rempart a son prix.',
  'Une plume pour chaque tombe.',
  'La lame connaît son nom.',
  'Le duel commence au loin.',
  'La douleur nous réveille.',
  'Le sabot brise le rythme.',
  'Son cri revient trois fois.',
  'Le tonnerre traverse la nef.',
  'La nuit frappe deux fois.',
  'Les pèlerins portent le fer.',
  'La tour voit les deux tombes.',
  'La peau ancienne devient cuirasse.',
  'La glace suit le regard.',
  'La nuit a ses sentinelles.',
  'Seul le gardien ne dort pas.',
  'Quatre cloches, une voix.',
  'Une botte oubliée.',
  'La flamme a scellé la cire.',
  'La lune tourne le dos.',
  'Le jour perce la voûte.',
  'Deux feux pour un secret.',
  'Le ciel tombe dans le puits.',
  'Le gel réclame les vivants.',
  'La voûte tremble et se déchire.',
  'Le ciel tient dans une cage.',
  'L’abîme répond.',
  'Le marais réclame un tribut.',
  'Les souvenirs tombent en neige.',
  'Deux dents ont changé de maître.',
  'Les grains remontent la pente.',
  'Sous la roue dort son reflet.',
  'Le battant frappe midi.',
  'La corde étouffe le chant.',
  'L’aube attendra.',
  'Les noms se volent à minuit.',
  'Les morts peinent à dormir.',
  'À la dernière goutte.',
  'Un grain dans le calice.',
  'La faim aiguise les sens.',
  'Un tintement dans la poche.',
  'Tout barrage finit par céder.',
  'Le néant a faim.',
  'Le fer se souvient du froid.',
  'La rouille chante sous la pluie.',
  'Nul ne répondra.',
  'Le gobelin a perdu sa trace.',
  'Le remède a tourné.',
  'Un nom gravé s’efface.',
  'Les prières se taisent.',
]
const legendary = new Set([19, 34, 45, 46, 52, 59])
const epic = new Set([15, 17, 18, 23, 26, 28, 32, 33, 36, 40, 41, 50])
const rare = new Set([
  1, 7, 8, 12, 16, 20, 24, 25, 29, 30, 31, 35, 37, 44, 48, 49, 54, 55,
])
export const spells = rows.map(
  ([art, family, name, short, desc, effect], id) => ({
    id,
    art,
    family: families[family],
    name,
    short,
    desc,
    quote: quotes[id],
    tag: effect.tag,
    attackSpell: effect.attack != null,
    rarity: legendary.has(id) ? 3 : epic.has(id) ? 2 : rare.has(id) ? 1 : 0,
  }),
)
const gap = (a, b) => Math.min((a.slot - b.slot) & 7, (b.slot - a.slot) & 7)
const moved = (s) => s.origin != null && s.units[0].slot !== s.origin
export function usable(s, id, target = 1) {
  if (!s.magic || s.result || !Number.isInteger(id) || !rows[id]) return false
  const fx = rows[id][5]
  const hero = s.units[0],
    victim = s.units[target]
  if (s.k97) return !!target && !!victim?.hp && hero.hp > 0
  if (!target || !victim?.hp || hero.hp <= (fx.cost || 0)) return false
  if (id === 3 && hero.hp === hero.max) return false
  const k = s.ids[hero.slot],
    c = cards[k],
    op = s.ids[victim.slot]
  if (s.inner?.[hero.slot] === 'null' || s.mute === k) return false
  if (s.spent?.includes(k)) return !!fx.wake
  if (fx.attack != null && c.kind !== 'attack') return false
  const active = !s.spent?.includes(op)
  switch (fx.need) {
    case 'danger':
      return active && cards[op].kind === 'attack'
    case 'defense':
      return active && cards[op].kind === 'guard'
    case 'medic':
      return active && cards[op].kind === 'heal'
    case 'awake':
      return active && cards[op].kind !== 'skip'
    case 'spent':
      return false
    case 'group':
      return s.encounter !== 3 && s.units.filter((u) => u.hp).length > 2
    case 'wounded':
      return hero.hp * 2 <= hero.max
    case 'overflow':
      return (
        c.kind === 'heal' &&
        hero.hp + effective(s, k).value - (s.heroClass === 3 ? 1 : 0) >
          hero.max + (s.passives?.includes('salve') ? 4 : 0)
      )
    case 'walk':
      return moved(s)
    case 'heal':
    case 'guard':
    case 'skip':
      return c.kind === fx.need
    default:
      return true
  }
}
export function pairAllowed(s, target = 1) {
  const a = s.spell,
    b = s.second
  return (
    b != null &&
    a !== b &&
    !!s.passives?.includes('forbidden') &&
    s.book?.hand.includes(a) &&
    s.book.hand.includes(b) &&
    usable(s, a, target) &&
    usable(s, b, target) &&
    s.units[0].hp > 3 + (rows[a][5].cost || 0) + (rows[b][5].cost || 0)
  )
}
export function flow(s, id, t = 1) {
  const key = s.ids[s.units[0].slot],
    other = s.ids[s.units[t].slot]
  const kind =
    s.spent.includes(other) || s.mute === other ? 'skip' : cards[other].kind
  const inactive =
    s.mute === key ||
    s.inner?.[s.units[0].slot] === 'null' ||
    s.spent.includes(key)
  const c = inactive ? { kind: 'skip', value: 0 } : effective(s, key)
  const tag =
    s.k97.etch[key] === 'Feu' && c.kind === 'attack' ? 'Feu' : familyOf(c)
  const r = weave(
    {
      ...s,
      enemyStrike95: kind === 'attack',
      enemyGuard95: kind === 'guard',
      enemyHeal95: kind === 'heal',
    },
    id,
    t,
    c,
    tag,
  )
  if (id == null) return r
  const f = r.fx
  if (f.weaken && kind !== 'attack' && !f.primer && !f.steps) {
    delete f.weaken
    f.guard = 2
    r.on = false
    r.fallback = true
  }
  if (f.heal && s.units[0].hp === s.units[0].max && !f.attack) {
    f.guard = f.overflow ? 5 : 2
    delete f.heal
    r.fallback = true
  }
  if (s.k97.ink[id]) {
    const key = ['attack', 'guard', 'heal', 'weaken'].find((k) => f[k])
    if (key) f[key]++
    else f.guard = 1
  }
  return r
}
function combine(s, id, target) {
  if (s.k97) return flow(s, id, target).fx
  const fx = rows[id]?.[5] || {}
  if (id !== s.spell || !pairAllowed(s, target)) return fx
  const both = { ...fx, cost: (fx.cost || 0) + 3 }
  for (const [k, v] of Object.entries(rows[s.second][5]))
    both[k] = typeof v === 'number' ? (both[k] || 0) + v : v
  return both
}
export function affinityBonus(s, target = 1, id = s.spell, actual, element) {
  if (!s.magic || s.noAffinity || !s.units[target]?.hp) return 0
  const hero = s.units[0],
    victim = s.units[target],
    key = s.ids[hero.slot],
    c = cards[key]
  const fx = usable(s, id, target) ? combine(s, id, target) : {}
  if (
    !actual &&
    ((c.kind !== 'attack' && !fx.convert) ||
      (s.spent.includes(key) && !fx.wake))
  )
    return 0
  const tag =
    s.inner?.[hero.slot] === 'volt'
      ? 'Foudre'
      : element || s.testElement || fx.tag || familyOf(c)
  const { weak, strong } = affinity(victim)
  const matches = (k) =>
    k === tag ||
    (k === 'Contact' && gap(hero, victim) === 1) ||
    (k === 'Distance' && gap(hero, victim) >= 3)
  return matches(weak) ? 3 : matches(strong) ? -3 : 0
}
export function casting(s, next, target) {
  const hero = next.units[0],
    victim = next.units[target]
  const id =
    usable(s, s.spell, target) && (!s.book || s.book.hand.includes(s.spell))
      ? s.spell
      : null
  const fx = combine(s, id, target)
  const second = id != null && pairAllowed(s, target) ? s.second : null
  const job = s.k97 ? -1 : (s.heroClass ?? 0)
  const addGuard = (c, n) => {
    if (!n) return
    const key =
      c.kind === 'attack' ? 'selfGuard' : c.kind === 'guard' ? 'value' : 'guard'
    c[key] = (c[key] || 0) + n
    if (s.k97 && key === 'value' && c.guard) c.guard = c.value
  }
  function modify(card, actor, parts, meter) {
    const c = { ...card }
    if (actor) {
      if (actor === target) {
        if (fx.weaken && c.kind === 'attack') {
          c.value = Math.max(0, c.value - fx.weaken)
          parts.push('Entrave −' + fx.weaken)
        }
        if (fx.deny) return { kind: 'skip', value: 0 }
      }
      return c
    }
    if (id !== null) parts.push(spells[id].name)
    if (second != null) parts.push(spells[second].name)
    if (s.k97) {
      const k = s.k97,
        [a, b] = k.schools,
        [r, q] = k.ranks
      const info = flow(s, id, target)
      if (info.on) {
        parts.push('Accord')
        if (k.ink[id] === 2 && !s.mastered?.includes(id)) {
          next.mastered = [...(s.mastered || []), id]
          hero.hp = Math.min(hero.max, hero.hp + 1)
        }
      }
      if (info.fallback) parts.push('Repli')
      if (fx.attack && c.kind !== 'attack') {
        if (c.kind === 'guard') c.selfGuard = c.value
        if (c.kind === 'heal') c.restore = c.value
        delete c.guard
        c.kind = 'attack'
        c.value = 0
      }
      const fire = (fx.tag || familyOf(c)) === 'Feu'
      if (c.kind === 'attack') {
        if (a === 0 && moved(s)) c.value += 2 + r
        if (a === 1 && s.brace97) c.value += 2 + r
        if (a === 2 && fire) c.value += 1 + r
        if (a === 5 && gap(hero, victim) >= 3) c.value += 2 + r
      }
      next.brace97 = a === 1 && card.kind === 'guard'
      if (a === 4 && c.kind === 'heal') c.value += 2 + r
      if (a === 3 && s.turn === 1 && r) addGuard(c, r)
      if (b === 0 && moved(s)) addGuard(c, 1 + q)
      if (b === 1 && card.kind === 'guard' && !s.schoolUsed) {
        addGuard(c, 2 + q)
        next.schoolUsed = true
      }
      if (b === 2 && fire && !s.schoolUsed) {
        addGuard(c, 2 + q)
        next.schoolUsed = true
      }
      if (b === 3 && (fx.wake || fx.refresh)) addGuard(c, 2 + q)
    }
    if (s.alchemy && fx.primer) c.primer = fx.primer
    if (fx.cost) {
      hero.hp -= fx.cost
      parts.push('−' + fx.cost + ' PV sacrifiés')
    }
    if (fx.heal) {
      const gain = Math.min(hero.max - hero.hp, fx.heal)
      hero.hp += gain
      parts.push('+' + gain + ' PV')
    }
    if (fx.convert) {
      c.kind = 'attack'
      c.value = fx.convert
    }
    if (fx.steps) c.steps = (c.steps || 0) + fx.steps
    if (fx.delay) c.delay = true
    if (fx.anchor) c.anchor = true
    if (fx.thorns) c.thorns = (c.thorns || 0) + fx.thorns
    if (fx.point) next.points = Math.min(3, next.points + 1)
    addGuard(c, fx.guard)
    if (job === 3 && c.steps) addGuard(c, 3)
    if (c.kind === 'guard' && job === 0) c.value += 2
    if (c.kind === 'heal') {
      c.value = Math.max(0, c.value + (fx.bonusHeal || 0) - (job === 3 ? 1 : 0))
      if (fx.overflow) {
        const n = Math.max(0, hero.hp + c.value - hero.max)
        addGuard(
          c,
          s.k97
            ? Math.min(n, 5)
            : n - (s.passives?.includes('salve') ? Math.min(n, 4) : 0),
        )
      }
    }
    if (c.kind !== 'attack') return c
    const tag =
      s.inner?.[hero.slot] === 'volt'
        ? 'Foudre'
        : s.testElement || fx.tag || familyOf(c)
    meter?.('convert', c.value)
    let extra = fx.attack || 0
    if (fx.echo) extra += Math.ceil(card.value / 2)
    if (fx.walk && moved(s)) extra += fx.walk
    if (fx.still && !moved(s)) extra += fx.still
    if (fx.wounded && hero.hp * 2 <= hero.max) extra += fx.wounded
    if (fx.far && gap(hero, victim) >= 3) extra += fx.far
    meter?.('spell', c.value + extra)
    if (job === 0 && extra > 0) extra--
    if (job === 1 && moved(s)) extra += 2
    if (job === 2) extra += elements.includes(tag) ? 2 : -1
    if (job === 4 && hero.hp > 1 && hero.hp * 2 <= hero.max) {
      hero.hp--
      extra += 4
      parts.push('Maudit −1 PV')
    }
    meter?.('class', c.value + extra)
    if (fx.burn) c.burn = fx.burn
    if (fx.shatter) c.shatter = (c.shatter || 0) + fx.shatter
    if (fx.pierce) c.pierce = true
    if (fx.drain) c.drain = (c.drain || 0) + fx.drain
    if (fx.splash) c.splash = (c.splash || 0) + fx.splash
    if (!s.alchemy && fx.wet) {
      victim.wet = true
      parts.push('Mouillé')
    }
    if (!s.alchemy && tag === 'Foudre' && victim.wet) {
      delete victim.wet
      extra += 3
      meter?.('shock', c.value + extra)
      c.splash = (c.splash || 0) + 3
      parts.push('Décharge +3')
    }
    let delta = s.k97
      ? affinityBonus(s, target, id, c, tag)
      : affinityBonus(s, target, id)
    if (s.k97 && card.kind === 'attack' && fx.tag)
      delta = Math.max(delta, affinityBonus(s, target, id, c, familyOf(card)))
    if (s.k97) c.affinity97 = delta
    if (delta) parts.push(delta > 0 ? 'Faiblesse +3' : 'Résistance −3')
    meter?.('affinity', c.value + extra + delta)
    c.value = Math.max(0, c.value + extra + delta)
    meter?.('floor', c.value)
    return c
  }
  function recharge() {
    if (fx.refresh) next.spent = []
    if (fx.echoSlot)
      next.spent = next.spent.filter((k) => k !== s.ids[hero.slot])
  }
  return {
    id,
    modify,
    recharge,
    second,
    tag: fx.tag,
    muted: fx.silence ? target : -1,
    wake: fx.wake,
    weaken98: fx.weaken,
    reduced98:
      cards[s.ids[victim.slot]]?.kind === 'attack' &&
      !s.spent.includes(s.ids[victim.slot]) &&
      s.mute !== s.ids[victim.slot],
    refresh98: fx.refresh,
  }
}
