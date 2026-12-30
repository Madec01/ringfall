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
export { badge } from './loot89.js'
