import { visibleRings } from './events.js'
export const phaseRules = [
  'Le Fossoyeur copie votre propriété.',
  'Les attaques de Feu infligent +3 des deux côtés.',
  'La marée recule au lieu d’avancer.',
  'Les combattants gelés perdent 3 de puissance de plus en attaque.',
  'Orion copie votre propriété et accélère.',
  'Le lien change de sens. Action entraîne Propriété, puis Élément, puis Action.',
]
export function cast(s) {
  const [, a, b] = s.units
  if (!s.board && !s.expedition) return
  for (let i of [1, 2]) s.units[i].identity = i
  if (s.boss) {
    s.phase = 1
    b.trait = 'guard'
    return
  }
  if (s.board === 2) {
    a.trait = b.trait = 'twins'
    a.name = 'Flot'
    b.name = 'Reflux'
  } else if (s.board === 3 || s.board === 4) {
    a.trait = 'mirror'
    a.name = 'Miroir'
  } else {
    b.trait = 'guard'
    b.name = 'Gardien'
  }
}
export function reflects(s, i) {
  return (
    !!i &&
    (s.units[i].trait === 'mirror' ||
      (i === 1 && s.phase === 2 && [0, 4].includes(s.board)))
  )
}
export function order(s) {
  const row = visibleRings(s)[0]
  function speed(i) {
    if (!s.units[i].hp) return -1
    if (!s.upcoming) return 0
    const u = s.units[i],
      action = row[u.slot]
    if (action === 'Bouclier') return 6
    if (action === 'Arc') return 5
    if (!i) return 3
    return (i === 1 && s.phase === 2 && s.board === 4) ||
      (u.trait === 'guard' && s.turn % 2 === 0) ||
      (u.trait === 'twins' && u.identity === 1) ||
      (u.trait === 'mirror' && s.turn % 2 === 1)
      ? 4
      : 1
  }
  return [0, 1, 2].sort((a, b) => speed(b) - speed(a))
}
export function exchange(s) {
  return (
    s.units[1].trait === 'twins' &&
    s.units[1].hp &&
    s.units[2].hp &&
    s.turn % 2 === 0
  )
}
export function regroup(s) {
  if (s.phase === 1 && s.units[1].hp > 0 && s.units[1].hp * 2 <= s.units[1].max)
    s.phase = 2
  if (!exchange(s)) return
  const [, a, b] = s.units
  s.units[1] = b
  s.units[2] = a
  a.slot = 1
  b.slot = 7
  for (const u of s.units) if (u.owner > 0) u.owner = 3 - u.owner
  s.target = 3 - s.target
}
export function byIdentity(next, u, i) {
  return u.identity
    ? next.units.find((v) => v.identity === u.identity)
    : next.units[i]
}
export function rule(s, i) {
  const u = s.units[i]
  if (u.trait === 'twins')
    return 'Flot est rapide. Les jumeaux échangent leurs sièges à la fin des tours pairs si tous deux vivent.'
  if (u.trait === 'mirror')
    return 'Copie votre propriété. Rapide aux tours impairs.'
  if (u.trait === 'guard')
    return 'Protège son allié en priorité. Rapide aux tours pairs.'
  if (i === 1 && s.boss)
    return (
      'Phase II dès le tour suivant à 50 % de PV ou moins. ' +
      phaseRules[s.board]
    )
  return ''
}
