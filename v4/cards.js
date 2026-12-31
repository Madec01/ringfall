import { styleOf, tagName } from './techniques.js'
import { emblem } from './emblems.js'
import { cards, spent, effective } from './engine.js'
export const ranks = ['Commune', 'Rare', 'Épique', 'Légendaire']
export const families = {
  attack: 'Attaque',
  guard: 'Protection',
  heal: 'Soin',
  move: 'Mécanisme',
  skip: 'Repos',
}
export function sign(id, s) {
  const c = s ? effective(s, id) : cards[id]
  const { name, ink, path, rule } = emblem(c)
  return `<span class="sign ${c.kind}" aria-label="${name} ${c.value}"><svg viewBox="0 0 24 24" fill="${ink}"><path ${c.kind === 'move' && c.steps < 0 ? 'transform="translate(24 0) scale(-1 1)"' : ''} fill-rule="${rule}" d="${path}"/></svg>${c.value || ''}</span>`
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
export function detail(id, s, actor = 0) {
  const c = cards[id]
  modal(
    '',
    `<section class="relic rank${c.rarity} ${s?.holo?.includes(id) ? 'foil61' : ''}">${art(id)}<div class="seal">${sign(id, s)}</div><h2>${c.name}</h2><b>${c.kind === 'attack' ? 'Attaque · ' + tagName(s, emblem(c).name) : families[c.kind]} · ${ranks[c.rarity]}</b><p>${c.desc}</p>${s?.crystal ? '<p>' + (['● Votre technique', '▲ Technique adverse', '■ Technique du lieu'][s.crystal.origins[id]] || 'Mutation') + ' · partagée</p>' + (s.k97 ? '<p>Sur sa propre dalle, attaque, soin ou garde +1. Sur celle de l’autre camp −1. Lieu neutre. ' + (s.k97.etch[id] || '') + '</p>' : '') + (c.kind === 'attack' ? '<p>' + styleOf(s, actor).slice(0, 2).join(' · ') + '</p>' : '') : ''}${s?.cardLevels?.[id] > 1 ? '<p>Niveau ' + s.cardLevels[id] + ' · +' + (s.cardLevels[id] - 1) + ' pour les deux camps, inclus.</p>' : ''}${s?.marks?.includes(id) ? '<p>Forge · +3 à la valeur principale pour les deux camps, déjà inclus.</p>' : ''}${s?.rune === id ? '<p>Bonus du tour · +' + (s.trip === 'coals' ? 4 : 3) + ' sur la cible principale, inclus dans la valeur.</p>' : ''}${s && spent(s, id) ? '<p class="unlit">En recharge. Laissez la dalle libre à la prochaine résolution pour la réactiver.</p>' : ''}<q>${c.quote}</q></section>`,
    'artwork',
  )
}

export function windowAtlas(n) {
  return globalThis.ringfallArt?.[n] || 'assets/atlas' + n + '.webp'
}
