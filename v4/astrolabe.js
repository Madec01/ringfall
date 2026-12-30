import * as T from 'three'
import { paint, flat, disc, line, gradient, trim } from '../wheel.js'
import { runes } from './runes.js'

const step = Math.PI / 4
const meanings = {
  power: ['+3', '#ffc467'],
  guard: [
    'M0 -32 L28 -22 Q27 17 0 34Q-27 17 -28 -22Z M0 -23V23Q19 9 19 -15Z',
    '#82e7ff',
  ],
  volt: ['M3 -34H26L6 -6H30L-14 36L-5 5H-28Z', '#dfbaff'],
  leech: [
    'M0 29Q-47 -3 -28 -23Q-11 -37 0 -18Q11 -37 28 -23Q47 -3 0 29',
    '#ff7590',
  ],
  turn: ['↻', '#8cffdf'],
  null: ['Ø', '#f295ff'],
  plain: ['◇', '#f1e4ce'],
  double: ['×2', '#ffd35b'],
}

export function radialHit(rect, x, y, split, slot, hasRune) {
  const dx = ((x - rect.left) / rect.width - 0.5) * 12.46
  const dz =
    ((((y - rect.top) / rect.height - 0.5) * 12.46 + 0.17) *
      Math.hypot(15, 10)) /
    15
  const radius = Math.hypot(dx, dz)
  const cell = (Math.round(Math.atan2(dx, -dz) / step) + 8) % 8
  if (slot === 'core') return hasRune && radius < (split ? 0.62 : 1.04)
  if (slot === 'inner')
    return split && radius >= 0.62 && radius < 1.93 ? cell : -1
  return radius > 4.77 || radius < (split ? 1.93 : 1.53) ? -1 : cell
}
function runeFace(id, level, mode) {
  const r = runes[id]
  const tint =
    {
      silence: '#9494aa',
      reverse: '#ff4052',
      copy: '#f286ff',
      overload: '#fff078',
    }[mode] || r.color
  return paint(256, 36, (c) => {
    disc(
      c,
      0,
      0,
      36,
      gradient(c.createRadialGradient(0, -6, 0, 0, 0, 36), [
        '#35243f',
        '#0d0a17',
        '#2a2029',
        '#935337',
      ]),
    )
    trim(c, 34, 2)
    line(c, 30, 0.8, tint)
    for (let j = 0; j < 8; j++) {
      c.save()
      c.rotate(j * step)
      disc(c, 0, -32, 1.3, '#ffdea3')
      c.restore()
    }
    c.lineCap = c.lineJoin = 'round'
    c.save()
    c.translate(-24, -24)
    c.strokeStyle = tint
    c.shadowBlur = 14
    c.shadowColor = tint
    c.lineWidth = 4
    const glyph = new Path2D(r.path)
    c.stroke(glyph)
    c.shadowBlur = 0
    c.lineWidth = 1.8
    c.strokeStyle = '#fffeed'
    c.stroke(glyph)
    c.restore()
    for (let j = 0; j < level; j++) {
      c.save()
      c.rotate((j - (level - 1) / 2) * 0.24)
      disc(c, 0, 28, 2.7, '#100d16')
      disc(c, 0, 28, 1.95, tint)
      c.restore()
    }
    if (mode === 'silence') {
      c.strokeStyle = '#ff9277'
      c.lineWidth = 4
      c.beginPath()
      c.moveTo(-21, 21)
      c.lineTo(21, -21)
      c.stroke()
    }
  })
}
function dialFace(ids) {
  return paint(512, 184, (c) => {
    disc(c, 0, 0, 184, '#130e1a')
    for (let i = 0; i < 8; i++) {
      const [shape, ink] = meanings[ids[i]] || meanings.plain
      c.save()
      c.rotate(i * step)
      c.beginPath()
      c.arc(0, 0, 177, -Math.PI / 2 - step * 0.48, -Math.PI / 2 + step * 0.48)
      c.arc(
        0,
        0,
        63,
        -Math.PI / 2 + step * 0.48,
        -Math.PI / 2 - step * 0.48,
        true,
      )
      c.closePath()
      c.fillStyle = gradient(c.createLinearGradient(-40, -167, 38, -77), [
        '#492841',
        '#120e1c',
        '#161526',
        '#3f2534',
      ])
      c.fill()
      c.lineWidth = 3
      c.strokeStyle = '#deac6f'
      c.stroke()
      c.translate(0, -125)
      c.rotate(-i * step)
      c.fillStyle = ink
      c.shadowBlur = 8
      c.shadowColor = ink
      c.scale(1, 1.14)
      if (shape[0] === 'M') c.fill(new Path2D(shape), 'evenodd')
      else {
        c.font = '900 72px sans-serif'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(shape, 0, 3, 83)
      }
      c.restore()
    }
    trim(c, 181, 4)
    trim(c, 59, 3)
  })
}
function replaceMap(m, map) {
  m.material.map?.dispose()
  m.material.map = map
  m.material.needsUpdate = true
}
export function astrolabe(parent, core) {
  const ring = new T.Group(),
    hub = new T.Group()
  parent.add(ring, hub)
  const metal = new T.MeshStandardMaterial({
    color: 0xc38d5e,
    metalness: 0.65,
    roughness: 0.36,
  })
  const casework = new T.Mesh(
    new T.CylinderGeometry(1.84, 1.88, 0.21, 64),
    metal,
  )
  casework.position.y = 0.158
  ring.add(casework)
  const dial = flat(ring, 0.55, 1.84, 0.268, null)
  const shell = new T.Mesh(new T.CylinderGeometry(0.931, 0.98, 0.18, 12), metal)
  shell.position.y = 0.24
  hub.add(shell)
  const face = flat(hub, 0, 0.925, 0.338, null)
  const bezel = new T.Mesh(
    new T.TorusGeometry(0.909, 0.034, 6, 56).rotateX(Math.PI / 2),
    metal,
  )
  bezel.position.y = 0.34
  hub.add(bezel)
  const pulse = flat(
    hub,
    0,
    1.5,
    0.36,
    paint(128, 1, (c) => {
      disc(
        c,
        0,
        0,
        1,
        gradient(c.createRadialGradient(0, 0, 0.3, 0, 0, 1), [
          '#fff0',
          '#fff3',
          '#fff7',
          '#fff1',
          '#fff0',
        ]),
      )
    }),
    { depthWrite: false, transparent: true, blending: T.AdditiveBlending },
  )
  let last = '',
    layout = [],
    split = false,
    birth = 0,
    openingMs = 720,
    start = 0,
    from = 0
  const hide = core.children.filter(
    (m) => m.geometry?.type === 'BufferGeometry' || m.material?.transparent,
  )
  return {
    show(s, reduced, duration = 720) {
      const now = performance.now(),
        ids = s.inner || []
      const active = !!ids.length
      if (active && !split) {
        birth = reduced ? -1e4 : now
        openingMs = duration
      }
      if (active && layout.join() !== ids.join()) {
        const shift = layout.length ? ids.indexOf(layout[0]) : 0
        from = reduced ? 0 : (shift > 4 ? shift - 8 : shift) * step
        start = now
        replaceMap(dial, dialFace(ids))
      }
      layout = ids.slice()
      split = ring.visible = active
      hub.visible = !s.crystal && !!(s.core && runes[s.core.id])
      for (const obj of hide) obj.visible = !hub.visible
      if (hub.visible) {
        const { id, level } = s.core
        const code = id + '/' + level + '/' + s.coreMode
        if (last !== code) {
          last = code
          replaceMap(face, runeFace(id, level, s.coreMode))
          pulse.material.color.set(
            s.coreMode === 'silence' ? '#514c59' : runes[id].color,
          )
        }
      }
    },
    tick(ms, low, energy) {
      const t = low ? 0 : ms * 0.001
      const open = split
        ? Math.min(1, Math.max(0, (ms - birth) / openingMs))
        : 1
      const ramp = 1 - (1 - open) ** 3
      core.scale.setScalar(split ? 1.64 - 0.79 * ramp : 1.64)
      hub.scale.setScalar(
        (split ? 1 - 0.425 * ramp : 1) + 0.018 * Math.sin(2 * t),
      )
      hub.position.y =
        0.018 * Math.sin(t * 2) + (split ? 0.23 : 0) + 0.07 * energy
      pulse.material.opacity = 0.61 + 0.24 * Math.cos(t * 2.7) + 0.21 * energy
      if (!split) return
      ring.scale.setScalar(
        0.32 + 0.68 * ramp + 0.06 * Math.sin(open * Math.PI * 3) * (1 - open),
      )
      ring.position.y = Math.sin(open * Math.PI) * 0.52
      hub.position.y += ring.position.y
      const age = Math.max(0, Math.min(1, (ms - start) / 315))
      ring.rotation.y =
        step * 2 * (1 - ramp) + from * (1 - age) ** 2 * (1 - 1.6 * age)
    },
  }
}
