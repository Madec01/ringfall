import { resonance } from './contact81.js'
import { familyOf, spells } from './magic.js'

export const secondAct = (s) =>
  !!(s && !s.result && (s.inner || s.enraged || s.lastStand))
// A low-health Assassin should not start every duel in the final crescendo.
export function tension(s, resolving = false) {
  if (!s || s.result) return 0
  const hero = s.units[0]
  if (secondAct(s) || hero.hp <= hero.max * 0.32 || s.limit - s.turn <= 1)
    return 4
  const foes = s.units.slice(1).filter((u) => u.hp)
  const pressure =
    s.boss ||
    s.encounter === 3 ||
    foes.length >= 3 ||
    hero.hp <= hero.max * 0.58
  return Math.min(
    4,
    (pressure ? 3 : s.turn >= 4 || foes.length > 1 ? 2 : 1) +
      (resolving ? 1 : 0),
  )
}

// Start slightly before the transient. Keep the low body and the metallic
// attack separate so a parry or a weakness can be heard over the weapon.
const sounds = {
  clack: [3.708, 0.31, 0.36],
  wood: [19.844, 0.41, 0.69],
  rock: [20.432, 0.42, 0.71],
  weight: [21.167, 0.66, 0.54],
  gravel: [21.895, 0.93, 0.49],
  leather: [1.103, 0.28, 1.08],
  hiss: [10.426, 1.1, 0.81],
  string: [8.329, 0.24, 1.51],
  hinge: [4.255, 0.29, 0.88],
  steel: [13.094, 0.93, 0.56],
  rim: [14.767, 0.85, 0.58],
  blade: [16.339, 0.83, 0.57],
}
// Secondary transients from the same foley bank. Keep the two layers
// below the primary weapon hit, especially for multi-target spells.
const accents = {
  shock: [
    ['clack', 1.83, 0.112],
    ['steel', 1.57, 0.156],
  ],
  shatter: [
    ['rim', 1.88, 0.085],
    ['gravel', 1.67, 0.147],
  ],
  explode: [
    ['weight', 0.64, 0.092],
    ['rock', 0.71, 0.155],
  ],
  toxic: [
    ['gravel', 0.82, 0.11],
    ['hiss', 1.48, 0.21],
  ],
  reflect: [
    ['rim', 0.86, 0.091],
    ['rim', 1.36, 0.18],
  ],
  leech: [
    ['leather', 0.58, 0.11],
    ['hiss', 0.69, 0.2],
  ],
  purify: [
    ['steel', 1.09, 0.088],
    ['blade', 1.61, 0.192],
  ],
  thermal: [
    ['hiss', 1.25, 0.085],
    ['hinge', 1.88, 0.178],
  ],
}
const crests = [
  ['rim', 0.71, 'steel', 1.21],
  ['blade', 1.42, 'blade', 1.86],
  ['hiss', 1.27, 'rock', 1.62],
  ['hinge', 0.87, 'clack', 1.44],
  ['weight', 0.68, 'hiss', 0.63],
]
export function strike(hit, s, e, c, duration) {
  const burst = duration < 100
  const play = (name, speed = 1, delay = 0, level = 1) => {
    if (burst && delay) return
    const [offset, length, volume] = sounds[name]
    hit(
      offset,
      burst ? Math.min(0.22, length) : length,
      volume * level * (burst ? 0.45 : 1),
      speed,
      delay,
    )
  }
  if (e.paused) return play('hinge', 0.76, 0, 0.54)
  if (e.blast) {
    play('weight', 0.76)
    play('gravel', 1.31, 0.04)
    return
  }
  const tag =
    spells[e.copy]?.tag ||
    e.family ||
    (!e.actor && spells[s.spell]?.tag) ||
    familyOf(c)
  const blocked = /bloqués/.test(e.label)
  const broken = /−\d+ garde|Armure brisée/.test(e.label)
  const weak = e.label.includes('Faiblesse')
  switch (tag) {
    case 'Arc':
      play('string', 1.1)
      play('leather', 1.67, 0.028)
      play('wood', 1.37, 0.102)
      break
    case 'Terre':
    case 'Marteau':
      play('rock', 0.84)
      play('weight', 0.76, 0.018)
      play('rim', 0.55, 0.045, 0.58)
      break
    case 'Percée':
      play('blade', 1.3)
      play('clack', 0.85, 0.052)
      break
    case 'Feu':
      play('wood', 0.84)
      play('gravel', 1.21, 0.015)
      play('hiss', 0.69, 0.035)
      break
    case 'Eau':
      play('gravel', 1.52)
      play('leather', 0.54, 0.065)
      break
    case 'Glace':
      play('rim', 1.45)
      play('hinge', 1.86, 0.059)
      play('steel', 1.7, 0.1, 0.4)
      break
    case 'Poison':
      play('hiss', 1.42)
      play('leather', 0.64, 0.035, 0.42)
      play('hinge', 0.55, 0.108, 0.36)
      break
    case 'Foudre':
      play('hiss', 2.67, 0.012, 0.52)
      play('steel', 1.98, 0.048, 0.36)
      play('clack', 1.52)
      play('clack', 1.09, 0.06)
      play('weight', 0.72, 0.082)
      break
    case 'Ombre':
      play('hiss', 0.48)
      play('wood', 0.64, 0.01)
      break
    case 'Lumière':
      play('blade', 1.29)
      play('hiss', 1.54, 0.06)
      break
    case 'Garde':
      play('rock', 0.91)
      play('rim', 0.76, 0.058)
      break
    case 'Soin':
      play('hiss', 0.89)
      play('hiss', 1.32, 0.14, 0.67)
      break
    case 'Rouage':
      play('hinge', 0.83)
      play('clack', 1.11, 0.12)
      break
    case 'Repos':
      play('leather', 0.7)
      break
    default:
      play(Math.random() < 0.5 ? 'steel' : 'blade', blocked ? 0.79 : 0.96)
      play('wood', 1.21, 0.023, 0.82)
  }
  if (/Deuxième frappe/.test(e.label))
    play('weight', 1.25, duration * 0.00034, 0.84)
  if (e.drained || e.label.includes('revient')) play('hiss', 0.53, 0.125, 0.79)
  if (resonance(e)) {
    play('rim', 1.33, 0.059, 0.43)
    play('steel', 1.87, 0.153, 0.31)
  }
  if (broken) {
    play('wood', 0.66, 0.018, 0.54)
    play('rim', 1.19, 0.07)
    play('gravel', 1.51, 0.13)
  } else if (blocked) play('rim', 0.65, 0.044)
  if (crests[e.ultimate]) {
    const [a, rate, b, echo] = crests[e.ultimate]
    play(a, rate, 0.033, 0.59)
    if (!accents[e.reaction]) play(b, echo, 0.146, 0.58)
  }
  if (accents[e.reaction]) {
    for (const [name, rate, delay] of accents[e.reaction])
      play(name, rate, delay, 0.69)
  } else if (weak || e.label.includes('Décharge')) {
    play('steel', 1.34, 0.079, 0.72)
    play('rock', 0.89, 0.049, 0.79)
  }
}
