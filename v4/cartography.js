import { landmarks, encounter } from './detours.js'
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
const sigil = (a) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="${a.icon}"/></svg>`

export function detourPanel(t) {
  const a = encounter(t)
  if (!a) {
    const done = landmarks(t).find((v) => v.step === t.trail.length)?.done
    return done ? `<p>✓ ${done.label}</p>` : ''
  }
  return `<details id="detour"><summary style="--dx:${(a.zone % 3) * 50}%;--dy:${a.zone > 2 ? 100 : 0}%">${sigil(a)}<span><small>Détour facultatif</small>${a.name}</span></summary>
 <p>${a.hint} Un choix immédiat avant la halte. Partir sans choisir ferme ce détour.</p>
 <p>♥ ${t.hp} / ${t.max} PV · ◆ ${t.embers} braises</p>
 ${a.options.map((o) => `<button data-visit="${o.id}" ${o.disabled ? 'disabled' : ''}><b>${o.label}</b>${o.desc}${o.disabled ? ' · Ressources insuffisantes' : ''}</button>`).join('')}</details>`
}

export function atlas(t, current) {
  const n = t.trail.length
  const stops = landmarks(t)
  const columns = t.map.flatMap((row, i) => {
    const a = stops.find((v) => v.step === i)
    const battles = row.map((k) => ({
      k,
      i,
      selected: i === n ? k === current : t.trail[i]?.site === k,
    }))
    return a
      ? [
          [
            {
              i,
              a,
              selected: (i === n || !!a.done) && a.done?.choice !== 'skip',
            },
          ],
          battles,
        ]
      : [battles]
  })
  const w = 100 / columns.length
  const y = (col, j) => (col.length === 1 ? 50 : j ? 77 : 23)
  let lines = '',
    nodes = ''
  columns.forEach((col, c) =>
    col.forEach(({ k, i, a, selected }, j) => {
      const x = w * (c + 0.5),
        v = y(col, j)
      const coords = `left:${x}%;top:${v}%`
      if (c)
        columns[c - 1].forEach((prev, r) => {
          const u = y(columns[c - 1], r)
          const lit = selected && prev.selected
          lines += `<path d="M${x - w} ${u} C${x - w / 2} ${u} ${x - w / 2} ${v} ${x} ${v}" stroke="${lit ? '#ffe09b' : '#9a7359'}" stroke-width="${lit ? 2 : 1.2}" vector-effect="non-scaling-stroke" fill="none"/>`
        })
      const finished = selected && (a ? !!a.done : i < n)
      const cls = selected ? (finished ? 'chosen done' : 'chosen') : ''
      if (a) {
        nodes += `<button class="detourNode ${cls}" data-detour="${i}" style="${coords}" aria-label="${a.name} · après le combat ${i}">${finished ? '✓' : sigil(a)}</button>`
        return
      }
      const b = sites[k]
      nodes += `<button data-stop="${k}" class="${cls}" style="${coords};--cx:${(b.zone % 3) * 50}%;--cy:${b.zone > 2 ? 100 : 0}%" aria-label="${b.name}">${finished ? '✓' : b.foes === 3 ? '♛' : b.elite ? '✦' : i + 1}</button>`
    }),
  )
  return `<div class="atlasTrack"><div class="atlas${stops.length ? ' journeyMap' : t.map.length > 5 ? ' lengthy' : ''}"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${nodes}</div></div>`
}
