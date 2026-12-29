import { cards, effective } from './engine.js'
import { spells } from './magic.js'

export const tacticsGuide = {
  Assassin:
    'Traque votre siège. Si deux chemins se valent, choisit la meilleure attaque libre. Frappe à +3 au contact.',
  Archer:
    'Cherche une ligne de tir à trois sièges ou plus (+3 dégâts). Dans cette zone, privilégie la meilleure attaque libre.',
  Vampire:
    'Préfère les attaques qui drainent la vie. Vole jusqu’à 3 PV par attaque réussie. Le feu le cloue sur place et bloque ce vol.',
  Gardien:
    'Cherche une garde pour protéger l’allié le plus blessé, puis se rapproche de lui. Se protège lui-même s’il est seul.',
  Parasite:
    'Chaque tour pair, s’il agit, éteint pour un tour la plus forte attaque libre à deux sièges ou moins de vous. Une Éclipse empêche la corruption.',
  Mimique:
    'Mémorise votre dernier sort et cherche une attaque pour en copier la partie offensive au tour suivant. Si la copie est incompatible, gagne 3 de garde. Sans sort, cherche une garde.',
  Mage: 'Les tours impairs, s’il agit, réduit votre rune au silence pour le prochain tour. Une Éclipse ou une dalle inactive bloque son pouvoir. Les événements runiques du plateau et la Purification sont prioritaires.',
  Horloger:
    'Les tours impairs, cherche une dalle active. Les tours pairs, s’il agit, ajoute un cran vers la meilleure attaque devant lui. En cas d’égalité, il tourne dans le sens horaire. Une Éclipse ou une dalle inactive l’arrête. L’ancrage annule la rotation.',
}
const distance = (a, b) => Math.min((a - b) & 7, (b - a) & 7)
export function ward(units, actor) {
  let best = actor
  for (let i = 1; i < units.length; i++) {
    const u = units[i],
      b = units[best]
    if (i !== actor && u.hp && (best === actor || u.hp * b.max < b.hp * u.max))
      best = i
  }
  return best
}
function ready(s, id) {
  return s.spent.includes(id) || s.mute === id ? null : effective(s, id)
}
// Déplacement d’un seul siège. En cas d’égalité, conserver le siège courant,
// puis favoriser le voisin horaire. Les sièges déjà réservés restent exclus.
export function pursuit(s, i) {
  const u = s.units[i],
    hero = s.units[0]
  if (!tacticsGuide[u.name]) return null
  if (
    (u.name === 'Vampire' && s.scorchedAt & (1 << i)) ||
    (u.name === 'Horloger' && s.turn % 2 === 0)
  )
    return 0
  const ally = s.units[ward(s.units, i)]
  function score(slot) {
    const range = distance(slot, hero.slot)
    const card = s.inner?.[slot] === 'null' ? null : ready(s, s.ids[slot])
    const attack = card?.kind === 'attack' ? card.value : 0
    const guard = card?.kind === 'guard' ? card.value : 0
    switch (u.name) {
      case 'Assassin':
        return -100 * range + attack
      case 'Archer':
        return Math.min(3, range) * 100 + attack * 2 + range
      case 'Vampire':
        return attack + (attack && card.drain ? 100 : 0)
      case 'Gardien':
        return guard * 20 + (ally === u ? attack : -distance(slot, ally.slot))
      case 'Mimique':
        return s.echo != null && spells[s.echo]?.attackSpell
          ? attack * 10 + guard
          : guard * 10 + attack
      case 'Horloger':
      case 'Mage':
        return (card && card.kind !== 'skip' ? 100 : 0) + attack + guard + range
      case 'Parasite':
        return attack * 10 + guard
    }
  }
  let best = 0,
    rank = score(u.slot)
  for (const d of [1, -1]) {
    const slot = (u.slot + d) & 7
    if (s.units.some((v) => v.hp && v.slot === slot)) continue
    const n = score(slot)
    if (n > rank) {
      rank = n
      best = d
    }
  }
  return best
}
function action(s, events, name) {
  // Deux adversaires identiques partagent un déclenchement de fin de tour.
  return events.find(
    (e) =>
      e.actor &&
      !e.blast &&
      !e.paused &&
      cards[e.card].kind !== 'skip' &&
      s.units[e.actor].name === name &&
      s.units[e.actor].hp,
  )
}
// L’Horloger compare les deux alignements obtenus après les rotations déjà
// annoncées et la recharge, avant une éventuelle annulation par ancrage.
export function clockStep(next, events, steps) {
  if (next.turn % 2) return 0
  const e = action(next, events, 'Horloger')
  if (!e) return 0
  const slot = next.units[e.actor].slot
  function power(d) {
    const c = ready(next, next.ids[(slot - steps - d) & 7])
    return c?.kind === 'attack' ? c.value : 0
  }
  e.clock = power(1) >= power(-1) ? 1 : -1
  return e.clock
}
export function schemes(s, next, events, notes, upcoming) {
  if (s.mageSeal) {
    delete next.mageSeal
    if (!s.rule || s.rule === 'native') delete next.coreMode
  }
  const mage = action(next, events, 'Mage')
  if (
    mage &&
    s.turn % 2 &&
    s.core &&
    !next.coreMode &&
    !(upcoming.turn === s.turn && upcoming.rule === 'cleanse')
  ) {
    mage.seal = true
    next.coreMode = 'silence'
    next.mageSeal = true
    notes.push('Mage · rune muette au prochain tour')
  }
  const parasite = action(next, events, 'Parasite')
  if (s.turn % 2 || !parasite) return
  let chosen = null
  for (const d of [1, -1, 2, -2]) {
    const slot = (next.units[0].slot + d) & 7
    if (next.units.some((u) => u.hp && u.slot === slot)) continue
    const c = ready(next, next.ids[slot])
    if (c?.kind === 'attack' && (!chosen || c.value > chosen.value)) chosen = c
  }
  if (chosen) {
    next.spent.push(chosen.id)
    next.rot = chosen.id
    parasite.rot = chosen.id
    notes.push('Corruption · ' + chosen.name)
  }
}
export function forecastTrait(s, i, next, event) {
  const u = s.units[i],
    v = next.units[i]
  if (!tacticsGuide[u.name] || next.result) return ''
  const step = (v.slot - u.slot) & 7
  const move = step === 1 ? ' ↻' : step === 7 ? ' ↺' : ''
  const active = event && !event.paused && cards[event.card].kind !== 'skip'
  switch (u.name) {
    case 'Horloger':
      return (
        (s.turn % 2
          ? 'Tourne au T' + (s.turn + 1)
          : event?.clock
            ? event.clock > 0
              ? 'Roue ↻ 1'
              : 'Roue ↺ 1'
            : 'Rouage bloqué') + move
      )
    case 'Mage':
      return (
        (!s.core
          ? 'Sans rune'
          : event?.seal
            ? 'Rune muette T' + (s.turn + 1)
            : s.turn % 2
              ? 'Silence bloqué'
              : 'Silence au T' + (s.turn + 1)) + move
      )
    case 'Parasite':
      return (
        (event?.rot != null
          ? 'Éteint ' + cards[event.rot].name
          : s.turn % 2
            ? 'Corrompt au T' + (s.turn + 1)
            : 'Corruption évitée') + move
      )
    case 'Gardien':
      return (
        (active && event.target !== i && event.target
          ? 'Protège ' + s.units[event.target].name
          : 'Escorte') + move
      )
    case 'Assassin':
      return (event?.boost ? 'Contact +3' : 'Traque') + move
    case 'Archer':
      return (event?.boost ? 'Distance +3' : 'Repli') + move
    case 'Vampire':
      return (
        (next.scorchedAt & (1 << i)
          ? 'Feu · immobilisé'
          : event?.drained
            ? 'Vol de vie +' + event.drained
            : 'Chasse') + move
      )
  }
  return ''
}
