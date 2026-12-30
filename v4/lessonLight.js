// Les coordonnées viennent de la même caméra que les zones tactiles du jeu.
const mint = '#89ffe3',
  gold = '#ffd483'
export function lessonCue(s, r, events, tip) {
  if (!tip || s.result || r.skip || s.lesson == null) return null
  const focus = tip[1],
    hero = s.units[0].slot,
    target = s.units[r.target]?.slot
  if (!focus && s.lesson === 10) return { kind: 'aim', to: target }
  if (focus === '#undo') return { kind: 'undo' }
  if (focus === '#right' || focus === '#left') {
    const dir = focus === '#right' ? 1 : -1
    const to = s.lesson === 0 ? [hero, target] : [hero]
    return { kind: 'turn', dir, pairs: to.map((n) => [(n - dir + 8) % 8, n]) }
  }
  if (focus?.includes('data-seat'))
    return { kind: 'walk', from: hero, to: Number(focus.match(/\d+/)[0]) }
  if (focus?.includes('data-spell'))
    return {
      kind: 'cast',
      focus,
      to: hero,
      spell: Number(focus.match(/\d+/)[0]),
    }
  if (focus?.includes('data-unit'))
    return { kind: 'aim', to: s.units[Number(focus.match(/\d+/)[0])].slot }
  if (focus?.includes('data-relic')) return { kind: 'relic', to: hero }
  if (focus === '#forecast') return { kind: 'forecast' }
  if (
    focus === '#innerRight' ||
    (s.lesson === 9 && !focus) ||
    (s.lesson === 14 && !focus)
  )
    return { kind: 'core', inner: !!s.inner }
  if (focus === '#go') {
    const e = events[0]
    if (e?.power != null && e.target > 0)
      return { kind: 'hit', from: hero, to: s.units[e.target].slot }
    const incoming = events.find(
      (e) => e.actor > 0 && e.target === 0 && !e.paused,
    )
    return {
      kind: 'guard',
      to: hero,
      from: incoming && s.units[incoming.actor].slot,
    }
  }
  return { kind: 'tile', to: hero }
}

export function illuminate(view, cue) {
  const stage = document.querySelector('#stage')
  if (!cue && !stage.closest('#fight').hasAttribute('data-light')) return
  stage.querySelector('.lessonLight')?.remove()
  stage.closest('#fight').removeAttribute('data-light')
  if (!cue) return
  const { kind, from, to } = cue
  const fight = stage.closest('#fight')
  fight.dataset.light = kind
  if (kind === 'undo' || kind === 'forecast') return
  const L = view.tile(6),
    R = view.tile(2),
    T = view.tile(0),
    B = view.tile(4)
  const x = (L.x + R.x) / 2,
    y = (T.y + B.y) / 2,
    w = (R.x - L.x) / 2,
    h = (B.y - T.y) / 2
  if (!w || !h) return
  const polar = (slot, k = 1) => ({
    x: x + w * k * Math.sin((slot * Math.PI) / 4),
    y: y - h * k * Math.cos((slot * Math.PI) / 4),
  })
  const pt = (p) => p.x.toFixed(1) + ' ' + p.y.toFixed(1)
  let holes = '',
    lights = ''
  function spot(p, rx, ry, col, outline = true) {
    const ellipse =
      '<ellipse cx="' +
      p.x +
      '" cy="' +
      p.y +
      '" rx="' +
      rx +
      '" ry="' +
      ry +
      '"'
    holes += ellipse + ' fill="black"/>'
    if (outline)
      lights +=
        '<g stroke="' +
        col +
        '">' +
        ellipse +
        ' class="lightPulse"/>' +
        ellipse +
        ' class="lightEdge" stroke-dasharray="18 7" pathLength="100"/></g>'
  }
  const tile = (n, col = gold, outline = true) =>
    spot(view.tile(n), w * 0.427, h * 0.36, col, outline)
  const piece = (n, col, outline = true) => {
    const p = view.seat(n)
    spot({ ...p, y: p.y - h * 0.27 }, w * 0.37, h * 0.54, col, outline)
  }
  function trail(a, b, c, col, arrow = true) {
    const d = 'M' + pt(a) + ' Q' + pt(c) + ' ' + pt(b)
    const angle = (Math.atan2(b.y - c.y, b.x - c.x) * 180) / Math.PI
    lights +=
      '<g stroke="' +
      col +
      '"><path d="' +
      d +
      '" stroke="#110917" stroke-width="4" opacity=".8"/><path d="' +
      d +
      '" stroke-dasharray="3 5" stroke-width="1.7"/>' +
      '<path class="lightComet" d="' +
      d +
      '" pathLength="100"/>' +
      (arrow
        ? '<path transform="translate(' +
          pt(b) +
          ') rotate(' +
          angle +
          ')" d="M-8 -5L0 0L-8 5" stroke-width="3"/>'
        : '') +
      '</g>'
  }
  if (kind === 'turn') {
    cue.pairs.forEach(([a, b], i) => {
      const col = i ? gold : mint
      tile(a, col)
      tile(b, col, false)
      const k = 1.48
      trail(
        polar(a + 0.035 * cue.dir, k),
        polar(b - 0.22 * cue.dir, k),
        polar(b - 0.59 * cue.dir, k * 1.065),
        col,
      )
    })
  } else if (kind === 'walk') {
    const b = view.seat(to)
    tile(to, mint)
    spot(b, 24, 24, mint, false)
    const mid = (from + to) / 2
    if (Math.abs(from - to) === 1) {
      const sign = Math.sign(to - from)
      trail(
        polar(from + sign * 0.23, 2.1),
        polar(to - sign * 0.26, 2.08),
        polar(mid, 2.16),
        mint,
      )
    } else spot(b, 25, 25, mint)
  } else if (kind === 'cast') {
    const btn = fight.querySelector(cue.focus)
    const col = cue.spell === 0 ? '#ffb35e' : mint
    tile(to, col)
    if (btn) {
      const f = btn.getBoundingClientRect(),
        box = stage.getBoundingClientRect(),
        dest = view.tile(to)
      const start = {
        x: f.left + f.width * 0.5 - box.left,
        y: f.top - box.top + 6,
      }
      const end = { x: dest.x - 0.38 * w, y: dest.y + 0.09 * h }
      const ctrl = { x: start.x * 0.8 + end.x * 0.2, y: end.y + h * 0.31 }
      trail(start, end, ctrl, col)
      const d = 'M' + pt(start) + ' Q' + pt(ctrl) + ' ' + pt(end)
      lights +=
        '<g class="lightSpell" style="offset-path:path(\'' +
        d +
        '\')"><path d="M0 -10 L7 0 0 10 -7 0Z" fill="' +
        col +
        '" stroke="#fff9dc"/><circle r="3" fill="white"/></g>'
    }
  } else if (kind === 'hit') {
    tile(from, mint)
    tile(to, gold, false)
    piece(to, gold)
    const a = view.tile(from),
      b = view.tile(to)
    const point = (k) => ({
      x: a.x + (b.x - a.x) * k,
      y: a.y + (b.y - a.y) * k,
    })
    if (Math.hypot(a.x - b.x, a.y - b.y) > 1.3 * w) {
      const mid = point(0.5)
      trail(point(0.21), point(0.8), { x: mid.x + w * 0.73, y: mid.y }, gold)
    }
  } else if (kind === 'aim') {
    piece(to, gold)
    tile(to, gold, false)
  } else if (kind === 'core') {
    spot(
      { x, y },
      w * (cue.inner ? 0.72 : 0.51),
      h * (cue.inner ? 0.72 : 0.51),
      mint,
    )
  } else {
    tile(to, mint)
    if (kind === 'guard') {
      piece(to, mint, false)
      if (from != null) {
        tile(from, gold)
        const start = view.tile(from),
          end = view.tile(to)
        const mix = (k) => ({
          x: start.x + (end.x - start.x) * k,
          y: start.y + (end.y - start.y) * k,
        })
        if (Math.hypot(start.x - end.x, start.y - end.y) > 1.3 * w) {
          const mid = mix(0.5)
          trail(mix(0.22), mix(0.75), { x: mid.x - w * 0.67, y: mid.y }, gold)
        }
      }
    }
  }
  const shade =
    '<ellipse cx="' +
    x +
    '" cy="' +
    y +
    '" rx="' +
    w * 1.44 +
    '" ry="' +
    h * 1.44 +
    '"/>'
  stage.insertAdjacentHTML(
    'beforeend',
    '<svg aria-hidden="true" class="lessonLight" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs><mask id="focusMask"><rect width="100%" height="100%" fill="white"/>' +
      holes +
      '</mask></defs><g mask="url(#focusMask)" fill="#090518" opacity=".43">' +
      shade +
      '</g>' +
      lights +
      '</svg>',
  )
}
