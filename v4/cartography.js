import { sites } from './expedition.js'
import { passives } from './passives.js'
import { loot } from './roads.js'

export const relics = (ids = []) =>
  ids
    .map(
      (id) =>
        '<p><b>' +
        passives[id].icon +
        ' ' +
        passives[id].name +
        '</b> · ' +
        passives[id].desc +
        '</p>',
    )
    .join('')
export function treasure(t) {
  const { options, enabled, title, desc, event } = loot(t)
  const choice = (id, icon, label, body, disabled = false) =>
    '<button data-gift="' +
    id +
    '" ' +
    (disabled ? 'disabled' : '') +
    '><i>' +
    icon +
    '</i><span><b>' +
    label +
    '</b>' +
    body +
    '</span></button>'
  return `<div class="roadBody fortune"><small>Sceau ${t.trail.length} · Butin · ${sites[t.site].name}</small>
 <h2>Choisissez un don</h2><p>Vos reliques se combinent jusqu’à la fin du voyage.</p>
 ${options
   .map((id) => {
     const p = passives[id]
     return choice(id, p.icon, p.name, p.desc)
   })
   .join('')}
 <h3>Rencontre mystérieuse</h3>
 ${choice('omen', '✷', title, desc + (event === 3 ? ' (' + passives[t.passives[0]].name + ')' : '') + (!enabled ? ' · Ressources insuffisantes' : ''), !enabled)}
 <p>♥ ${t.hp} / ${t.max} PV　 ◆ ${t.embers} braises</p>
 ${t.passives.length ? '<details><summary>Vos reliques · ' + t.passives.length + '</summary>' + relics(t.passives) + '</details>' : ''}</div>`
}
export function atlas(t, current) {
  const n = t.trail.length
  const col = (i) => (50 + 100 * i) / t.map.length
  const pos = (row, j) => (row.length === 1 ? 50 : j ? 78 : 22)
  const path = (x, y, u, v, lit) =>
    '<path d="M' +
    x +
    ' ' +
    y +
    ' C' +
    (x + 50 / t.map.length) +
    ' ' +
    y +
    ' ' +
    (u - 50 / t.map.length) +
    ' ' +
    v +
    ' ' +
    u +
    ' ' +
    v +
    '" stroke="' +
    (lit ? '#ffe09b' : '#9a7359') +
    '" stroke-width="' +
    (lit ? 2 : 1.2) +
    '" vector-effect="non-scaling-stroke" fill="none"/>'
  let lines = '',
    nodes = ''
  t.map.forEach((row, i) =>
    row.forEach((k, j) => {
      const selected = i === n ? k === current : t.trail[i]?.site === k
      const x = col(i),
        y = pos(row, j)
      if (i)
        t.map[i - 1].forEach((prev, r) => {
          lines += path(
            col(i - 1),
            pos(t.map[i - 1], r),
            x,
            y,
            selected && t.trail[i - 1]?.site === prev,
          )
        })
      const a = sites[k]
      nodes +=
        '<button data-stop="' +
        k +
        '" class="' +
        (selected ? 'chosen ' : '') +
        (i < n && selected ? 'done' : '') +
        '" style="left:' +
        x +
        '%;top:' +
        y +
        '%;--cx:' +
        (a.zone % 3) * 50 +
        '%;--cy:' +
        (a.zone > 2 ? 100 : 0) +
        '%" aria-label="' +
        a.name +
        '">' +
        (i < n && selected ? '✓' : a.foes === 3 ? '♛' : a.elite ? '✦' : i + 1) +
        '</button>'
    }),
  )
  return (
    '<div class="atlasTrack"><div class="atlas' +
    (t.map.length > 5 ? ' lengthy' : '') +
    '"><svg viewBox="0 0 100 100" preserveAspectRatio="none">' +
    lines +
    '</svg>' +
    nodes +
    '</div></div>'
  )
}
