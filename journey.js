import { bonus } from './wardrobe.js'
import { chapters } from './campaign.js'
import { create, cards } from './rules.js'
export const ranks = ['Commune', 'Rare', 'Épique', 'Légendaire']
export const costs = [30, 65, 140, 300]
export const roles = [
  [
    'Chevalier',
    'Au tour suivant, ajoutez à votre attaque jusqu’à 8 points de bouclier inutilisés.',
  ],
  ['Alchimiste', 'Vos gels et vos effets Mouillé durent un tour de plus.'],
  ['Mécanicien', 'Gagnez 1 PA supplémentaire tous les trois tours.'],
  ['Assassin', 'Gagnez 5 en attaque contre le dernier ennemi.'],
  ['Maudit', 'Gagnez 6 en attaque à mi-vie ou moins.'],
]
export const unlocks = [0, 2, 4, 7, 10, 14]
export const bosses = [
  'Le Fossoyeur',
  'Vulcain',
  'L’Abîme',
  'Givrecrâne',
  'Orion',
  'Le Pendule',
]
export const stages = [
  'Sentinelles',
  'Sanctuaire',
  'Gardiens',
  'Marchand',
  'Élite',
  'Présage',
  'Boss',
]
export const difficulties = ['Exploration', 'Aventure', 'Cauchemar']
export const starter = Array.from({ length: 16 }, (_, i) => i)
export function profile() {
  return {
    name: 'Veilleur',
    chapters: 0,
    level: 1,
    xp: 0,
    amber: 0,
    wins: 0,
    losses: 0,
    owned: [...starter],
    packs: 0,
    pity: 0,
    opened: 0,
    cosmetics: [],
    look: {},
    decks: [0, 1, 2].map(() => starter.slice(0, 12)),
    slot: 0,
    role: 0,
    discoveries: [],
    victories: [],
    history: [],
    completed: 0,
    lastBoard: -1,
    difficulty: 1,
  }
}
export const need = (level) => Math.min(240, 80 + level * 5)
export function award(p, xp) {
  p.xp += xp
  let count = 0
  while (p.xp >= need(p.level)) {
    p.xp -= need(p.level)
    p.level++
    p.packs++
    count++
  }
  return count
}
export function unpack(p, random = Math.random) {
  if (p.pack || p.packs < 1) return
  p.packs--
  p.opened++
  const items = []
  for (let i = 0; i < 3; i++) {
    const roll = random(),
      chance = 0.05 + Math.max(0, p.pity - 6) * 0.04
    const rarity =
      i === 0
        ? p.pity >= 14 || roll < chance
          ? 3
          : roll < chance + 0.2
            ? 2
            : 1
        : roll < 0.01
          ? 3
          : roll < 0.07
            ? 2
            : roll < 0.26
              ? 1
              : 0
    const pool = cards
      .map((c, id) => ({ c, id }))
      .filter(({ c }) => c.rarity === rarity)
    const id = pool[Math.floor(random() * pool.length)].id
    const value = p.owned.includes(id) ? [8, 18, 40, 90][rarity] : 0
    if (value) p.amber += value
    else p.owned.push(id)
    items.push({ id, value, shown: false })
  }
  p.pity = items.some((x) => cards[x.id].rarity === 3) ? 0 : p.pity + 1
  p.pack = items
  bonus(p, random)
}
export function craft(p, id) {
  const cost = costs[cards[id]?.rarity]
  if (!cost || p.owned.includes(id) || p.amber < cost) return false
  p.owned.push(id)
  p.amber -= cost
  return true
}
export function rng(seed) {
  let x = seed >>> 0
  return () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function shuffle(deck, random) {
  let a = deck.slice()
  for (let n = a.length - 1; n > 0; n--) {
    let j = Math.floor(random() * (n + 1))
    ;[a[n], a[j]] = [a[j], a[n]]
  }
  return a
}
export function expedition(
  p,
  daily = false,
  seed = Math.floor(Math.random() * 4294967296),
) {
  const day = new Date().toISOString().slice(0, 10)
  if (daily) seed = Number(day.replaceAll('-', ''))
  const random = rng(seed)
  let choices = unlocks
    .map((x, i) => (p.wins >= x ? i : -1))
    .filter((i) => i >= 0)
  if (!daily && choices.length > 1)
    choices = choices.filter((i) => i !== p.lastBoard)
  const board = daily ? 0 : choices[Math.floor(random() * choices.length)]
  if (!daily) p.lastBoard = board
  return {
    board,
    seed,
    day: daily ? day : null,
    difficulty: daily ? 1 : p.difficulty,
    role: daily ? 0 : p.role,
    deck: daily ? starter.slice(0, 12) : p.decks[p.slot].slice(),
    step: 0,
    hp: 65,
    passives: {},
    upgrades: [],
    gold: 0,
    bonus: 0,
    code: Math.floor(random() * 3),
    relics: [],
  }
}
export function battle(p, run, variant = 0, chapter = null) {
  const s = create(
    variant,
    chapter ?? run?.board ?? 0,
    run?.passives || {},
    run?.role ?? p.role,
  )
  s.units[0].name = roles[s.role][0]
  if (run) {
    let random = rng(run.seed + run.step)
    s.units[0].hp = run.hp
    s.boss = run.step === 6
    const factor =
      ([0.43, 0, 0.54, 0, 0.67, 0, 0.81][run.step] + 0.07 * random()) *
      [0.8, 1, 1.18][run.difficulty]
    s.units.slice(1).forEach((u, i) => {
      u.max = u.hp = Math.round(
        u.max * factor * (s.boss ? (i ? 0.77 : 1.3) : 1),
      )
      if (s.boss) u.name = i ? 'Vigile' : bosses[run.board]
      else if (run.step === 4) u.name = i ? 'Bastion' : 'Exécuteur'
    })
    for (let [r, slot, value] of run.upgrades) s.rings[r][slot] = value
    s.deck = shuffle(run.deck, random)
  } else s.deck = p.decks[p.slot].slice()
  if (chapter != null) {
    s.chapter = chapter
    s.boss = chapter === chapters.length - 1
    s.units.slice(1).forEach((u, i) => {
      u.max = u.hp = Math.round(
        u.max * chapters[chapter][2] * (s.boss ? (i ? 0.78 : 1.28) : 1),
      )
      if (s.boss) u.name = i ? 'Vigile' : bosses[chapter]
    })
  }
  s.discard = []
  s.seen = []
  s.unhurt = true
  return s
}
export function cycle(s, next) {
  if (!s.deck) return
  let deck = s.deck.slice(),
    discard = s.discard.slice()
  const i = s.used === null ? 0 : deck.indexOf(s.used)
  if (i >= 0) {
    const [id] = deck.splice(i, 1)
    if (s.used !== null && cards[id].persistent) deck.push(id)
    else discard.push(id)
  }
  if (deck.length < 4) {
    deck.push(...discard)
    discard = []
  }
  next.deck = deck
  next.discard = discard
}
export function finish(p, s, run) {
  const win = s.result === 'Victoire'
  const discoveries = (s.seen || []).filter((x) => !p.discoveries.includes(x))
  p.discoveries.push(...discoveries)
  const kills = s.units.slice(1).filter((x) => !x.hp).length
  const final = !!(win && run && s.boss)
  const challenge = final && run.day && p.daily !== run.day
  const xp =
    20 +
    15 * kills +
    (win ? 50 : 0) +
    10 * discoveries.length +
    (win && s.unhurt ? 25 : 0) +
    (win && s.boss ? 60 : 0) +
    (challenge ? 30 : 0)
  if (challenge) p.daily = run.day
  if (win && s.chapter != null)
    p.chapters = Math.max(p.chapters || 0, s.chapter + 1)
  if (win) p.wins++
  else p.losses++
  if (final) {
    p.completed++
    if (!p.victories.includes(s.board)) p.victories.push(s.board)
  }
  if (run && win) {
    run.hp = Math.min(65, s.units[0].hp + [35, 25, 15][run.difficulty])
    run.gold += 25
  }
  p.history.unshift({
    result: s.result,
    turn: s.turn,
    board: s.board || 0,
    xp,
    final,
  })
  p.history.length = Math.min(30, p.history.length)
  return { xp, count: award(p, xp), discoveries, final, challenge }
}
