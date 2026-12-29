import { cards } from './engine.js'

// A route is always a consequence of this exact simulation. No extra roll
// and no inference about which seat another figure will be able to occupy.
export function cues(s, next) {
  const out = []
  if (s.result || s.lesson != null || s.assistance === 'expert' || !s.intents)
    return out
  const discovery = s.assistance === 'discovery'
  const moved = new Set()
  let attacks = 0
  for (const e of s.intents) {
    const u = s.units[e.actor]
    if (!e.actor || e.blast || e.paused || !u?.hp) continue
    if (
      e.target === 0 &&
      cards[e.card]?.kind === 'attack' &&
      attacks < (discovery ? 2 : 1)
    ) {
      out.push({ kind: 'strike', from: u.slot, to: s.units[0].slot })
      attacks++
    }
    if (
      e.target &&
      e.actor !== e.target &&
      e.units?.[e.target]?.owner === e.actor
    ) {
      out.push({ kind: 'ward', from: u.slot, to: s.units[e.target].slot })
    }
    if (next.result) continue
    if (e.seal && next.mageSeal) out.push({ kind: 'mute' })
    if (e.rot != null && next.spent.includes(e.rot)) {
      const tile = s.ids.indexOf(e.rot)
      if (tile >= 0) out.push({ kind: 'fracture', tile })
    }
    if (e.clock) out.push({ kind: 'gear', from: u.slot, d: e.clock })
  }
  if (discovery && !next.result) {
    next.units.forEach((v, i) => {
      if (!i || !v.hp || v.slot === s.units[i].slot || moved.has(v.slot)) return
      if (s.units.some((u) => u.hp && u.slot === v.slot)) return
      moved.add(v.slot)
      out.push({ kind: 'ghost', to: v.slot })
    })
  }
  return out
}
const round = (x) => Math.round(x * 10) / 10
export function intentLayer(view, s, next) {
  const marks = cues(s, next)
  if (!marks.length) return ''
  const left = view.tile(6),
    right = view.tile(2),
    up = view.tile(0),
    down = view.tile(4)
  const x = (left.x + right.x) / 2,
    y = (up.y + down.y) / 2
  const dx = (right.x - left.x) / 2,
    dy = (down.y - up.y) / 2
  const rx = dx * 1.52,
    ry = dy * 1.52
  const path = (d, col, width = 2, flow = false) =>
    '<path d="' +
    d +
    '" stroke="#110818" stroke-width="' +
    (width + 2.7) +
    '"/><path d="' +
    d +
    '" stroke="' +
    col +
    '" stroke-width="' +
    width +
    '"' +
    (flow ? ' class="rfFlow"' : '') +
    '/>'
  const projected = (k, r = 1) =>
    [
      round(x + rx * r * Math.sin((k * Math.PI) / 4)),
      round(y - ry * r * Math.cos((k * Math.PI) / 4)),
    ].join(' ')
  let html = ''
  for (const m of marks) {
    if (m.kind === 'strike' || m.kind === 'ward') {
      // Trace the outer lip instead of crossing a glyph or the central rune.
      const count = (m.to - m.from + 8) % 8
      const dir = count <= 4 ? 1 : -1
      const distance = dir > 0 ? count : count - 8
      const guard = m.kind === 'ward'
      const r = guard ? 0.945 : 1
      const from = m.from + 0.18 * dir
      const to = m.from + distance - 0.23 * dir
      const d =
        'M' +
        projected(from, r) +
        ' A' +
        round(rx * r) +
        ' ' +
        round(ry * r) +
        ' 0 0 ' +
        (dir === 1 ? 1 : 0) +
        ' ' +
        projected(to, r)
      const ink = guard ? '#8ccfff' : '#ff7162'
      html += path(d, ink, 2.1, true)
      const a = (to * Math.PI) / 4
      const angle =
        (Math.atan2(dir * ry * Math.sin(a), dir * rx * Math.cos(a)) * 180) /
        Math.PI
      html +=
        '<g transform="translate(' +
        projected(to, r) +
        ') rotate(' +
        round(angle) +
        ')"><path d="M7 0L-5 -5L-3 0L-5 5Z" fill="' +
        ink +
        '" stroke="#240e1b" stroke-width="1.6"/></g>'
    }
    if (m.kind === 'mute') {
      const k = Math.max(0.65, dx / 112)
      html +=
        '<g transform="translate(' +
        x +
        ' ' +
        y +
        ') scale(' +
        k +
        ')">' +
        path('M-16 16L16 -16M0 -21A21 21 0 1 1 -0.01 -21', '#ff8792', 3.3) +
        '</g>'
    }
    if (m.kind === 'fracture') {
      const a = view.tile(m.tile)
      html +=
        '<g transform="translate(' +
        a.x +
        ' ' +
        a.y +
        ') scale(' +
        round(dx / 113) +
        ')">' +
        path(
          'M-28 -31L-20 -39L-25 -45L-11 -52M-20 -39L-6 -36 M5 22L20 27L16 32L25 40L14 44M16 32L4 39',
          '#dc8fff',
          2.8,
        ) +
        '</g>'
    }
    if (m.kind === 'gear') {
      const a = view.seat(m.from)
      html +=
        '<g transform="translate(' +
        a.x +
        ' ' +
        a.y +
        ') scale(' +
        m.d +
        ' 1)"><g class="rfClock">' +
        path('M-13 9A16 16 0 1 1 15 6L20 4M15 6L12 0', '#ffda7c', 2.2) +
        '</g></g>'
    }
    if (m.kind === 'ghost') {
      const a = view.seat(m.to)
      html +=
        '<g transform="translate(' +
        a.x +
        ' ' +
        (a.y - 6) +
        ')" stroke="#ffdaa3" stroke-width="1.6" opacity=".8"><path fill="#352338" d="M-10 3L-9 -10L-5 -14L-5 -21Q0 -26 5 -21V-14L9 -10L10 3L6 -1L0 3L-6 -1Z"/><path d="M-4 -18H4M0 -18V-14M-12 5H12"/></g>'
    }
  }
  return (
    '<svg class="rfCues" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
    html +
    '</svg>'
  )
}
