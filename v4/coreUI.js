import { cards } from './engine.js'
import { modal } from './cards.js'
import { glyphs, rules, realms, innerModes, eventLabel } from './boards.js'
import { runeSVG, runeDesc, runes } from './runes.js'
export function boardTitle(s) {
  return (
    (s.lab ? 'Essai · ' : '') +
    (s.title ||
      ['', '', 'Temple', 'Sanctuaire', '', 'Horlogerie'][s.realm] ||
      realms[s.realm] ||
      'Crypte')
  )
}
export function coreInfo(s, slot = null) {
  const c = s.core
  let html = ''
  if (slot != null && s.inner) {
    const [name, text] = glyphs[s.inner[slot]]
    html +=
      '<h3>Siège ' + (slot + 1) + ' · ' + name + '</h3><p>' + text + '</p>'
  }
  if (c)
    html +=
      '<div class="bigSigil">' +
      runeSVG(c.id, c.level) +
      '</div><h3>' +
      runes[c.id].name +
      ' · Niv. ' +
      c.level +
      '</h3><p>' +
      runeDesc(c.id, c.level) +
      '</p>'
  if (s.chaos != null) html += '<p>Chaos · ' + cards[s.chaos].name + '</p>'
  if (s.coreMode)
    html +=
      '<p>' +
      rules[s.coreMode][0] +
      ' · ' +
      rules[s.coreMode][1].replace('au prochain tour', 'ce tour') +
      '</p>'
  if (rules[s.rule])
    html +=
      '<h3>' + eventLabel(s.upcoming) + '</h3><p>' + rules[s.rule][1] + '</p>'
  if (s.inner)
    html +=
      '<h3>' +
      innerModes[s.splitMode] +
      '</h3><p>Chaque figurine combine sa dalle et le symbole intérieur. Un cran coûte ' +
      (s.jam ? 2 : 1) +
      ' PM. ' +
      ({
        auto: 'Le centre avance de 1 à chaque tour.',
        opposite: 'La grande roue entraîne le centre en sens inverse.',
        boss: 'Le boss tourne le centre de 1 à gauche à chaque tour.',
        brief: 'Le cercle disparaît après 3 tours.',
        break: 'Résolvez une dalle active sur +3 pour réunifier la roue.',
      }[s.splitMode] || 'Glissez le petit cercle ou utilisez ses flèches.') +
      '</p>' +
      s.inner
        .map(
          (key, i) =>
            '<p>' +
            (i + 1) +
            ' · <b>' +
            glyphs[key][0] +
            '</b> · ' +
            glyphs[key][1] +
            '</p>',
        )
        .join('')
  else if (s.splitMode === 'phase')
    html +=
      '<p>À mi-vie, le boss ouvre un deuxième anneau. Ses modificateurs valent pour les deux camps.</p>'
  modal('Cœur du plateau', html)
}
export function boardControls(s, apply) {
  const el = document.querySelector('#innerControls')
  el.hidden = !s.inner
  if (!s.inner) return
  const locked = s.splitMode === 'boss'
  el.innerHTML =
    (locked
      ? ''
      : '<button id="innerLeft" aria-label="Anneau intérieur antihoraire">↺</button>') +
    '<button id="innerInfo">Centre<br>' +
    glyphs[s.inner[s.units[0].slot]][0] +
    '</button>' +
    (locked
      ? ''
      : '<button id="innerRight" aria-label="Anneau intérieur horaire">↻</button>')
  el.querySelector('#innerInfo').onclick = () => coreInfo(s, s.units[0].slot)
  if (!locked)
    for (const d of [-1, 1])
      el.querySelector(d < 0 ? '#innerLeft' : '#innerRight').onclick = () =>
        apply('inner', d)
}
