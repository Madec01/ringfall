import { trust } from './stories87.js'
export function panel(w, person, extra = '', reduced = false) {
  const [index, name, line] = person
  return `<div class="talk87 ${reduced ? 'still' : ''}"><div aria-hidden="true" style="background-position:${(index % 2) * 100}% ${index > 1 ? 100 : 0}%"></div><blockquote><b>${name}</b>${line}</blockquote></div>${extra ? '<small>' + extra + '</small>' : ''}`
}
export function standing(w) {
  const { watch, woods } = trust(w)
  return (
    '<p class="trust87">Guet ' +
    watch +
    ' · Rôdeurs ' +
    woods +
    '</p><small>À 2 points, Orme offre un haubert pour le Guet ou des bottes pour les Rôdeurs à la forge de Brumelande.</small>'
  )
}
export function badge(m, w) {
  const rare = m.price >= 45 ? 'Épique' : m.price >= 20 ? 'Rare' : 'Commune'
  const seal = w.forged?.includes(m.id) ? ' · Forgée +1' : ''
  const path =
    m.slot === 'armor'
      ? 'M12 2L21 6L20 16L12 22L4 16L3 6ZM12 3V21M4 10H20'
      : m.slot === 'charm'
        ? 'M12 1L20 12L12 23L4 12ZM12 6L15 12L12 18L9 12Z'
        : m.id === 24
          ? 'M3 3Q19 2 21 21ZM3 21L19 5M14 5H19V10'
          : m.id === 2
            ? 'M3 21L16 8M9 5L13 1L23 11L19 15Z'
            : 'M3 21L9 15M4 13L11 20M7 14L16 4L22 2L20 8L10 17Z'
  return `<span class="item87" data-grade="${rare}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>${rare}${seal}</span>`
}
