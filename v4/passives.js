// Les talismans appartiennent au voyageur, jamais à la carte partagée.
// Les identifiants sont persistés dans le voyage, les textes peuvent évoluer.
const talisman = (icon, name, desc) => ({ icon, name, desc })
import { familyOf } from './magic.js'
export const passives = {
  mirror56: talisman(
    '◈',
    'Miroir du destin',
    'Une fois par combat, échangez votre place avec la cible. Ouvrez votre blason Ultime pour choisir le moment.',
  ),
  clock56: talisman(
    '◷',
    'Pendule immobile',
    'Conservez au moins 2 PM pour gagner 1 élan supplémentaire à la fin du tour.',
  ),
  vow56: talisman(
    '◐',
    'Serment du vide',
    'Vos dalles de repos deviennent des attaques de 7 dégâts qui ignorent la garde.',
  ),
  crown: talisman(
    '♛',
    'Couronne vermeille',
    'Récupérez 1 PV chaque fois que votre coup principal inflige des dégâts aux PV.',
  ),
  anvil: talisman(
    '⚒',
    'Enclume des géants',
    'Vos dalles Marteau infligent aussi 3 dégâts aux autres ennemis.',
  ),
  forbidden: talisman(
    '✵',
    'Pacte interdit',
    'Préparez deux sorts pour 3 PV de plus. Le dernier élément détermine la faiblesse. Les coûts doivent vous laisser au moins 1 PV.',
  ),
  ghostRing: talisman(
    '◌',
    'Anneau spectral',
    'Aux tours pairs, votre dalle reste disponible au tour suivant, sauf en cas de gel.',
  ),
  balm: talisman(
    '✚',
    'Baume d’aube',
    'Récupérez 3 PV au début de chaque combat.',
  ),
  compass: talisman(
    '✥',
    'Boussole',
    '+2 dégâts à la cible principale si elle est en face de vous.',
  ),
  blade: talisman(
    '†',
    'Dague courbe',
    '+2 dégâts à la cible principale si elle est sur un siège voisin.',
  ),
  focus: talisman(
    '◎',
    'Œil calme',
    '+1 dégât à la cible principale si vous gardez au moins 1 PM.',
  ),
  dash: talisman(
    '➶',
    'Éperons',
    '+1 dégât à la cible principale si vous avez changé de siège ce tour.',
  ),
  riposte: talisman(
    '⚔',
    'Contretemps',
    '+3 dégâts à la cible principale au tour suivant une carte de protection.',
  ),
  blood: talisman(
    '♦',
    'Grenat',
    'Si vous attaquez à mi-vie ou moins et blessez la cible principale, récupérez 2 PV.',
  ),
  breaker: talisman(
    '✧',
    'Éclat de silex',
    'Vos attaques non perforantes brisent 3 points de garde supplémentaires avant les dégâts.',
  ),
  furnace: talisman(
    '⚒',
    'Cotte de forge',
    'Jouer une dalle améliorée à la forge vous donne 2 de garde en plus.',
  ),
  mantle: talisman(
    '✶',
    'Ronces',
    'Toute garde positive gagnée renvoie jusqu’à 2 dégâts de plus au premier blocage.',
  ),
  roots: talisman(
    '♣',
    'Lierre',
    'Jouer une carte de protection vous rend 2 PV.',
  ),
  salve: talisman(
    '❖',
    'Vase sacré',
    'Les PV excédentaires de vos cartes de soin deviennent de la garde, jusqu’à 4.',
  ),
  music: talisman(
    '♫',
    'Carillon',
    'Jouer une carte avec une rotation vous donne 2 de garde en plus.',
  ),
  shadow: talisman(
    '◐',
    'Voile',
    'Gagnez 3 de garde sur une dalle éteinte ou en jouant Éclipse.',
  ),
  echo: talisman(
    '↻',
    'Écho',
    'Votre première carte d’attaque reste active au tour suivant, sauf en cas de gel.',
  ),
  armor: talisman(
    '⟐',
    'Plastron',
    'La première attaque ennemie du combat perd 3 dégâts avant les protections.',
  ),
  dawn: talisman(
    '☼',
    'Sablier brisé',
    'Commencez chaque 3ᵉ tour avec 1 PM supplémentaire.',
  ),
  prism: talisman(
    '✴',
    'Diffraction',
    'Vos attaques de zone infligent 2 dégâts supplémentaires à la cible secondaire.',
  ),
  hunter: talisman(
    '♜',
    'Trophée',
    'Si votre attaque tue sa cible principale, récupérez 3 PV.',
  ),
  crescent: talisman(
    '☾',
    'Lune noire',
    '+2 dégâts à la cible principale si sa dalle est éteinte.',
  ),
}

export function prepare(s) {
  if (!s.passives?.length) return s
  const hero = s.units[0]
  s.origin = hero.slot
  if (s.passives.includes('balm')) hero.hp = Math.min(hero.max, hero.hp + 3)
  return s
}

// Les appels modifient seulement la copie de résolution. Une prévision ou
// une annulation ne peut donc pas consommer un bonus à usage unique.
export function triggers(s, next) {
  const has = (id) => s.passives.includes(id)
  const [hero] = next.units
  next.origin = hero.slot
  if (has('riposte')) next.counter = false
  if (has('dawn') && (s.turn + 1) % 3 === 0) next.points++
  let wounded = false
  let echo = null
  function modify(c, actor, target, card, parts) {
    const active = (id, condition = true) => {
      if (!condition || !has(id)) return false
      parts.push(passives[id].name)
      return true
    }
    const play = { ...c }
    if (actor) {
      if (c.kind === 'attack' && !s.armorSpent && active('armor')) {
        next.armorSpent = true
        play.value = Math.max(0, c.value - 3)
      }
      return play
    }
    if (
      active(
        'anvil',
        c.kind === 'attack' &&
          familyOf(card) === 'Marteau' &&
          !s.boss &&
          next.units.some((u, i) => i && i !== target && u.hp),
      )
    )
      play.splash = (play.splash || 0) + 3
    let guard = 0
    if (active('furnace', s.marks?.includes(card) === true)) guard += 2
    if (active('music', !!c.steps)) guard += 2
    if (active('shadow', c.kind === 'skip')) guard += 3
    if (c.kind === 'heal') {
      const overflow = Math.min(4, Math.max(0, c.value + hero.hp - hero.max))
      if (active('salve', overflow > 0)) guard += overflow
    }
    if (c.kind === 'guard') {
      if (has('riposte')) next.counter = true
      if (active('roots', hero.hp < hero.max)) play.restore = 2
    }
    if (c.kind === 'attack') {
      const victim = next.units[target]
      const gap = Math.abs(hero.slot - victim.slot)
      if (active('compass', gap === 4)) play.value += 2
      if (active('blade', gap === 1 || gap === 7)) play.value += 2
      if (active('focus', s.points > 0)) play.value++
      if (active('dash', s.origin != null && hero.slot !== s.origin))
        play.value++
      if (active('riposte', !!s.counter)) play.value += 3
      if (active('crescent', s.spent.includes(s.ids[victim.slot])))
        play.value += 2
      if (
        active(
          'breaker',
          !c.pierce &&
            (victim.shield > 0 ||
              (!!c.splash &&
                s.encounter !== 3 &&
                next.units.some((u, i) => i && u.hp && u.shield > 0))),
        )
      )
        play.shatter = (c.shatter || 0) + 3
      if (
        active(
          'prism',
          !!c.splash &&
            s.encounter !== 3 &&
            next.units.some((u, i) => i && i !== target && u.hp),
        )
      )
        play.splash += 2
      if (!s.echoSpent && has('echo')) {
        next.echoSpent = true
        echo = card
      }
      wounded = hero.hp * 2 <= hero.max
    }
    if (c.kind === 'guard') play.value += guard
    else if (c.kind === 'attack') play.selfGuard = (c.selfGuard || 0) + guard
    else play.guard = (c.guard || 0) + guard
    if (
      active('mantle', !!(play.guard || play.selfGuard || c.kind === 'guard'))
    )
      play.thorns = (play.thorns || 0) + 2
    return play
  }
  function recover(target, loss, heal, parts) {
    if (!loss || !hero.hp) return
    if (has('crown')) {
      parts.push(passives.crown.name)
      heal(1)
    }
    if (wounded && has('blood')) {
      parts.push(passives.blood.name)
      heal(2)
    }
    if (!next.units[target].hp && has('hunter')) {
      parts.push(passives.hunter.name)
      heal(3)
    }
  }
  function recharge(upcoming, notes) {
    if (has('ghostRing') && s.turn % 2 === 0) {
      const id = s.ids[s.units[0].slot]
      if (!(s.turn === upcoming.turn && upcoming.ice === id)) {
        next.spent = next.spent.filter((k) => k !== id)
        notes.push('Anneau spectral · dalle disponible')
      }
    }
    if (echo === null || (s.turn === upcoming.turn && upcoming.ice === echo))
      return
    next.spent = next.spent.filter((id) => id !== echo)
    notes.push('Écho · attaque disponible')
  }
  function rest(parts) {
    if (!has('shadow')) return
    hero.shield = 3
    hero.owner = 0
    parts.push(passives.shadow.name, '+3 garde')
    if (has('mantle')) {
      hero.thorns = 2
      parts.push(passives.mantle.name)
    }
  }
  return { modify, recover, recharge, rest }
}
