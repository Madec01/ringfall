import { cards } from './engine.js'
export const realms = [
  'Crypte',
  'Forge',
  'Temple englouti',
  'Sanctuaire gelé',
  'Observatoire',
  'Horlogerie interdite',
]
export const glyphs = {
  power: ['+3', 'Ajoute 3 à la puissance de la dalle.'],
  guard: ['Garde', 'Accorde 4 de garde.'],
  volt: ['Foudre', 'Transforme une attaque en Foudre et ajoute 2 dégâts.'],
  leech: ['Drain', 'Vole jusqu’à 3 PV sur un coup.'],
  turn: ['Rotation', 'Ajoute un cran horaire en fin de tour.'],
  null: ['Néant', 'Neutralise entièrement la dalle et son sort.'],
  plain: ['Neutre', 'La dalle reste inchangée.'],
  double: [
    'Double',
    'Deux frappes directes ou puissance doublée. Le sort et la réaction ne se déclenchent qu’une fois.',
  ],
}
export const rules = {
  still: ['Calme', 'Aucun événement automatique.'],
  fracture: ['Fracture', 'Rotation annoncée de 1 à 3 crans.'],
  tide: ['Marée', 'Deux crans en alternant les sens.'],
  swap: ['Inversion', 'Deux dalles échangent leurs places.'],
  eclipse: ['Éclipse', 'Une dalle reste muette pendant un tour.'],
  charge: ['Surcharge', 'Une attaque gagne 3 dégâts pendant un tour.'],
  ice: ['Gel', 'Une attaque entre en recharge.'],
  forge: [
    'Gravure',
    'Une dalle gagne 3 de puissance jusqu’à la fin du combat.',
  ],
  mutate: ['Mutation', 'Une dalle est remplacée pendant un tour.'],
  echo: ['Résonance', 'Toutes les dalles épuisées se rallument.'],
  blast: ['Détonation', 'Les sièges marqués explosent pour 7 PV.'],
  pull: ['Attraction', 'Les ennemis se rapprochent d’un siège libre.'],
  push: ['Répulsion', 'Les ennemis s’éloignent d’un siège libre.'],
  chairs: ['Permutation', 'Le héros échange son siège avec un ennemi vivant.'],
  fort: [
    'Sanctuaire',
    'Le siège désigné absorbe 3 dégâts par frappe pendant un tour.',
  ],
  curse: [
    'Maléfice',
    'Le siège désigné réduit les attaques de 3 pendant un tour.',
  ],
  speed: ['Accélération', 'Un PM supplémentaire au prochain tour, maximum 3.'],
  lock: ['Engrenage grippé', 'Un cran coûte 2 PM au prochain tour.'],
  silence: ['Silence runique', 'La rune se tait au prochain tour.'],
  overload: [
    'Surcharge runique',
    'La puissance de la rune augmente au prochain tour.',
  ],
  flux: ['Flux magique', 'Remplace les trois sorts en main.'],
  reverse: ['Corruption', 'Inverse le camp de la rune au prochain tour.'],
  copy: ['Reflet', 'Les ennemis copient votre rune au prochain tour.'],
  cleanse: ['Purification', 'Retire les marques et restaure le cœur.'],
  twin: ['Réplique', 'Une attaque frappe deux fois au prochain tour.'],
}
export const innerModes = {
  off: 'Anneau unique',
  phase: 'Scission à mi-vie',
  free: 'Deux anneaux libres',
  opposite: 'Rotation opposée',
  boss: 'Cercle du boss',
  auto: 'Cercle automatique',
  brief: 'Fracture de trois tours',
  break: 'Brisez le sceau',
}
export function split(s) {
  s.inner = (s.pattern || Object.keys(glyphs)).slice()
  s.splitAt = s.turn
}
export function shiftInner(ids, n) {
  return ids.map((_, i) => ids[(i - n + 8) % 8])
}
export function setBoard(s, rule, period = 3, mode = 'off') {
  s.rule = rule
  s.period = period
  s.splitMode = mode
  if (!['phase', 'off'].includes(mode)) split(s)
  if (rule !== 'native') s.upcoming = forecast(s, period)
  return s
}
const effects = Object.keys(rules).slice(1)
export function randomBoard(s) {
  const pool = effects.filter(
    (id) => s.core || !['silence', 'overload', 'reverse', 'copy'].includes(id),
  )
  s.realm = s.seed % 6
  return setBoard(
    s,
    pool[Math.floor(s.seed / 6) % pool.length],
    2 + ((s.seed >>> 12) % 3),
    s.encounter === 3 ? 'phase' : 'off',
  )
}
export function forecast(s, turn) {
  if (s.morph)
    s = { ...s, ids: s.ids.map((i) => (i === s.morph.into ? s.morph.tile : i)) }
  const x = (Math.imul(s.seed + turn, 0x9e3779b9) ^ (s.seed >>> 10)) >>> 0
  const slot = x % 8,
    attacks = s.ids.filter((id) => cards[id].kind === 'attack')
  const mark = attacks[x % attacks.length],
    tile = s.ids[slot]
  const event = { turn, steps: 0, rule: s.rule }
  switch (s.rule) {
    case 'still':
      event.turn = 999
      break
    case 'fracture':
      event.steps = (x & 8 ? 1 : -1) * (1 + (x % 3))
      break
    case 'tide':
      event.steps = Math.floor(turn / s.period) % 2 ? 2 : -2
      break
    case 'swap':
      event.pair = [tile, s.ids[(slot + 4) % 8]]
      break
    case 'blast':
      event.blast = [slot, (slot + 4) % 8]
      break
    case 'ice':
      event.ice = mark
      break
    case 'charge':
      event.engrave = mark
      break
    case 'mutate': {
      const possible = cards.filter(
        (c) => c.kind === 'attack' && !s.ids.includes(c.id),
      )
      event.tile = tile
      event.into = possible[x % possible.length].id
      break
    }
    case 'forge':
    case 'twin':
      event.tile = mark
      break
    case 'eclipse':
      event.tile = cards[tile].kind === 'skip' ? mark : tile
      break
    case 'fort':
    case 'curse':
      event.seat = slot
      break
  }
  return event
}
export function eventLabel(e) {
  if (!rules[e.rule]) return ''
  if (e.rule === 'still') return 'Plateau calme'
  let line = 'Fin T' + e.turn + ' · ' + rules[e.rule][0]
  if (e.steps) line += ' ' + (e.steps > 0 ? '↻' : '↺') + Math.abs(e.steps)
  if (e.pair)
    line =
      'Fin T' + e.turn + ' · ' + e.pair.map((id) => cards[id].name).join(' ⇄ ')
  if (e.blast) line += ' · ' + e.blast.map((i) => i + 1).join(' et ')
  const id = e.tile ?? e.ice ?? e.engrave
  if (e.into != null)
    line += ' · ' + cards[id].name + ' → ' + cards[e.into].name
  else if (id != null) line += ' · ' + cards[id].name
  if (e.seat != null) line += ' · siège ' + (e.seat + 1)
  return line
}
export function boardEnd(s, next, e, notes) {
  if (s.inner) {
    const mode = s.splitMode
    if (
      (mode === 'brief' && s.turn - s.splitAt >= 2) ||
      (mode === 'break' &&
        s.inner[s.units[0].slot] === 'power' &&
        !s.spent.includes(s.ids[s.units[0].slot]))
    ) {
      delete next.inner
      notes.push('Anneau réunifié')
    } else if (['auto', 'boss'].includes(mode))
      next.inner = shiftInner(s.inner, mode === 'auto' ? 1 : -1)
  } else if (
    s.splitMode === 'phase' &&
    !s.splitAt &&
    (next.enraged || next.units[1].hp * 2 <= next.units[1].max)
  ) {
    split(next)
    notes.push('Phase II · Scission')
  }
  if (!s.rule || s.rule === 'native') return
  for (const key of ['jam', 'mute', 'curse', 'twin', 'coreMode'])
    delete next[key]
  if (s.savedFort != null) {
    next.fort = s.savedFort === -1 ? null : s.savedFort
    delete next.savedFort
  }
  if (s.morph) {
    const { tile, into } = s.morph
    next.ids = next.ids.map((k) => (k === into ? tile : k))
    next.spent = next.spent.map((k) => (k === into ? tile : k))
    delete next.morph
  }
  if (e.turn !== s.turn) return
  const hero = next.units[0]
  const rivals = next.units.slice(1).filter((u) => u.hp)
  switch (e.rule) {
    case 'lock':
      next.jam = true
      break
    case 'speed':
      next.points = Math.min(3, next.points + 1)
      break
    case 'curse':
      next.curse = e.seat
      break
    case 'fort':
      next.savedFort = s.fort ?? -1
      next.fort = e.seat
      break
    case 'eclipse':
      next.mute = e.tile
      break
    case 'forge':
      next.marks = [...new Set([...(s.marks || []), e.tile])]
      break
    case 'twin':
      next.twin = e.tile
      break
    case 'echo':
      next.spent = []
      break
    case 'mutate':
      next.morph = { tile: e.tile, into: e.into }
      next.ids = next.ids.map((i) => (i === e.tile ? e.into : i))
      next.spent = next.spent.filter((k) => k !== e.tile)
      break
    case 'silence':
    case 'overload':
    case 'copy':
    case 'reverse':
      if (s.core) next.coreMode = e.rule
      break
    case 'cleanse':
      for (const u of next.units) {
        delete u.wet
        delete u.conductor
        delete u.mark
      }
      break
    case 'chairs':
      if (rivals.length)
        [hero.slot, rivals[0].slot] = [rivals[0].slot, hero.slot]
      break
    case 'pull':
    case 'push': {
      const dist = (i) => Math.min((hero.slot - i) & 7, (i - hero.slot) & 7)
      for (const u of rivals) {
        const open = [1, 7]
          .map((d) => (u.slot + d) & 7)
          .find(
            (i) =>
              !next.units.some((v) => v.hp && v.slot === i) &&
              (e.rule === 'pull'
                ? dist(i) < dist(u.slot)
                : dist(i) > dist(u.slot)),
          )
        if (open != null) u.slot = open
      }
      break
    }
  }
  notes.push(rules[e.rule][0])
}
export function boardAction(s, actor, card, parts) {
  const pos = s.units[actor].slot,
    key = s.inner?.[pos],
    c = { ...card }
  if (key) parts.push(glyphs[key][0])
  if (key === 'power' && ['attack', 'guard', 'heal'].includes(c.kind))
    c.value += 3
  if (key === 'guard') {
    const f =
      c.kind === 'attack' ? 'selfGuard' : c.kind === 'guard' ? 'value' : 'guard'
    c[f] = (c[f] || 0) + 4
  }
  if (key === 'volt' && c.kind === 'attack') c.value += 2
  if (key === 'leech' && c.kind === 'attack') c.drain = (c.drain || 0) + 3
  if (key === 'turn') c.steps = (c.steps || 0) + 1
  if (key === 'double' || s.twin === s.ids[pos]) {
    if (c.kind === 'attack') c.repeat = true
    else if (c.steps) c.steps *= 2
    else c.value *= 2
  }
  if (pos === s.curse && c.kind === 'attack') {
    parts.push('Maléfice −3')
    c.value = Math.max(0, c.value - 3)
  }
  return c
}
