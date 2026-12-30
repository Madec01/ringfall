export const suits = [
  { name: 'Veille du guet', pieces: [1, 6], bonus: '4 PV max.', max: 4 },
  { name: 'Lisière', pieces: [24, 22], bonus: '1 garde', guard: 1 },
  { name: 'Ronces', pieces: [25, 17], bonus: '1 attaque', attack: 1 },
  { name: 'Marée haute', pieces: [19, 13], bonus: '1 garde', guard: 1 },
  { name: 'Prévôt', pieces: [20, 21], bonus: '4 PV max.', max: 4 },
  { name: 'Solstice', pieces: [27, 11], bonus: '1 attaque', attack: 1 },
  { name: 'Givre', pieces: [26, 9], bonus: '1 garde', guard: 1 },
]
export const suitFor = (id) => suits.find((s) => s.pieces.includes(id))
export function activeSuit(equipped) {
  const ids = Object.values(equipped)
  return suits.find((s) => s.pieces.every((n) => ids.includes(n)))
}
export const grade = (m) =>
  [4, 27].includes(m.id) ? 3 : m.price >= 35 ? 2 : m.price >= 15 ? 1 : 0
export const rarity = ['Commune', 'Rare', 'Épique', 'Légendaire']
export const forgeOpen = (w) =>
  !w.surface && !w.fight && w.tale?.end && w.cells[w.pos].site?.key === 'home'
export const yieldMetal = (m) => (m?.price && grade(m) < 3 ? grade(m) + 1 : 0)
export function icon89(id) {
  const i = [
    0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 25, 18, 19,
    20, 21, 22, 23, 24, 27, 29,
  ][id]
  return `<i class="art89" aria-hidden="true" style="background-position:${(i % 5) * 25}% ${Math.floor(i / 5) * 20}%"></i>`
}
export function badge(m, w) {
  const g = grade(m)
  const seal = w.forged?.includes(m.id) ? ' · Forgée +1' : ''
  return `<span class="item87" data-grade="${rarity[g]}">${icon89(m.id)}${rarity[g]}${seal}</span>`
}
