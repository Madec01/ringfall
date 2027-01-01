import { tales, allowed, effects, errand } from './wayfarer.js'
import { remaining, supplies, darkCost, engagement } from './travel76.js'
import { plate } from './pages10.js'
import { modal } from './cards.js'
export function wayJournal(w) {
  const r = w.road12
  if (!r || w.surface || !r.log.length) return ''
  return (
    '<h3>Au fil du chemin</h3>' +
    r.jobs
      .map((id) => {
        const t = errand(id)
        return (
          '<button data-goal="' +
          w.cells.find((c) => c.site?.key === t.site).id +
          '">' +
          t.name +
          '<small>' +
          effects(t.prize) +
          ' ›</small></button>'
        )
      })
      .join('') +
    '<details class="need10"><summary>Rencontres · ' +
    r.done.length +
    '/30</summary>' +
    r.log.map((m) => '<p>' + m + '</p>').join('') +
    '</details>'
  )
}
export function question(w, max, decide) {
  const t = tales[w.road12.pending]
  const box = modal(
    '',
    plate(t[2], t[0]) +
      '<p>' +
      t[1] +
      '</p><small>' +
      remaining(w) +
      ' h · ' +
      w.hp +
      ' PV · ' +
      w.gold +
      ' or · ' +
      w.k97.copper +
      ' cuivre · ' +
      supplies(w) +
      ' vivres</small>' +
      t
        .slice(3)
        .map(([label, o], i) => {
          const night = darkCost(w, o.h || Number(!!o.fight))
          const terrain = o.fight && engagement(w)?.text
          return (
            '<button data-answer="' +
            (i + 1) +
            '" ' +
            (allowed(w, o, max) ? '' : 'disabled') +
            '>' +
            label +
            '<small>' +
            effects(o) +
            (terrain ? ' · ' + terrain : '') +
            (night ? ' · nuit −' + night + ' PV' : '') +
            '</small></button>'
          )
        })
        .join('') +
      '<button data-answer="0">Passer mon chemin</button>',
    'ashSheet book10 road12',
  )
  box.querySelector('#close').hidden = true
  box.onclick = null
  box.oncancel = (e) => e.preventDefault()
  box.querySelectorAll('[data-answer]').forEach(
    (b) =>
      (b.onclick = () => {
        box.oncancel = null
        box.close()
        decide(+b.dataset.answer)
      }),
  )
}
