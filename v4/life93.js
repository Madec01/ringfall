import { active } from './company90.js'
import { land, supplies, capacity, sleep } from './travel76.js'
export const talents = [
  ['Force', 'Brise-armure', '+1 dégât de Lame ou de Marteau.'],
  ['Dextérité', 'Éclaireur', '+1 dégât de tir ou après un déplacement.'],
  ['Intelligence', 'Arcaniste', '+1 sur une attaque accompagnée d’un sort.'],
  ['Endurance', 'Bastion', '+3 PV maximum et +3 PV immédiats.'],
]
export const bonds = {
  maelle: [
    'Le serment du guet',
    'Remporter deux combats ensemble',
    2,
    'Dernier rempart',
    '5 de garde ce tour',
    'La cloche sonnait quand le pont a cédé. Je n’ai pas oublié les gens de l’autre rive.',
    'On retournera les chercher.',
    'Je monterai la garde avec toi.',
    'Le guet a deux nouvelles recrues. Toi et moi.',
  ],
  ysee: [
    'Les chemins oubliés',
    'Traverser trois terrains différents ensemble',
    3,
    'Pas du vent',
    '1 PM supplémentaire',
    'Les cartes du guet s’arrêtent au marais. Ma sœur dessinait les sentiers au-delà.',
    'Montre-moi ses cartes.',
    'Trouvons ces sentiers.',
    'Ces trois tracés… c’est bien son écriture. Elle a traversé !',
  ],
  nox: [
    'Le prix de la lumière',
    'Récupérer 6 PV grâce à Nox après les victoires',
    6,
    'Source vive',
    'Récupérer jusqu’à 5 PV',
    'Les geôliers voulaient faire de ma lanterne une arme. Il faut une main ferme pour guérir.',
    'Je te fais confiance.',
    'Apprends-moi à soigner.',
    'Regarde la flamme. Elle ne tremble plus.',
  ],
}
export function life(w) {
  return (w.life93 ??= { xp: 0, levels: [], friends: {} })
}
export const pending = (w) =>
  Math.min(8, Math.floor((w.life93?.xp || 0) / 10)) -
  (w.life93?.levels.length || 0)
export function paths(w) {
  const l = w.life93?.levels || []
  return [0, 1, 2, 3]
    .filter((i) => i !== (l.length + (w.seed >>> 0)) % 4)
    .sort((a, b) => count(w, a) - count(w, b))
}
export const count = (w, i) =>
  w.life93?.levels.filter((n) => n === i).length || 0
export function learn(w, i) {
  if (w.run || w.fight || pending(w) <= 0 || !paths(w).includes(i)) return false
  life(w).levels.push(i)
  if (i === 3) w.hp += 3
  return true
}
export function friend(w, id = active(w)) {
  const all = life(w).friends
  return (all[id] ??= { progress: 0, terrain: [] })
}
export const bond = (f) =>
  Number(f.progress > 0) + Number(f.answer != null) + Number(!!f.done)
export function talk(w, i) {
  const id = active(w)
  if (!id || w.run || w.fight) return false
  const f = friend(w)
  if (i === 2 && !f.done && f.answer != null && f.progress >= bonds[id][2])
    f.done = true
  else if ((i === 0 || i === 1) && f.answer == null) f.answer = i
  else return false
  return true
}
export function trail(w, taken) {
  if (active(w) !== 'ysee' || !taken.length) return
  const f = friend(w)
  f.terrain = [
    ...new Set([...f.terrain, ...taken.map((i) => land(w.cells[i]))]),
  ]
  f.progress = f.terrain.length
}
export function victory(w, hp, hero) {
  const l = life(w),
    id = active(w)
  l.xp += hero ? 20 : 10
  if (id === 'maelle') friend(w).progress++
  if (id === 'nox') friend(w).progress += Math.min(3, Math.max(0, hp))
  return (
    (hero ? 20 : 10) +
    (w.k97 ? ' points d’entraînement' : ' XP d’aventure') +
    (pending(w) > 0
      ? w.k97
        ? ' · Talent au camp'
        : ' · Niveau disponible au camp'
      : '')
  )
}
export function roadBonus(s, c, family) {
  const a = s.ash
  if (!a?.skills || c.kind !== 'attack') return 0
  const [str, dex, int] = a.skills
  return (
    (['Marteau', 'Lame'].includes(family) ? str : 0) +
    (family === 'Arc' || s.units[0].slot !== s.origin ? dex : 0) +
    (s.spell != null ? int : 0) +
    (s.turn === 1 ? a.edge || 0 : 0)
  )
}
export function summon(s) {
  const id = s.ash?.ally90?.id
  if (!id || s.called93 || s.result) return null
  const units = s.units.map((u) => ({ ...u })),
    hero = units[0]
  if (id === 'nox') {
    if (hero.hp >= hero.max) return null
    hero.hp = Math.min(hero.max, hero.hp + (s.ash.trusted ? 7 : 5))
  }
  return {
    ...s,
    units,
    called93: s.turn,
    points: s.points + (id === 'ysee' ? (s.ash.trusted ? 2 : 1) : 0),
  }
}
export const nights = [
  [
    'Les pas sous la pluie',
    'Un messager égaré demande une escorte.',
    'Guider le messager · +4 or',
    4,
  ],
  [
    'Le chariot brisé',
    'Une roue grince au bord de la piste.',
    'Aider la caravane · +1 provision',
    0,
  ],
  [
    'Les braises bleues',
    'La lueur révèle une pierre à aiguiser.',
    'Affûter la lame · +2 à l’attaque au tour 1',
    -1,
  ],
]
export const tonight = (w) =>
  nights[((w.seed >>> 0) + w.day + w.pos) % nights.length]
export function rest(w, max, choice) {
  if (w.fight || w.run || !['quiet', 'watch', 'meal'].includes(choice))
    return ''
  const event = tonight(w),
    menu = choice === 'meal',
    watch = choice === 'watch'
  if (menu && supplies(w) < 2) return ''
  if (watch && event[3] === -1 && w.life93?.edge) return ''
  const before = w.hp
  if (!sleep(w, max)) return ''
  if (watch) {
    w.budget -= 2
    if (event[3] > 0) w.gold += event[3]
    else if (event[3] === 0) w.food = Math.min(capacity(w), w.food + 1)
    else life(w).edge = 2
  }
  if (menu) {
    w.food--
    w.hp = Math.min(max, w.hp + 6)
  }
  return (
    'Jour ' +
    w.day +
    ' · +' +
    (w.hp - before) +
    ' PV · ' +
    w.budget +
    ' h' +
    (watch ? ' · ' + event[2].split(' · ')[1] : '')
  )
}
export function sharpen(w) {
  if (w.run || w.fight || !(w.gold >= 2) || w.life93?.edge) return false
  w.gold -= 2
  life(w).edge = 2
  return true
}
export function prepare(w, id, deck) {
  if (w.fight || w.run || !deck.includes(id)) return false
  life(w).spell = id
  return true
}
export function opening(w, base) {
  const l = w.life93
  base.ash.skills = talents.map((_, i) => count(w, i))
  if (!l) return
  base.ash.trusted = !!l.friends[active(w)]?.done
  base.ash.edge = l.edge || 0
  const id = l.spell,
    b = base.book
  const i = b.draw.indexOf(id)
  if (i >= 0) [b.hand[0], b.draw[i]] = [id, b.hand[0]]
  delete l.spell
  delete l.edge
}
