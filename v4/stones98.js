import { stones98, offers, gemAction, symbol98 } from './journey98.js'
import { runeSVG } from './runes.js'
import { modal } from './cards.js'
const name = (id, rank) =>
  '<span class="gem98">' +
  runeSVG(symbol98(id), rank + 1) +
  '<span><b>' +
  stones98[id][0] +
  ' · ' +
  ['0', 'I', 'II'][rank] +
  '</b><br>' +
  stones98[id][1].replace('@', rank ? '2' : '1') +
  (rank === 2 ? ' · 3 la première fois' : '') +
  '</span></span>'
export function list98(s) {
  return (s.k97?.gems || [])
    .filter((g) => g.on)
    .map((g) => name(g.id, g.rank))
    .join('')
}
export function jewelBox(w, save, back) {
  const k = w.k97
  let note = '',
    confirm = ''
  const site = w.surface ? null : w.cells[w.pos].site,
    shrine = site?.kind === 'shrine',
    village = site?.kind === 'village'
  function draw() {
    const stock = offers(w),
      worn = k.gems.filter((g) => g.on),
      full = k.gems.length - worn.length >= 6
    const button = (op, i, text, off = false) =>
      '<button data-gem="' +
      op +
      '" data-i="' +
      i +
      '" ' +
      (off ? 'disabled' : '') +
      '>' +
      (confirm === op + i ? 'Confirmer · ' : '') +
      text +
      '</button>'
    const card = (g, i) =>
      '<section>' +
      name(g.id, g.rank) +
      '<nav>' +
      button(
        'wear',
        i,
        g.on ? 'Retirer' : 'Équiper',
        g.on ? full : worn.length >= 2 || worn.some((x) => x.id === g.id),
      ) +
      (g.rank < 2 &&
      k.gems.some((a) => a !== g && a.id === g.id && a.rank === g.rank)
        ? button('fuse', i, 'Fusionner ×2')
        : '') +
      (shrine && g.rank < 2
        ? button(
            'raise',
            i,
            'Élever · ' + (g.rank ? 14 : 8) + ' or',
            w.gold < (g.rank ? 14 : 8),
          )
        : '') +
      (village && !g.on ? button('sell', i, 'Vendre · 3 or') : '') +
      '</nav></section>'
    const box = modal(
      'Runes de voyage',
      `<center>${site?.name || 'En chemin'} · ${w.gold} or</center>
 <div class="slots98">${[0, 1].map((i) => (worn[i] ? runeSVG(symbol98(worn[i].id), worn[i].rank + 1) : '<i>◇</i>')).join('<span>⋯ ✦ ⋯</span>')}</div>
 <strong role="status">${note}</strong>
 ${k.gems.map((g, i) => (g.on ? card(g, i) : '')).join('')}
 ${stock.length ? '<h3>' + (shrine ? 'Offrande · un seul choix' : 'Marchand · jour ' + w.day) + '</h3>' + stock.map((o) => '<section>' + name(o.id, 0) + button('take', o.id, shrine ? 'Recevoir' : 'Acheter · 7 or', full || w.gold < o.cost) + '</section>').join('') : ''}
 <h3>Réserve · ${k.gems.length - worn.length} / 6</h3>
 ${k.gems.map((g, i) => (!g.on ? card(g, i) : '')).join('') || '<p>Visitez un sanctuaire, achetez une rune au village ou ramenez Orme à Brumelande.</p>'}
 <p>Équipez deux runes différentes au maximum. Chaque pouvoir agit une fois par tour. Fusionnez deux exemplaires du même rang ou payez au sanctuaire. Au rang II, la première activation de chaque combat vaut 3, les suivantes 2.</p>
 <button id="back98">Retour à l’Astrolabe</button>`,
      'smith97 stones98',
    )
    box.querySelector('#back98').onclick = back
    box.querySelectorAll('[data-gem]').forEach(
      (b) =>
        (b.onclick = () => {
          const { gem, i } = b.dataset
          if (gem !== 'wear' && confirm !== gem + i) {
            confirm = gem + i
            const y = box.scrollTop
            draw()
            box.scrollTop = y
            return
          }
          note = gemAction(w, gem, +i)
          confirm = ''
          save()
          draw()
        }),
    )
  }
  draw()
}
