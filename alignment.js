import { intent, move, resolve } from './rules.js'
import { byIdentity } from './opponents.js'
import { ringNames, visibleRings, price } from './events.js'
import { weapons } from './data.js'
import { glyphURL } from './wheel.js'

export const display = (text) =>
  text.replaceAll(/\bDouble\b/g, 'Force').replaceAll(/\bdouble\b/g, 'force')
const parts = (e) => [e.action, e.element, e.property]
export const glyph = (v) =>
  '<img alt="' + display(v) + '" src="' + glyphURL(v) + '">'
export const triad = (e) =>
  '<span class="trio">' + parts(e).map(glyph).join('') + '</span>'
export function numbers(e) {
  const attack = weapons[e.action]
  const base = attack || { Bouclier: 10, Soin: 11 }[e.action] || 0
  const element = attack
    ? {
        Feu: '+2',
        Glace: 'Gel',
        Foudre: 'Décharge',
        Eau: 'Mouillé',
        Ombre: 'Vol de vie',
      }[e.element] || '—'
    : e.action === 'Bouclier' && e.element === 'Terre'
      ? '+5'
      : '—'
  const prop = {
    Double: '+50 %',
    Simple: '—',
    Zone: '60 %',
    Drain: 'Vol de vie',
    Percée: 'Ignore garde',
    Écho: 'Répétition',
  }[e.property]
  return [base ? 'Base ' + base : 'Passe', element, base ? prop : '—']
}
// Only advertise a reaction when it actually fires in the simulated turn.
export function opportunity(s) {
  const v = s.units[s.target]
  if (s.result || !v?.hp || (!v.wet && !v.frozen)) return
  const goals = []
  if (v.wet) goals.push([1, 'Foudre', 'décharge', 6])
  if (v.frozen) goals.push([0, 'Marteau', 'fracture', 7])
  const rows = visibleRings(s)
  for (let count = 0; count <= 4; count++)
    for (const [r, name, tag, amount] of goals)
      for (const d of [1, -1]) {
        const slot = (12 - count * d) % 8
        if (rows[r][slot] !== name) continue
        let q = s
        for (let j = 0; q && j < count; j++) q = move(q, r, d)
        if (q && intent(q, 0).detail.includes('(' + tag + ')'))
          return { r, slot, count, d, amount, tag, name, cost: s.ap - q.ap }
      }
}
export function lineHero(s, e, selected, assist) {
  const line = document.querySelector('#alignment')
  const tip = assist ? opportunity(s) : null
  const stats = numbers(e)
  const values = parts(e)
  const changed = line.dataset.values?.split('|') || values
  line.dataset.values = values.join('|')
  line.querySelectorAll('button').forEach((b, r) => {
    const v = values[r]
    b.setAttribute('aria-pressed', String(selected === r))
    b.setAttribute(
      'aria-label',
      ringNames[r] + ' · ' + display(v) + ' · Comparer les rotations',
    )
    b.classList.toggle('possible', tip?.r === r)
    const content =
      glyph(v) +
      '<span>' +
      display(v) +
      '<small>' +
      stats[r] +
      '</small></span>'
    if (b.dataset.value !== v || b.dataset.stat !== stats[r]) {
      b.innerHTML = content
      b.dataset.value = v
      b.dataset.stat = stats[r]
      if (changed[r] !== v && !document.body.classList.contains('calm'))
        b.firstElementChild.animate(
          [
            { transform: 'scale(.7)', opacity: 0.4 },
            { transform: 'scale(1.25)', filter: 'brightness(2)' },
            { transform: 'scale(1)' },
          ],
          { duration: 280 },
        )
    }
  })
  return tip
}
export function describeTip(tip) {
  if (!tip) return ''
  return (
    (tip.count
      ? tip.name + ' ' + (tip.d === 1 ? '↻' : '↺') + tip.count
      : tip.tag) +
    ' +' +
    tip.amount
  )
}
export function compare(s, r, modal, apply, open, slot) {
  const options = [move(s, r, -1), s, move(s, r, 1)]
  const on = visibleRings(s)
  const panel = options
    .map((q, j) => {
      const label = ['↺ 1 cran', 'Actuel', '↻ 1 cran'][j]
      if (!q)
        return (
          '<section><b>' +
          label +
          '</b><p>' +
          (s.ap < price(s, r) ? 'PA insuffisants' : 'Couronne gelée') +
          '</p></section>'
        )
      const { next: n } = resolve(q),
        e = intent(q, 0)
      const lines = q.units
        .map((u, i) => {
          if (!u.hp) return ''
          const a = i ? intent(q, i) : e
          const final = byIdentity(n, u, i)
          return (
            '<div><small>' +
            u.name +
            '</small>' +
            triad(a) +
            '<strong>' +
            a.label +
            '</strong>' +
            u.hp +
            ' → ' +
            final.hp +
            ' PV' +
            (final.status ? '<small>' + final.status + '</small>' : '') +
            '</div>'
          )
        })
        .join('')
      return (
        '<section ' +
        (j === 1 ? 'class="now"' : '') +
        '><b>' +
        label +
        '</b><p>' +
        display(visibleRings(q)[r][4]) +
        '</p>' +
        lines +
        (j === 1
          ? '<p>' + q.ap + ' PA</p>'
          : '<button data-rotate="' +
            j +
            '">Tourner<br>' +
            price(s, r) +
            ' PA</button>') +
        '</section>'
      )
    })
    .join('')
  modal(
    ringNames[r],
    (slot == null
      ? ''
      : '<p>Case ' +
        (slot + 1) +
        ' · ' +
        display(on.map((row) => row[slot]).join(' · ')) +
        '</p>') +
      '<div class="columns34">' +
      panel +
      '</div><p>PV après résolution, effets de fin de tour inclus.</p><button id="combosNow">Codex des combinaisons</button>',
  )
  for (const b of document.querySelectorAll('[data-rotate]'))
    b.onclick = () => {
      document.querySelector('dialog').close()
      apply(options[+b.dataset.rotate])
    }
  document.querySelector('#combosNow').onclick = open
}
