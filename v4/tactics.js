import { intentLayer } from './visual65.js'
import { manage } from './hand.js'
import { usable, pairAllowed } from './magic.js'
import { maneuver } from './engine.js'
export const tools = {
  swap: [
    'Permutation',
    'Touchez une carte pour l’échanger avec sa voisine horaire.',
    'M5 8h14l-4-4M19 16H5l4 4',
  ],
  jump: [
    'Pas spectral',
    'Touchez un siège libre pour vous y téléporter.',
    'M3 19 9 6l12-3-7 12zM3 19l11-9',
  ],
  wake: [
    'Réveil',
    'Touchez une dalle éteinte pour la rallumer.',
    'M12 2v3M5 5l2 2M19 5l-2 2M3 12h2M19 12h2M7 17l-2 2M17 17l2 2M12 19v3M12 7l4 5-4 5-4-5z',
  ],
}
export function jewel(type) {
  const [name, , path] = tools[type]
  return (
    '<svg viewBox="0 0 30 30" aria-hidden="true"><path fill="#1e1928" stroke="#b48e5a" d="M15 1 27 8v14L15 29 3 22V8Z"/><path transform="translate(3 3)" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" d="' +
    path +
    '"/></svg><span>' +
    name +
    '</span>'
  )
}
export function draft(run, delta = 0) {
  let s = run.base
  for (const op of run.history) {
    if (op.prepared) s = { ...s, spell: op.prepared[0], second: op.prepared[1] }
    s = ['cast', 'discard', 'pin'].includes(op.type)
      ? manage(s, op)
      : maneuver(s, op)
  }
  for (let i = 0; i < Math.abs(delta); i++)
    s = maneuver(s, { type: 'turn', n: Math.sign(delta) })
  if (s.second != null && !pairAllowed(s, run.target))
    s = {
      ...s,
      second: null,
      spell: usable(s, s.spell, run.target)
        ? s.spell
        : usable(s, s.second, run.target)
          ? s.second
          : null,
    }
  return s.spell != null && !usable(s, s.spell, run.target)
    ? { ...s, spell: null }
    : s
}
export function seats(view, s, next, mode, apply, select) {
  const layer = document.querySelector('#seats')
  layer.replaceChildren()
  if (!mode) layer.insertAdjacentHTML('beforeend', intentLayer(view, s, next))
  function mark(pos, cls, label, text, handler) {
    const b = document.createElement('button')
    b.style.left = pos.x + 'px'
    b.style.top = pos.y + 'px'
    b.className = cls
    b.setAttribute('aria-label', label)
    b.textContent = text
    if (handler) b.onclick = handler
    else {
      b.tabIndex = -1
      b.style.pointerEvents = 'none'
    }
    layer.append(b)
    return b
  }
  const power = mode === 'swap' || mode === 'wake'
  for (let n = 0; n < 8; n++) {
    let i = s.units.findIndex((u) => u.hp && u.slot === n)
    const pos = view.seat(n)
    if (s.upcoming.blast?.includes(n)) {
      const danger = mark(
        pos,
        'danger',
        'Explosion au tour ' + s.upcoming.turn,
        '×',
      )
      danger.classList.toggle('now', s.upcoming.turn === s.turn)
    }
    if (power) {
      if (maneuver(s, { type: mode, n })) {
        mark(
          view.tile(n),
          'legal tile',
          tools[mode][0] + ' ' + (n + 1),
          mode === 'swap' ? '↻' : '✧',
          () => apply(mode, n),
        ).dataset.tile = n
      }
      continue
    }
    const op = mode === 'jump' ? 'jump' : 'move'
    if (i < 0) {
      if (maneuver(s, { type: op, n })) {
        const b = mark(
          pos,
          'legal ' + (mode ? 'lit' : ''),
          'Aller au siège ' + (n + 1),
          op === 'jump' ? '✧' : '+',
          () => apply(op, n),
        )
        b.dataset.seat = n
      }
      continue
    }
    const b = mark(
      pos,
      'piece ' + (i ? 'enemy' : 'hero'),
      s.units[i].name,
      i ? String(i + 1) : '◆',
      () => select(i),
    )
    b.dataset.seat = n
    if (!i && s.points) {
      let drag
      b.onpointerdown = (e) => {
        drag = { x: e.clientX, y: e.clientY }
        b.setPointerCapture(e.pointerId)
        layer.classList.add('carrying')
      }
      b.onpointercancel = () => {
        drag = null
        layer.classList.remove('carrying')
      }
      b.onpointermove = (e) => {
        if (!drag) return
        b.style.translate =
          e.clientX - drag.x + 'px ' + (e.clientY - drag.y) + 'px'
      }
      b.onpointerup = (e) => {
        b.style.translate = ''
        layer.classList.remove('carrying')
        if (!drag) return
        const dist = Math.hypot(e.clientX - drag.x, e.clientY - drag.y)
        drag = null
        if (dist < 8) return
        b.onclick = null
        const found = [...layer.querySelectorAll('.legal')].find((el) => {
          const r = el.getBoundingClientRect()
          return (
            Math.hypot(
              r.x + r.width / 2 - e.clientX,
              r.y + r.height / 2 - e.clientY,
            ) < 32
          )
        })
        apply(op, found ? +found.dataset.seat : -1)
      }
    }
    const dest = next.units[i].slot
    if (i && next.units[i].hp && n !== dest && !next.result) {
      const end = view.seat(dest)
      const a = mark(
        { x: pos.x * 0.56 + end.x * 0.44, y: pos.y * 0.56 + end.y * 0.44 },
        'path',
        'Déplacement prévu',
        '➜',
      )
      a.style.rotate = Math.atan2(end.y - pos.y, end.x - pos.x) + 'rad'
    }
  }
}
