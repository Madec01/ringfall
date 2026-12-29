import { cards, spent, effective } from './engine.js'
export const ranks = ['Commune', 'Rare', 'Épique', 'Légendaire']
export const families = {
  attack: 'Attaque',
  guard: 'Protection',
  heal: 'Soin',
  move: 'Mécanisme',
  skip: 'Repos',
}
const paths = {
  attack: 'M19 2h3v3L10 17l2 2-2 2-3-3-4 4-2-2 4-4-3-3 2-2 3 3Z',
  guard: 'M12 1 22 5Q22 18 12 23 2 18 2 5ZM12 4 5 7Q5 16 12 20 19 16 19 7Z',
  heal: 'M9 2h6v7h7v6h-7v7H9v-7H2V9h7Z',
  skip: 'M12 1a11 11 0 1 1 0 22 11 11 0 1 1 0-22M5 16 16 5A8 8 0 0 0 5 16M8 19 19 8A8 8 0 0 1 8 19',
  move: 'M22 3V12h-9l3.5-3.5A6 6 0 1 0 18 15h4A10 10 0 1 1 19 6Z',
}
export function sign(id, s) {
  const c = s ? effective(s, id) : cards[id]
  return `<span class="sign ${c.kind}" aria-label="${families[c.kind]} ${c.value}"><svg viewBox="0 0 24 24" fill="currentColor"><path ${c.kind === 'move' && c.steps < 0 ? 'transform="translate(24 0) scale(-1 1)"' : ''} fill-rule="evenodd" d="${paths[c.kind]}"/></svg>${c.value || ''}</span>`
}
export function art(id) {
  return atlasArt(cards[id].art)
}
export function atlasArt(i) {
  if (i >= 60) i += 4
  const n = i % 16
  return `<span class="art" style="background-image:url(${windowAtlas(Math.floor(i / 16))});background-position:${((n % 4) * 115 + 7.5) / 3.6}% ${i < 16 ? [1.5, 31.9, 62.4, 95.6][Math.floor(n / 4)] : (Math.floor(n / 4) * 115 + 7.5) / 3.6}%"></span>`
}
export function modal(title, html, style = '') {
  const d = document.querySelector('#overlay')
  d.className = style
  d.innerHTML = `<button id="close" aria-label="Fermer">×</button>${title ? '<h2>' + title + '</h2>' : ''}${html}`
  if (!d.open) d.showModal()
  d.scrollTop = 0
  d.querySelector('#close').onclick = () => d.close()
  d.onclick = (e) => {
    if (e.target === d && e.clientX !== 0) {
      const r = d.getBoundingClientRect()
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        d.close()
    }
  }
  return d
}
export function detail(id, s) {
  const c = cards[id]
  modal(
    '',
    `<section class="relic rank${c.rarity}">${art(id)}<div class="seal">${sign(id, s)}</div><h2>${c.name}</h2><b>${families[c.kind]} · ${ranks[c.rarity]}</b><p>${c.desc}</p>${s?.marks?.includes(id) ? '<p>Forge · +3 à la valeur principale pour les deux camps, déjà inclus.</p>' : ''}${s?.rune === id ? '<p>Bonus du tour · +' + (s.trip === 'coals' ? 4 : 3) + ' sur la cible principale, inclus dans la valeur.</p>' : ''}${s && spent(s, id) ? '<p class="unlit">En recharge. Laissez la dalle libre à la prochaine résolution pour la réactiver.</p>' : ''}<q>${c.quote}</q></section>`,
    'artwork',
  )
}

export function windowAtlas(n) {
  return globalThis.ringfallArt?.[n] || 'assets/atlas' + n + '.webp'
}
