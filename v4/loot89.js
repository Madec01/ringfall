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
  [4, 27, 28].includes(m.id) ? 3 : m.price >= 35 ? 2 : m.price >= 15 ? 1 : 0
export const rarity = ['Commune', 'Rare', 'Épique', 'Légendaire']
export const forgeOpen = (w) =>
  !w.surface && !w.fight && w.tale?.end && w.cells[w.pos].site?.key === 'home'
export const yieldMetal = (m) => (m?.price && grade(m) < 3 ? grade(m) + 1 : 0)
export function icon89(id) {
  if (id === 28 || id === 29)
    return `<svg class="art89" aria-hidden="true" viewBox="0 0 96 96" style="background:radial-gradient(#8d392a,#251627 63%,#110f15)"><g stroke="#ffda91" stroke-width="1.6" fill="#ae5524" stroke-linejoin="round">${id === 28 ? '<g transform="rotate(39 48 48)"><path d="M48 4L55 18L53 64H43L41 18Z" fill="#ff643c"/><path d="M48 9V65M44 21L48 26L52 21M44 30L48 35L52 30"/><path d="M45 67H51V88H45ZM26 57L42 63H54L70 57L62 68H34Z"/><path d="M48 57L55 65L48 74L41 65Z" fill="#be2226"/><circle cx="48" cy="88" r="4"/></g>' : '<path d="M22 18L41 9L62 19L57 62L79 73L81 82L58 85L26 77Z"/><path d="M22 18L41 31L62 19M25 29L41 40L61 29M26 42L41 52L59 41M27 55L42 63L58 54M41 32L42 70L66 82M27 67L43 76L57 65M41 13L48 20L41 27L34 20Z" fill="#663027"/>'}</g></svg>`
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
