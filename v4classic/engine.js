// Les indices des illustrations renvoient uniquement aux atlas de la V3.
// Aucun identifiant de collection ou de sauvegarde V3 n’est réutilisé.
export const cards = []
function add(name, kind, value, art, rarity, desc, quote, extras = {}) {
  cards.push({
    id: cards.length,
    name,
    kind,
    value,
    art,
    rarity,
    desc,
    quote,
    ...extras,
  })
}
add(
  'Lame de feu',
  'attack',
  11,
  12,
  1,
  'Inflige 11 dégâts.',
  'La braise ne choisit pas sa main.',
)
add(
  'Marteau du veilleur',
  'attack',
  7,
  9,
  0,
  'Brise jusqu’à 4 de protection, puis inflige 7 dégâts.',
  'La pierre se souvient du premier coup.',
  { shatter: 4 },
)
add(
  'Éclipse',
  'skip',
  0,
  52,
  0,
  'La figurine ne fait rien ce tour.',
  'Même le cuivre ferme les yeux.',
)
add(
  'Lame de bronze',
  'attack',
  8,
  20,
  0,
  'Inflige 8 dégâts.',
  'Elle a servi les deux armées.',
)
add(
  'Rempart',
  'guard',
  8,
  0,
  0,
  'Accorde 8 de protection.',
  'La porte reste close.',
)
add(
  'Onde de choc',
  'attack',
  6,
  53,
  1,
  'Inflige 6 dégâts à la cible et 3 à chaque autre adversaire.',
  'Le second coup vient du sol.',
  { splash: 3 },
)
add(
  'Forteresse',
  'guard',
  12,
  56,
  1,
  'Accorde 12 de protection.',
  'Douze tours dressées dans le noir.',
)
add(
  'Fontaine',
  'heal',
  4,
  15,
  0,
  'Rend jusqu’à 4 PV.',
  'Une goutte pour les vivants.',
)
add(
  'Engrenage',
  'move',
  1,
  23,
  0,
  'Fait tourner la roue de 1 cran ↻ en fin de tour.',
  'Chaque dent compte.',
  { steps: 1 },
)
add(
  'Siphon',
  'attack',
  6,
  25,
  1,
  'Inflige 6 dégâts et vole jusqu’à 2 PV perdus par la cible.',
  'Le sang retrouve son chemin.',
  { drain: 2 },
)
add(
  'Lueur',
  'heal',
  3,
  73,
  0,
  'Rend jusqu’à 3 PV et accorde 4 de protection.',
  'Une veilleuse sous la cuirasse.',
  { guard: 4 },
)
add(
  'Salve',
  'attack',
  5,
  109,
  0,
  'Inflige 5 dégâts à chaque adversaire.',
  'Le ciel se hérisse de plumes.',
  { splash: 5 },
)
add(
  'Aiguille',
  'attack',
  6,
  5,
  1,
  'Inflige 6 dégâts en ignorant la protection.',
  'Le métal a ses coutures.',
  { pierce: true },
)
add(
  'Cœur mécanique',
  'move',
  3,
  39,
  3,
  'Fait tourner la roue de 3 crans ↻ en fin de tour.',
  'Trois battements et le monde bascule.',
  { steps: 3 },
)
add(
  'Éternité',
  'guard',
  5,
  117,
  3,
  'Accorde 5 de protection et reporte la prochaine rotation automatique d’un tour.',
  'Il reste un grain dans le sablier.',
  { delay: true },
)
add(
  'Lame astrale',
  'attack',
  9,
  49,
  2,
  'Inflige 9 dégâts et fait tourner la roue de 2 crans ↻ en fin de tour.',
  'Celui qui la brandit ne la garde jamais.',
  { steps: 2 },
)
add(
  'Reflux',
  'guard',
  6,
  4,
  2,
  'Accorde 6 de protection. En fin de tour, la roue avance de 2 crans ↺.',
  'Une marée sous les dalles.',
  { steps: -2 },
)
add(
  'Crochet',
  'attack',
  6,
  22,
  2,
  'Inflige 6 dégâts. En fin de tour, la roue avance de 1 cran ↺.',
  'La chaîne ramène le passé.',
  { steps: -1 },
)

add(
  'Armure épineuse',
  'guard',
  6,
  76,
  2,
  'Accorde 6 de garde. Au premier blocage, renvoie jusqu’à 3 dégâts absorbés.',
  'Le fer aussi sait fleurir.',
  { thorns: 3 },
)
add(
  'Source',
  'heal',
  6,
  107,
  1,
  'Rend jusqu’à 6 PV. En fin de tour, la roue tourne de 1 cran ↺.',
  'Une seconde de vie remonte le courant.',
  { steps: -1 },
)
add(
  'Ancrage',
  'guard',
  4,
  61,
  2,
  'Accorde 4 de garde et annule les rotations de fin de ce tour.',
  'Le dernier maillon porte la ville.',
  { anchor: true },
)
add(
  'Permutation',
  'move',
  4,
  24,
  3,
  'Un demi-tour en fin de tour échange toutes les cartes opposées.',
  'Ce qui fut tien revient à ton rival.',
  { steps: 4 },
)
add(
  'Bélier',
  'attack',
  4,
  90,
  0,
  'Inflige 4 dégâts et donne 4 de garde à son utilisateur.',
  'Sous la porte, une armée.',
  { selfGuard: 4 },
)
add(
  'Ricochet',
  'attack',
  4,
  70,
  2,
  'Inflige 4 dégâts à la cible et 7 à chaque autre adversaire.',
  'Le second trait trouve le roi.',
  { splash: 7 },
)

export const wheels = [
  [0, 1, 2, 3, 4, 5, 6, 7],
  [12, 0, 15, 17, 9, 1, 5, 3],
  [4, 0, 22, 11, 6, 1, 3, 18],
  [17, 14, 16, 1, 13, 3, 5, 8],
  [0, 2, 5, 12, 9, 15, 6, 11],
  [8, 3, 1, 2, 4, 11, 10, 22],
  [9, 3, 20, 21, 5, 23, 19, 11],
  [0, 10, 19, 3, 12, 9, 7, 16],
]
export const wheelNames = [
  'Équilibre',
  'Assaut',
  'Bastion',
  'Rouages',
  'Audace',
  'Communes',
  'Embuscade',
  'Jouvence',
]

export const strategies = [
  'Apprenez à alterner attaque et défense.',
  'Huit attaques. Achevez la cible avant sa riposte.',
  'Bloquez le premier coup, puis frappez à couvert.',
  'Préparez vos positions avec les rotations de fin de tour.',
  'Des armes puissantes face à face. Surveillez votre vie.',
  'Une roue entièrement commune, sans carte rare.',
  'Visez le plus solide pour éliminer son voisin par ricochet.',
  'Alternez Siphon et soins pour reprendre l’avantage.',
]
export function valid(ids) {
  return (
    Array.isArray(ids) &&
    ids.length === 8 &&
    new Set(ids).size === 8 &&
    Array.from(ids).every((id) => Number.isInteger(id) && !!cards[id]) &&
    ids.filter((id) => cards[id].kind === 'attack').length >= 2
  )
}
export const encounters = [
  {
    name: 'Le veilleur',
    desc: 'Le Squelette reste en face de vous. Rotation automatique tous les 3 tours.',
    period: 3,
    life: 14,
    enemies: [['Squelette', 0, 23]],
  },
  {
    name: 'La patrouille',
    desc: 'Le Vagabond alterne entre le sommet et le siège de droite après chaque tour.',
    period: 3,
    life: 18,
    enemies: [
      ['Squelette', 7, 14],
      ['Vagabond', 1, 11],
    ],
  },
  {
    name: 'La garde de nuit',
    desc: 'Le Gardien donne sa protection au Vagabond tant que celui-ci vit. Le Vagabond change de siège à chaque tour.',
    period: 2,
    life: 19,
    enemies: [
      ['Gardien', 7, 21],
      ['Vagabond', 1, 19],
    ],
  },
]
function fracture(seed, turn) {
  let x = Math.imul(seed ^ Math.imul(turn, 0x9e3779b9), 0x85ebca6b)
  x = Math.imul(x ^ (x >>> 16), 0xc2b2ae35)
  x ^= x >>> 13
  return { turn, steps: (x & 2 ? 1 : -1) * (1 + (x & 1)) }
}
const unit = (name, slot, hp) => ({
  name,
  hp,
  max: hp,
  shield: 0,
  owner: null,
  slot,
})
export function create(
  ids = wheels[0],
  encounterIndex = 0,
  seed = 1,
  initialShift = 0,
) {
  const e = encounters[encounterIndex]
  if (!valid(ids) || !e) throw new Error('Roue ou rencontre invalide')
  seed = seed >>> 0
  return rotate(
    {
      ids,
      encounter: encounterIndex,
      seed,
      turn: 1,
      limit: 12,
      spent: [],
      result: null,
      upcoming: fracture(seed, e.period),
      units: [
        unit('Chevalier', 4, e.life),
        ...e.enemies.map((a) => unit(...a)),
      ],
    },
    initialShift,
  )
}
// Les sièges sont numérotés depuis midi dans le sens horaire.
export function rotate(s, steps) {
  if (!Number.isInteger(steps)) throw new Error('Rotation invalide')
  return { ...s, ids: s.ids.map((_, i) => s.ids[(i - steps) & 7]) }
}
export const spent = (state, id) => !!state.spent?.includes(id)
const copy = (units) => units.map((u) => ({ ...u }))
const sign = (steps) => (steps > 0 ? '↻ ' : '↺ ') + Math.abs(steps)
export function resolve(s, targetIndex = 1) {
  const events = [],
    notes = []
  let steps = 0,
    anchored = false
  if (s.result) return { next: s, events, notes, steps }
  const units = copy(s.units),
    hero = units[0],
    upcoming = { ...s.upcoming }
  let next = { ...s, units, upcoming }
  const selected =
    targetIndex > 0 && units[targetIndex]?.hp
      ? targetIndex
      : units.findIndex((u, i) => i && u.hp)
  for (const [actor, user] of units.entries()) {
    for (const u of units)
      if (u.owner === actor) {
        u.shield = 0
        u.owner = null
        delete u.thorns
      }
    if (!user.hp) continue
    const card = s.ids[user.slot],
      c = cards[card],
      parts = []
    if (spent(s, card)) {
      events.push({
        actor,
        target: actor,
        card,
        paused: true,
        label: 'Dalle éteinte',
        units: copy(units),
      })
      continue
    }
    const guard = c.guard || (c.kind === 'guard' ? c.value : 0)
    const target =
      c.kind === 'attack'
        ? actor === 0
          ? selected
          : 0
        : guard && user.name === 'Gardien' && units[2]?.hp
          ? 2
          : actor
    function damage(i, budget) {
      const u = units[i]
      const broken = Math.min(c.shatter || 0, u.shield)
      const blocked = c.pierce ? 0 : Math.min(budget, u.shield - broken)
      const loss = Math.min(budget - blocked, u.hp)
      u.shield -= broken + blocked
      if (!u.shield) u.owner = null
      u.hp -= loss
      if (!u.hp) {
        u.shield = 0
        u.owner = null
      }
      if (broken) parts.push('−' + broken + ' garde')
      if (blocked) parts.push(blocked + ' bloqués')
      if (blocked && u.thorns && user.hp) {
        const hit = Math.min(u.thorns, blocked, user.hp)
        delete u.thorns
        user.hp -= hit
        parts.push('épines −' + hit + ' PV sur ' + user.name)
      }
      if (!u.shield) delete u.thorns
      if (loss) parts.push('−' + loss + ' PV')
      return loss
    }
    function heal(amount) {
      const gain = Math.min(amount, user.max - user.hp)
      user.hp += gain
      parts.push('+' + gain + ' PV')
    }
    if (c.kind === 'attack') {
      const loss = damage(target, c.value)
      if (c.drain && user.hp) {
        parts.push(user.name)
        heal(Math.min(loss, c.drain))
      }
      if (c.splash && actor === 0)
        units.forEach((u, i) => {
          if (i && i !== target && u.hp) {
            parts.push(u.name)
            damage(i, c.splash)
          }
        })
    }
    if (c.kind === 'heal') heal(c.value)
    if ((guard || c.selfGuard) && user.hp) {
      const protectedUnit = c.selfGuard ? user : units[target]
      protectedUnit.shield = guard || c.selfGuard
      protectedUnit.owner = actor
      if (c.thorns) protectedUnit.thorns = c.thorns
      else delete protectedUnit.thorns
      parts.push(
        (c.selfGuard ? user.name + ' ' : '') +
          '+' +
          protectedUnit.shield +
          ' garde',
      )
    }
    if (c.kind === 'skip') parts.push('Passe')
    if (c.steps) {
      steps += c.steps
      parts.push(sign(c.steps))
    }
    if (c.anchor) {
      anchored = true
      parts.push('Ancrage')
    }
    if (c.delay) {
      upcoming.turn++
      parts.push('Report')
    }
    events.push({
      actor,
      target,
      card,
      label: parts.join(' · '),
      units: copy(units),
    })
    if (!hero.hp || !units.slice(1).some((u) => u.hp)) {
      next.result = hero.hp ? 'Victoire' : 'Défaite'
      break
    }
  }
  if (!next.result && s.turn >= s.limit) next.result = 'Égalité'
  if (next.result) return { next, events, steps: 0, notes }
  if (upcoming.turn === s.turn) {
    steps += upcoming.steps
    next.upcoming = fracture(s.seed, s.turn + encounters[s.encounter].period)
    if (next.upcoming.steps === upcoming.steps) next.upcoming.steps *= -1
  } else if (upcoming.turn !== s.upcoming.turn)
    notes.push('Rotation reportée au tour ' + upcoming.turn)
  // Équivalence circulaire des contributions de cartes et de la fracture.
  if (anchored && steps) {
    steps = 0
    notes.push('Rotation annulée')
  }
  // Une dalle est disponible dès qu’elle a passé une résolution sans occupant.
  next.spent = events.map((e) => e.card)
  steps = steps % 8
  if (steps > 4) steps -= 8
  if (steps < -4) steps += 8
  if (steps) {
    next = rotate(next, steps)
    notes.push('Roue ' + sign(steps))
  }
  const wanderer = units[2]
  if (wanderer?.hp) {
    wanderer.slot = 1 - wanderer.slot
    notes.push('Vagabond → ' + (wanderer.slot ? 'droite' : 'sommet'))
  }
  next.turn++
  return { next, events, steps, notes }
}
