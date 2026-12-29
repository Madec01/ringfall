import { tacticsGuide, forecastTrait } from './strategy.js'
import { cards } from './engine.js'
import { casting, spells, usable } from './magic.js'

export const traits = {
  Squelette:
    'Se relève une fois avec 5 PV et passe son action. Achevez-le au marteau pour briser ses os.',
  Vampire:
    'Récupère jusqu’à 3 PV par attaque qui vous blesse. Il rejoint la plus forte attaque voisine libre. Le feu bloque le vol et le déplacement ce tour.',
  Assassin:
    'Se rapproche après les actions. Sur un siège voisin, son attaque gagne 3 dégâts.',
  Archer:
    'Cherche à s’éloigner. À trois sièges ou plus, son attaque gagne 3 dégâts.',
  Nécromancien:
    'Rappelle une fois un allié tombé avec 7 PV. Éliminez le Nécromancien en premier.',
  Mimique:
    'Copie votre sort du tour précédent si c’est un sort offensif compatible avec son attaque. Sinon, sa dalle active lui donne 3 de garde en plus. La copie expire en un tour.',
  Parasite:
    'À la fin de chaque tour pair, éteint une attaque libre pour un tour. La recherche commence juste après votre siège, dans le sens horaire.',
  Colosse:
    'Son armure absorbe 8 dégâts au total. Un marteau ou une percée la détruit avant les dégâts.',
}
export const hunts = [
  {
    name: 'Le festin',
    desc: 'Le Vampire vole vos PV et cherche une attaque voisine. Le feu bloque les deux.',
    mode: 0,
    realm: 0,
    life: 25,
    foes: [['Vampire', 0, 35]],
  },
  {
    name: 'Le dernier rite',
    desc: 'Le Nécromancien rappelle un allié tombé. Lequel des deux éliminerez-vous en premier ?',
    mode: 1,
    realm: 0,
    life: 27,
    foes: [
      ['Nécromancien', 7, 20],
      ['Squelette', 1, 17],
    ],
  },
  {
    name: 'Le reflet',
    desc: 'La Mimique copie votre sort au tour suivant. Le Parasite menace la meilleure attaque libre près de vous les tours pairs.',
    mode: 1,
    realm: 4,
    life: 28,
    foes: [
      ['Mimique', 7, 20],
      ['Parasite', 1, 21],
    ],
  },
  {
    name: 'Le bastion',
    desc: 'Le Colosse avance sous les tirs de l’Archer. Un marteau ou une percée brise son armure.',
    mode: 2,
    realm: 1,
    life: 30,
    foes: [
      ['Colosse', 7, 25],
      ['Archer', 1, 18],
    ],
  },
  {
    name: 'Le cadran volé',
    desc: 'Le Mage réduit la rune au silence les tours impairs. L’Horloger tourne la roue les tours pairs. Une dalle inactive les en empêche.',
    mode: 1,
    realm: 5,
    life: 27,
    foes: [
      ['Mage', 7, 19],
      ['Horloger', 1, 22],
    ],
  },
]
const pairs = {
  coals: ['Colosse', 'Vagabond'],
  stars: ['Vampire', 'Parasite'],
  twins: ['Mimique', 'Mimique'],
  moon: ['Parasite', 'Vagabond'],
  elite: ['Nécromancien', 'Archer'],
  blades: ['Assassin', 'Vampire'],
}
const depths = [
  ['Nécromancien', 'Squelette'],
  ['Colosse', 'Archer'],
  ['Vampire', 'Parasite'],
  ['Parasite', 'Archer'],
  ['Mimique', 'Assassin'],
  ['Colosse', 'Mimique'],
]
export function roster(site) {
  return pairs[site] || (/^abyss/.test(site) ? depths[+site[5]] : null)
}
export function awaken(s, index) {
  s.instinct = true
  const hunt = hunts[index - 4]
  if (hunt) {
    s.duel = index
    s.realm = hunt.realm
    s.limit = [5, 6, 6, 7, 6][index - 4]
    s.units[0].hp = s.units[0].max = hunt.life
    hunt.foes.forEach(([name, slot, hp], i) =>
      Object.assign(s.units[i + 1], { name, slot, hp, max: hp }),
    )
  }
  roster(s.trip)?.forEach((name, i) => (s.units[i + 1].name = name))
  for (const u of s.units) if (u.name === 'Colosse') u.armor = 8
  return s
}
export function traitText(name, tactics = false) {
  const trait = (tactics === true && tacticsGuide[name]) || traits[name]
  return trait ? '<p class="trait"><b>' + name + '</b> · ' + trait + '</p>' : ''
}
const gap = (a, b) => Math.min((a.slot - b.slot) & 7, (b.slot - a.slot) & 7)
export function advantage(u, hero) {
  const n = gap(u, hero)
  return (u.name === 'Assassin' && n === 1) || (u.name === 'Archer' && n >= 3)
}
export function intention(s, i, next, event) {
  if (!s.instinct || !i) return ''
  const u = s.units[i],
    v = next.units[i]
  if (!v.hp) return ''
  if (!u.hp) return 'Rappel · ' + v.hp + ' PV'
  if (!u.rose && v.rose) return 'Se relève · ' + v.hp + ' PV'
  if (s.tactics === true) {
    const summary = forecastTrait(s, i, next, event)
    if (summary) return summary
  }
  if (u.name === 'Squelette') return u.rose ? '' : 'Retour · 5 PV'
  if (u.name === 'Vampire')
    return event?.drained
      ? 'Vol de vie +' + event.drained
      : next.scorched
        ? 'Feu · immobilisé'
        : 'Vol de vie · 3 max'
  if (['Archer', 'Assassin'].includes(u.name))
    return event?.boost
      ? '+3 dégâts'
      : u.name === 'Archer'
        ? 'Bonus à distance'
        : 'Bonus au contact'
  if (u.name === 'Nécromancien')
    return !u.ritual && v.ritual
      ? 'Rappel · 7 PV'
      : u.ritual
        ? ''
        : 'Rappel disponible'
  if (u.name === 'Colosse')
    return u.armor
      ? 'Armure ' + u.armor + (u.armor !== v.armor ? ' → ' + v.armor : '')
      : 'Armure brisée'
  if (u.name === 'Mimique')
    return event?.paused
      ? 'Copie inactive'
      : event?.copy != null
        ? 'Copie · ' + spells[event.copy].name
        : s.echo != null && !event?.paused
          ? 'Copie · garde +3'
          : next.echo != null
            ? 'Mémorise ' + spells[next.echo].name
            : 'Attend un sort'
  if (u.name === 'Parasite')
    return next.rot != null
      ? 'Éteint ' + cards[next.rot].name
      : 'Corruption · tours pairs'
  return ''
}

// Les deux camps partagent le calcul des enchantements offensifs. Une copie
// n'a ni grimoire ni passif et ne peut pas produire une seconde copie.
export function imitate(s, next, index, card, parts) {
  const id = s.echo
  if (id == null) return card
  const u = next.units[index]
  const mirror = {
    ...s,
    units: [u, next.units[0]],
    origin: s.units[index].originSlot ?? u.slot,
    spell: id,
    book: null,
    passives: [],
    heroClass: -1,
    noAffinity: true,
  }
  if (
    card.kind === 'attack' &&
    spells[id].attackSpell &&
    usable(mirror, id, 1)
  ) {
    parts.push('Copie')
    u.copied = id
    return casting(mirror, mirror, 1).modify(card, 0, parts)
  }
  parts.push('Copie défensive')
  return {
    ...card,
    selfGuard:
      (card.selfGuard ||
        card.guard ||
        (card.kind === 'guard' ? card.value : 0)) + 3,
  }
}

export function recall(s, units, parts) {
  for (const [i, u] of units.entries()) {
    if (!i || u.hp || !s.units[i].hp) continue
    if (u.name === 'Squelette' && !u.rose && !u.shattered) {
      u.rose = true
      u.hp = Math.min(5, u.max)
    } else {
      const caster = units.find(
        (v) => v.name === 'Nécromancien' && v.hp && !v.ritual,
      )
      if (!caster) continue
      caster.ritual = true
      u.hp = Math.min(7, u.max)
    }
    u.stunned = true
    delete u.wet
    parts.push(u.name + ' revient · ' + u.hp + ' PV')
  }
}
export function corrupt(next, notes) {
  if (!next.units.some((u) => u.hp && u.name === 'Parasite')) return
  for (let d = 1; d < 8; d++) {
    const slot = (next.units[0].slot + d) % 8
    const id = next.ids[slot]
    if (
      cards[id].kind !== 'attack' ||
      next.spent.includes(id) ||
      next.units.some((u) => u.hp && u.slot === slot)
    )
      continue
    next.spent.push(id)
    next.rot = id
    notes.push('Corruption · ' + cards[id].name)
    return
  }
}
