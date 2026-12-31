import * as T from 'three'
import { body, flat, paint, disc, trim, sector } from '../wheel.js'
const step = Math.PI / 4
const ease = T.MathUtils.smoothstep
const colors = ['#7bfff1', '#ff9678', '#ffe399']

export function shared(s) {
  const origin = s.crystal?.origins
  return (
    !!origin &&
    s.ids.length === 8 &&
    [3, 3, 2].every(
      (n, k) => s.ids.filter((id) => origin[id] === k).length === n,
    )
  )
}

// Axial transforms in the same orientation as the combat rotor. The two
// contributors approach from opposite sides, the site rises from the hub.
export function rotation(ids, owners, target) {
  const index = ids.findIndex(
    (id, i) => owners[id] === 0 && owners[ids[(i + 1) & 7]] === 0,
  )
  return (((index + target - 3 + 4) & 7) - 4) * step
}
export function flight(u, k, slot, rotation = 0) {
  const place = k === 2,
    side = k === 0 ? 1 : -1
  const p = place ? ease(u, 0.53, 0.72) : ease(u, 0.27, 0.54)
  const spread = 1 - p
  const turn = place ? 0 : side * (0.56 - 0.7 * ease(u, 0, 0.37)) * spread
  return {
    x: place ? 0 : -side * 1.52 * spread,
    z: place ? 0 : side * 3.13 * spread,
    y: place
      ? 1.32 * spread
      : 0.39 * spread +
        (p === 1 ? 0 : Math.sin(Math.PI * p)) * (k === 0 ? 1.52 : 0.73),
    angle: -slot * step + turn + rotation * (1 - ease(u, 0.53, 0.79)),
    size: place ? p : 1 - 0.438 * spread,
  }
}

function stamp(c, k, r) {
  c.fillStyle = colors[k]
  c.beginPath()
  if (k === 0) c.arc(0, 0, r, 0, Math.PI * 2)
  else if (k === 1) {
    c.moveTo(0, -r * 1.17)
    c.lineTo(r, r * 0.8)
    c.lineTo(-r, r * 0.8)
    c.closePath()
  } else c.rect(-r * 0.85, -r * 0.85, r * 1.7, r * 1.7)
  c.fill()
}
function disk(brass, k) {
  const g = new T.Group()
  body(g, brass)
  flat(
    g,
    0,
    4.52,
    0.012,
    paint(512, 4.52, (c) => {
      disc(c, 0, 0, 4.52, '#18131d')
      for (let i = 0; i < 8; i++) {
        sector(c, 1.76, 4.39, 0.37)
        c.strokeStyle = '#896344'
        c.lineWidth = 0.043
        c.stroke()
        disc(c, 0, -3, 0.26, '#362836')
        c.strokeStyle = '#5e493e'
        c.lineWidth = 0.025
        for (let j = 0; j < 7; j++) {
          c.beginPath()
          c.moveTo(-0.53 + j * 0.17, -3.97)
          c.lineTo(-0.3 + j * 0.1, -2.16)
          c.stroke()
        }
        c.rotate(step)
      }
      trim(c, 1.6, 0.044)
      trim(c, 4.43, 0.09)
      for (let i = 0; i < 48; i++) {
        c.fillStyle = i % 3 ? '#ae7951' : colors[k]
        c.fillRect(-0.032, -1.48, 0.064, 0.24)
        c.rotate(Math.PI / 24)
      }
      trim(c, 1.13, 0.089)
      c.shadowColor = colors[k]
      c.shadowBlur = 23
      stamp(c, k, 0.59)
    }),
  )
  return g
}

export function fusion(brass, mounts, panel, shape) {
  const group = new T.Group(),
    bases = [disk(brass, 0), disk(brass, 1)]
  group.add(...bases)
  const marks = colors.map((color, k) =>
    paint(256, 4.5, (c) => {
      c.strokeStyle = color
      c.lineWidth = 0.11
      sector(c, 1.78, 4.39, 0.359)
      c.stroke()
      c.translate(0, -3.95)
      disc(c, 0, 0, 0.394, '#110e18')
      stamp(c, k, 0.233)
    }),
  )
  const plates = Array.from({ length: 8 }, (_, i) => {
    const piece = new T.Group()
    const tile = new T.Mesh(mounts.geometry, brass)
    const facing = shape.clone().rotateX(-Math.PI / 2)
    const face = new T.Mesh(
      facing,
      new T.MeshBasicMaterial({ map: panel.material.map }),
    )
    face.position.y = 0.211
    const emblem = flat(piece, 1.69, 4.5, 0.272, marks[0], {
      transparent: true,
      depthWrite: false,
    })
    piece.add(tile, face)
    group.add(piece)
    return { piece, emblem, uv: facing.attributes.uv, i }
  })
  let active = false
  group.visible = false
  return {
    group,
    frame(u, original, owners, target) {
      if (u >= 0.91 && !active) return
      active = u < 0.91
      group.visible = active
      mounts.visible = panel.visible = !active
      if (!active) return
      const offset = rotation(original, owners, target)
      for (let k = 0; k < 2; k++) {
        const g = bases[k],
          p = flight(u, k, 0, offset)
        g.position.set(p.x, 0.39, p.z)
        g.scale.setScalar(0.562 * (1 - ease(u, 0.29, 0.51)))
        g.rotation.y = p.angle
        g.visible = u < 0.51
      }
      for (const { piece, emblem, uv, i } of plates) {
        const k = owners[original[i]],
          p = flight(u, k, (i + target) & 7, offset)
        piece.visible = p.size > 0.01
        piece.position.set(p.x, p.y, p.z)
        piece.rotation.y = p.angle
        piece.scale.setScalar(p.size)
        emblem.material.map = marks[k]
        emblem.material.opacity = 1 - ease(u, 0.856, 0.91)
        const c = Math.cos(p.angle),
          s = -Math.sin(p.angle)
        for (let j = 0; j < uv.count; j++) {
          const x = shape.attributes.position.getX(j),
            z = 3.22 - shape.attributes.position.getY(j)
          uv.setXY(
            j,
            ((i % 4) + 0.5) / 4 + (c * x - s * z) / 15,
            1 - (Math.floor(i / 4) + 0.5) / 4 - (s * x + c * z) / 15,
          )
        }
        uv.needsUpdate = true
      }
    },
  }
}
