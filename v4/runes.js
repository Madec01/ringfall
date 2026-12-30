// Les positions dans ce catalogue sont les identifiants persistants de la forge.
// Un effet de plateau voyage avec la règle, jamais avec l'inventaire adverse.
const stones = [
  [
    'Braise',
    '#ff8552',
    'M23 4Q27 14 16 22L15 15Q0 34 24 44Q46 37 34 16L31 23ZM24 44Q13 38 24 26Q35 38 24 44',
    'La première forge brûle encore.',
  ],
  [
    'Bastion',
    '#8ed8ff',
    'M7 11L24 5L41 11V23Q40 36 24 44Q8 36 7 23ZM16 31V17H32V31M13 18H35M24 18V32',
    'Les murs se souviennent des assauts.',
  ],
  [
    'Marée',
    '#65f1ed',
    'M24 4Q-4 36 24 43Q52 36 24 4ZM10 28Q18 22 24 28T38 28M15 34Q22 30 26 34T35 34',
    'La mer reprend chaque larme.',
    1,
  ],
  [
    'Acier',
    '#ffd59b',
    'M19 26V11L24 4L29 11V26L24 31ZM13 25L24 32L35 25M24 32V42M20 42H28',
    'Le fil tranche le doute.',
  ],
  [
    'Archer',
    '#b2f48e',
    'M5 43L41 7L31 8M41 7L40 17M10 10Q32 17 38 38L10 10M5 34L14 43',
    'Sa cible est déjà tombée.',
  ],
  [
    'Enclume',
    '#ffb47c',
    'M8 11L30 5L39 18L15 25ZM24 24L33 41L26 44L18 25M7 33L14 36M11 42L16 39',
    'Un choc fend la montagne.',
    1,
  ],
  [
    'Ronce',
    '#cbf780',
    'M24 43Q5 26 18 5L24 16L30 5Q43 26 24 43ZM24 22V42M15 27L6 19M33 27L42 19',
    'Les racines défendent la cité.',
  ],
  [
    'Pèlerin',
    '#ffdfa0',
    'M8 22L24 5L40 22M8 34L24 17L40 34M16 42L24 33L32 42',
    'Chaque pas efface une peur.',
  ],
  [
    'Givre',
    '#8fdfff',
    'M24 4V44M7 14L41 34M7 34L41 14M17 8L24 14L31 8M17 40L24 34L31 40M9 22L15 19L14 11M39 26L33 29L34 37',
    'Le vent sculpte les lames.',
    1,
  ],
  [
    'Nocturne',
    '#c89fff',
    'M31 5A20 20 0 1 0 42 32Q12 38 31 5ZM36 10V24M29 17H43',
    'Sous la lune dort une seconde vie.',
  ],
  [
    'Silex',
    '#ffb879',
    'M10 37L15 20L30 10L37 29L24 41ZM15 20L26 26L30 10M26 26L24 41M9 7L14 13M21 5V10M5 17L10 18',
    'Une étincelle attend sous la pierre.',
  ],
  [
    'Aurore',
    '#ffe585',
    'M5 32H43M11 39H37M13 31A11 11 0 0 1 35 31M24 4V14M6 13L13 19M42 13L35 19',
    'Le jour éclaire les disparus.',
  ],
  [
    'Veille',
    '#e9a1ff',
    'M4 23Q24 1 44 23Q24 45 4 23M24 16L30 23L24 30L18 23ZM24 5V10M24 36V43',
    'Ses paupières ont rouillé.',
  ],
  [
    'Faucon',
    '#fbe295',
    'M24 42L5 12L19 17L24 7L29 17L43 12ZM12 22L24 27L36 22M24 27V42',
    'Rien n’échappe aux hautes tours.',
  ],
  [
    'Tempête',
    '#b6a2ff',
    'M28 4L9 27H22L18 44L39 19H26ZM7 9L12 14M36 34L41 39',
    'Le ciel possède mille griffes.',
  ],
  [
    'Vampire',
    '#ff7686',
    'M6 9L24 17L42 9L34 34L30 20L24 25L18 20L14 34ZM24 29Q15 43 24 43Q33 43 24 29',
    'Le sang se paie en sang.',
  ],
  [
    'Miroir',
    '#94fdfe',
    'M24 4L39 18L24 34L9 18ZM24 34V44M16 44H32M17 21L26 12M23 24L30 17',
    'Chaque coup a deux visages.',
    1,
  ],
  [
    'Prédateur',
    '#ff9860',
    'M9 6L20 21L13 39M20 6L31 21L24 42M32 6L41 21L34 37',
    'Le chasseur flaire la blessure.',
  ],
  [
    'Gravité',
    '#d891ff',
    'M5 8L19 22M6 21L19 22L18 9M43 40L29 26M42 27L29 26L30 39M9 39L39 9',
    'Les astres tombent aussi.',
    1,
  ],
  [
    'Forge',
    '#ffae59',
    'M4 15H44L34 24H16L11 20ZM19 25L13 36H35L29 25M24 11V4M15 11L10 6M33 11L38 6',
    'Le métal conserve les promesses.',
  ],
  [
    'Sablier',
    '#ffd681',
    'M11 5H37M11 43H37M14 5V12L34 36V43M34 5V12L14 36V43M17 11H31M18 37L24 31L30 37',
    'Trois grains arrêtent une guerre.',
  ],
  [
    'Nectar',
    '#a1ffc0',
    'M14 5H34M18 5V16L8 34L12 42H36L40 34L30 16V5M13 26H35M20 34H28M24 30V38',
    'Un flacon garde le printemps.',
  ],
  [
    'Harmonie',
    '#a6f7fa',
    'M24 6L40 23L24 42L8 23ZM5 23H43M24 6V42M15 15L33 33M15 33L33 15',
    'Huit notes pour une couronne.',
    1,
  ],
  [
    'Boussole',
    '#cce590',
    'M24 5L29 19L43 24L29 29L24 43L19 29L5 24L19 19ZM24 16V32M16 24H32',
    'Les pôles se reconnaissent.',
  ],
  [
    'Chaos',
    '#ef98ff',
    'M8 8L40 40M8 40L40 8M24 4V44M4 24H44M9 17L8 8L17 9M31 39L40 40L39 31M18 9L24 4L30 9',
    'Le hasard grave ses propres lois.',
    1,
  ],
  [
    'Écho',
    '#9bf4ff',
    'M5 15V33M12 9Q30 24 12 39M21 6Q42 24 21 42M33 8Q53 24 33 40',
    'La pierre répète le dernier mot.',
  ],
  [
    'Néant',
    '#c78afa',
    'M24 4L42 15V33L24 44L6 33V15ZM15 15L33 33M15 33L33 15',
    'Du vide naît une lame.',
    1,
  ],
  [
    'Reliquaire',
    '#ffc474',
    'M12 18H36L40 40H8ZM12 18L24 6L36 18M24 19V39M10 28H38',
    'Un nom pour chaque victoire.',
  ],
  [
    'Convergence',
    '#8ae1ff',
    'M6 7L24 20L42 7L29 24L42 41L24 28L6 41L19 24ZM24 4V13M24 35V44',
    'Au croisement, le destin hésite.',
  ],
  [
    'Bascule',
    '#e2aaff',
    'M24 6V42M12 42H36M6 14H42M10 14L4 29H16ZM38 14L32 29H44Z',
    'Le mécanisme réclame son dû.',
    1,
  ],
  [
    'Exil',
    '#ff9ebc',
    'M14 42V7H34V42M5 42H43M6 24H42L34 17M42 24L34 31',
    'Une porte ne s’ouvre qu’une fois.',
  ],
  [
    'Rupture',
    '#ffc15b',
    'M19 5L26 17L18 25L30 43M12 9L5 29L16 39M33 9L43 23L36 37M28 24H39',
    'Les failles sont des passages.',
    1,
  ],
  [
    'Phénix',
    '#ff8a43',
    'M24 43L16 27L7 22L3 9L19 18L24 4L29 18L45 9L41 22L32 27ZM24 21V40M7 30L14 37M41 30L34 37',
    'Les cendres ont des ailes.',
  ],
  [
    'Éternité',
    '#ffde76',
    'M24 24C-3 -11 -3 59 24 24C51 -11 51 59 24 24M17 10L24 4L31 10M17 38L24 44L31 38',
    'La roue oublie un instant.',
  ],
  [
    'Dragon',
    '#eb98ef',
    'M6 5L19 12L30 8L43 5L36 19L41 31L24 44L7 31L12 19ZM12 21L20 26M36 21L28 26M20 34H28',
    'Les écailles chantent sous les sorts.',
  ],
  [
    'Astrolabe',
    '#ffe689',
    'M24 4V44M4 24H44M24 12A12 12 0 1 1 23.99 12M10 38L38 10M10 10L38 38M24 18L30 24L24 30L18 24Z',
    'L’heure exacte appartient aux dieux.',
    1,
  ],
]
export const runes = stones.map(([name, color, path, quote, shared], id) => ({
  id,
  name,
  color,
  path,
  quote,
  shared: !!shared,
  rank: id < 14 ? 0 : id < 24 ? 1 : id < 32 ? 2 : 3,
  desc: runeDesc(id, 1),
}))
export function runeDesc(id, l = 1) {
  const n = Math.ceil(l / 2)
  return [
    'Feu · +' +
      Math.min(2, l) +
      (l === 1 ? ' dégât.' : ' dégâts.') +
      (l >= 3 ? ' Brûlure −' + (l - 2) + ' PV.' : '') +
      (l === 5 ? ' Sur élimination directe, 2 dégâts aux autres ennemis.' : ''),
    'Boucliers +' + l + ' garde.',
    'Soins +' + l + ' PV.',
    'Taille (lame) +' + l + ' dégâts.',
    'Tir (arc) +' + l + ' dégâts.',
    'Choc (marteau) brise ' + l + ' garde de plus et gagne +' + n + ' dégâts.',
    'Les attaques au contact donnent ' + l + ' garde.',
    'Changer de siège donne ' + l + ' garde sur une dalle active.',
    'Glace +' + l + ' dégâts et +1 garde.',
    'Ombre vole jusqu’à ' + l + ' PV supplémentaires.',
    'Sur une cible huilée ou en feu, +' + l + ' dégâts.',
    'Lumière +' + l + ' dégâts, même sans mort-vivant.',
    'À mi-vie ou moins, +' + l + ' dégâts.',
    'À trois sièges ou plus, +' + l + ' dégâts.',
    'La Foudre inflige aussi ' + l + ' dégâts aux autres adversaires.',
    'Sur une attaque qui blesse, récupère jusqu’à ' +
      n +
      ' PV' +
      (l % 2 === 0 ? ' et gagne 1 garde sur attaque.' : '.'),
    'Bouclier · renvoie jusqu’à ' + l + ' dégâts de plus au premier blocage.',
    'Contre une cible à 75 % de PV ou moins, +' + l + ' dégâts.',
    'Au contact, +' + l + ' dégâts.',
    'Dalles gravées ou surchargées +' + l + ' en attaque, soin ou garde.',
    'Commencez chaque 3ᵉ tour avec 1 PM de plus (maximum 3). Votre dalle active donne alors ' +
      l +
      ' garde.',
    'Une dalle de soin confère aussi ' + (l + 1) + ' garde.',
    'Une dalle qui fait tourner la roue rend ' + l + ' PV.',
    'Face à la cible diamétralement opposée, +' + (l + 1) + ' dégâts.',
    'Au début de chaque tour, une dalle tirée au sort gagne +' +
      (l + 1) +
      ' en attaque, soin ou garde.',
    'Vos ' +
      l +
      ' premières dalles actives restent disponibles au tour suivant, sauf gel.',
    'Chaque repos devient une attaque de ' + (5 + l) + ' dégâts.',
    'Éliminer la cible principale rend ' + (l + 1) + ' PV.',
    'Sur une cible mouillée, marquée, brûlante ou gelée, +' + l + ' dégâts.',
    'Une dalle qui fait tourner la roue accorde ' + (l + 1) + ' garde.',
    'S’il ne vous reste aucun PM, vos attaques traversent la garde et gagnent +' +
      l +
      ' dégâts.',
    'Contre une cible protégée, brise ' + (l + 1) + ' garde avant de frapper.',
    'Une fois par combat, revenez à la vie avec ' + (2 * l + 1) + ' PV.',
    'Annule la première rotation automatique de fin de tour et rend ' +
      l +
      ' PV au héros.',
    'Sur une attaque enchantée par un sort, +' +
      n +
      ' dégâts et +' +
      (1 + Math.floor(l / 2)) +
      ' garde.',
    'Aux tours pairs, les gardes rendent ' +
      l +
      ' PV. Aux tours impairs, les attaques gagnent +' +
      n +
      ' dégâts.',
  ][id]
}
export function initRunes(p) {
  p.runeLevels ??= runes.map((r) => (r.id < 3 ? 1 : 0))
  p.fragments ??= runes.map(() => 0)
  if (p.runeId === undefined) p.runeId = 0
  return p
}
export function equipRune(s, p) {
  initRunes(p)
  const id = p.runeId
  if (runes[id] && p.runeLevels[id]) s.core = { id, level: p.runeLevels[id] }
  else delete s.core
  const b = p.secondRune
  if (s.core && b != null && b !== id && runes[b] && p.runeLevels[b])
    s.partner = { id: b, level: p.runeLevels[b] }
  else delete s.partner
  return s
}
const shared = (s, actor) =>
  s.core &&
  s.coreMode !== 'silence' &&
  ((!s.crystal && runes[s.core.id]?.shared) ||
    s.coreMode === 'copy' ||
    (s.coreMode === 'reverse' ? !!actor : !actor))
const strength = (s) => s.core.level * (s.coreMode === 'overload' ? 2 : 1)
const live = (s) => shared(s, 0)
const chaos = (s, turn) =>
  s.ids[(Math.imul(s.seed + turn, 0x9e3779b9) >>> 22) % 8]
export function runeStart(s) {
  if (s.core?.id === 24 || s.partner?.id === 24) s.chaos = chaos(s, s.turn)
  if (s.core?.id === 7 || s.partner?.id === 7)
    s.lastSlots = s.units.map((u) => u.slot)
  return s
}
export function runeAction(s, next, actor, target, c, family, parts) {
  if (!shared(s, actor)) return c
  const user = next.units[actor],
    victim = next.units[actor ? 0 : target]
  const id = s.core.id,
    l = strength(s),
    n = Math.ceil(l / 2),
    card = s.ids[user.slot]
  const gap = Math.abs(user.slot - victim.slot),
    d = Math.min(gap, 8 - gap)
  const a = c.kind === 'attack',
    g = c.kind === 'guard',
    h = c.kind === 'heal'
  const x = { ...c }
  function add(key, b = l) {
    x[key] = (x[key] || 0) + b
  }
  function guard(b = l) {
    add(a ? 'selfGuard' : g ? 'value' : 'guard', b)
  }
  switch (id) {
    case 0:
      if (a && family === 'Feu') {
        add('value', Math.min(2, s.core.level) * (l / s.core.level))
        if (s.core.level === 5 && !actor) next.runeFire = true
        if (s.core.level >= 3)
          add('burn', (s.core.level - 2) * (l / s.core.level))
      }
      break
    case 1:
      if (g) guard()
      break
    case 2:
      if (h) add('value')
      break
    case 3:
      if (a && family === 'Lame') add('value')
      break
    case 4:
      if (a && family === 'Arc') add('value')
      break
    case 5:
      if (a && family === 'Marteau') {
        add('shatter')
        add('value', n)
      }
      break
    case 6:
      if (a && d === 1) guard()
      break
    case 7:
      if (
        actor
          ? user.slot !== s.lastSlots?.[actor] && s.lastSlots
          : user.slot !== s.origin
      )
        guard()
      break
    case 8:
      if (a && family === 'Glace') {
        add('value')
        guard(1)
      }
      break
    case 9:
      if (a && family === 'Ombre') add('drain')
      break
    case 10:
      if (a && ['oil', 'fire'].includes(victim.mark)) add('value')
      break
    case 11:
      if (a && family === 'Lumière') add('value')
      break
    case 12:
      if (a && user.hp * 2 <= user.max) add('value')
      break
    case 13:
      if (a && d >= 3) add('value')
      break
    case 14:
      if (a && family === 'Foudre' && !actor && s.encounter !== 3) add('splash')
      break
    case 15:
      if (a) {
        add('drain', Math.ceil(s.core.level / 2) * (l / s.core.level))
        if (s.core.level % 2 === 0) guard(l / s.core.level)
      }
      break
    case 16:
      if (g) add('thorns')
      break
    case 17:
      if (a && victim.hp * 4 <= victim.max * 3) add('value')
      break
    case 18:
      if (a && d === 1) add('value')
      break
    case 19:
      if ((a || h || g) && (s.marks?.includes(card) || s.rune === card))
        add('value')
      break
    case 20:
      if (s.turn % 3 === 0) guard()
      break
    case 21:
      if (h) guard(l + 1)
      break
    case 22:
      if (c.steps) add('restore')
      break
    case 23:
      if (a && d === 4) add('value', l + 1)
      break
    case 24:
      if ((a || h || g) && card === s.chaos) add('value', l + 1)
      break
    case 26:
      if (c.kind === 'skip') {
        x.kind = 'attack'
        x.value = 5 + l
      }
      break
    case 28:
      if (a && (victim.mark || victim.wet)) add('value')
      break
    case 29:
      if (c.steps) guard(l + 1)
      break
    case 30:
      if (a && (!s.points || actor)) {
        add('value')
        x.pierce = true
      }
      break
    case 31:
      if (a && victim.shield) add('shatter', l + 1)
      break
    case 34:
      if (a && (actor ? user.copied != null : s.spell != null)) {
        add('value', n)
        guard((1 + Math.floor(s.core.level / 2)) * (l / s.core.level))
      }
      break
    case 35:
      if (g && s.turn % 2 === 0) add('restore')
      else if (a && s.turn % 2) add('value', n)
  }
  if (id === 25) next.echoRune = (next.echoRune || 0) | (1 << actor)
  if (Object.keys(x).some((k) => x[k] !== c[k])) parts.push(runes[id].name)
  return x
}
export function runeAfter(s, next, actor, target, loss, parts) {
  const burst = next.runeFire
  delete next.runeFire
  if (!shared(s, actor) || next.units[target].hp) return
  const user = next.units[actor],
    l = strength(s)
  if (s.core.id === 27 && user.hp) {
    const gain = Math.min(user.max - user.hp, l + 1)
    user.hp += gain
    parts.push('Reliquaire +' + gain + ' PV')
  }
  if (
    s.core.id === 0 &&
    s.core.level === 5 &&
    !actor &&
    s.encounter !== 3 &&
    burst
  ) {
    for (const [i, u] of next.units.entries())
      if (i && i !== target && u.hp) {
        u.hp = Math.max(0, u.hp - 2)
        if (!u.hp) {
          u.shield = 0
          u.owner = null
          delete u.thorns
        }
        parts.push('Explosion · ' + u.name)
      }
  }
}
export function runeRevive(s, next, parts) {
  if (s.core?.id !== 32 || s.coreMode === 'silence') return
  for (const [i, u] of next.units.entries()) {
    if (!shared(s, i) || u.hp || !s.units[i].hp || u.revivedByRune) continue
    u.hp = Math.min(u.max, 2 * strength(s) + 1)
    u.revivedByRune = true
    if (i && s.encounter === 3)
      for (const v of next.units.slice(1)) {
        v.hp = u.hp
        v.revivedByRune = true
      }
    parts.push('Phénix · ' + u.name + ' +' + u.hp + ' PV')
  }
}
export function runeRotation(s, next, steps, notes) {
  if (live(s) && s.core.id === 33 && !s.eternal && steps % 8) {
    next.eternal = true
    const h = next.units[0]
    h.hp = Math.min(h.max, h.hp + strength(s))
    notes.push('Éternité · rotation annulée')
    return 0
  }
  return steps
}
export function runeEnd(s, next, notes) {
  if (!s.core) return
  const id = s.core.id
  if (id === 7) next.lastSlots = s.units.map((u) => u.slot)
  if (id === 24) next.chaos = chaos(s, s.turn + 1)
  if (id === 20 && live(s) && (s.turn + 1) % 3 === 0)
    next.points = Math.min(3, next.points + 1)
  if (id === 25 && next.echoRune) {
    for (let i = 0; i < s.units.length; i++) {
      if (!(next.echoRune & (1 << i))) continue
      const u = next.units[i],
        card = s.ids[s.units[i].slot]
      if (
        (u.echoRuneCount || 0) >= strength(s) ||
        (s.upcoming.turn === s.turn && s.upcoming.ice === card)
      )
        continue
      u.echoRuneCount = (u.echoRuneCount || 0) + 1
      next.spent = next.spent.filter((k) => k !== card)
      notes.push('Écho · ' + u.name + ' · dalle disponible')
    }
    delete next.echoRune
  }
}
export function runeSVG(id, level = 1) {
  const r = runes[id]
  if (!r) return ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none" stroke="${r.color}" stroke-linecap="round" stroke-linejoin="round"><circle cx="36" cy="36" r="34" fill="#17101d" stroke="#997446" stroke-width="2"/><circle cx="36" cy="36" r="30" stroke-width="3" stroke-dasharray="1 4.89" opacity=".65"/><circle cx="36" cy="36" r="26" fill="${r.color}" fill-opacity=".08" stroke-opacity=".5"/><path transform="translate(12 12)" stroke-width="2.4" d="${r.path}"/>${Array.from({ length: level }, (_, i) => '<path fill="' + r.color + '" transform="rotate(' + (i - (level - 1) / 2) * 22 + ' 36 36)" d="M36 2L39 6L36 10L33 6Z"/>').join('')}</svg>`
}
export function fusionCost(p, id) {
  const level = p.runeLevels[id],
    rank = runes[id].rank
  if (level >= 5) return null
  const need = [3, 2, 3, 4, 5][level],
    base = [12, 20, 28, 40][rank],
    available = p.fragments[id]
  return {
    fragments: Math.min(available, need),
    need,
    amber: (level ? 5 * level : 0) + Math.max(0, need - available) * base,
  }
}
export function fuse(p, id) {
  if (!runes[id] || !Number.isInteger(id) || !Number.isFinite(p.amber))
    return false
  const price = fusionCost(p, id)
  if (!price || p.amber < price.amber) return false
  p.amber -= price.amber
  p.fragments[id] -= price.fragments
  p.runeLevels[id]++
  return true
}

// A pair is unordered. The two individual effects are resolved before resonance.
export const pairs = [
  [0, 1, 'Égide ardente', 'Feu · +2 de garde'],
  [1, 2, 'Source sûre', 'Soins · +2 de garde'],
  [0, 10, 'Brasier', 'Feu · +2 dégâts'],
  [2, 14, 'Orage', 'Foudre · +2 dégâts'],
  [5, 8, 'Éclat', 'Glace et choc · brise 3 protections'],
  [9, 15, 'Soif', 'Ombre · drain +2'],
  [7, 17, 'Traque', 'Après un pas · attaque +2'],
  [1, 16, 'Épines', 'Gardes · renvoi +2'],
  [20, 33, 'Pendule', 'Attaque +2 aux tours pairs'],
]
export function pairing(a, b) {
  return pairs.find(([x, y]) => (a === x && b === y) || (a === y && b === x))
}
export function resonate(s, actor, c, family, parts) {
  if (actor || !s.partner || ['silence', 'reverse'].includes(s.coreMode))
    return c
  const p = pairing(s.core.id, s.partner.id)
  if (!p) return c
  const x = { ...c },
    hit = x.kind === 'attack'
  switch (p[2]) {
    case 'Égide ardente':
      if (hit && family === 'Feu') x.selfGuard = (x.selfGuard || 0) + 2
      break
    case 'Source sûre':
      if (x.kind === 'heal') x.guard = (x.guard || 0) + 2
      break
    case 'Brasier':
      if (hit && family === 'Feu') x.value += 2
      break
    case 'Orage':
      if (hit && family === 'Foudre') x.value += 2
      break
    case 'Éclat':
      if (hit && ['Glace', 'Marteau'].includes(family))
        x.shatter = (x.shatter || 0) + 3
      break
    case 'Soif':
      if (hit && family === 'Ombre') x.drain = (x.drain || 0) + 2
      break
    case 'Traque':
      if (hit && s.origin != null && s.units[0].slot !== s.origin) x.value += 2
      break
    case 'Épines':
      if (x.kind === 'guard') x.thorns = (x.thorns || 0) + 2
      break
    case 'Pendule':
      if (hit && !(s.turn % 2)) x.value += 2
      break
  }
  if (Object.keys(x).some((k) => x[k] !== c[k])) parts.push(p[2])
  return x
}
export function stonesOf(s) {
  if (!s.partner) return [s]
  // Braise consumes the once-per-action kill flag before the other rune.
  const other = { ...s, core: s.partner, partner: null }
  return s.partner.id === 0 ? [other, s] : [s, other]
}
