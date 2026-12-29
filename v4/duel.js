import { sigils } from './legend.js'
import { paint, line, disc } from '../wheel.js'
import * as T from 'three'
import { impulse, smooth } from '../scene.js'

// Model-space animation. The arrow crosses the same seats as the miniatures,
// and the hammer's descending head reaches the defender at 42% of the clip.
function laurels(won) {
  return paint(512, 1, (c) => {
    const pale = won ? '#ffde81' : '#ff734e'
    const g = c.createRadialGradient(0, 0, 0.03, 0, 0, 0.97)
    g.addColorStop(0, won ? '#724115' : '#821d14')
    g.addColorStop(0.8, '#180f18')
    g.addColorStop(1, '#0e061000')
    disc(c, 0, 0, 1, g)
    line(c, 0.83, 0.012, pale)
    line(c, 0.8, 0.005, pale)
    c.fillStyle = pale
    for (let j = 0; j < 48; j++) {
      c.rotate(Math.PI / 24)
      if (j % 6 === 0) disc(c, 0, 0.86, 0.017, pale)
      else c.fillRect(-0.006, 0.84, 0.012, 0.03)
    }
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      line(c, 0.624, 0.012, pale, -1, 1.67)
      for (let j = 0; j < 11; j++) {
        c.save()
        c.rotate(1.48 - j * 0.22)
        c.translate(0.624, 0)
        for (let sign of [-1, 1]) {
          c.scale(sign, 1)
          c.beginPath()
          c.moveTo(0, 0)
          c.quadraticCurveTo(0.054, -0.02, 0.105, -0.18)
          c.quadraticCurveTo(0, -0.089, 0, 0)
          c.fill()
        }
        c.restore()
      }
      c.restore()
    }
    if (!won) c.rotate(Math.PI)
    c.fillStyle = won ? '#fffbd9' : '#ffd5ba'
    c.shadowColor = won ? '#ffad04' : '#ff4422'
    c.shadowBlur = 14
    c.fill(
      new Path2D(
        'M0 -.71 L.092 -.49 L.075 -.05 L.02 -.1 L-.09 -.04 L-.09 -.49Z',
      ),
    )
    if (!won) {
      c.translate(-0.092, 0.075)
      c.rotate(0.19)
    }
    c.fill(
      new Path2D(
        'M-.09 -.035 L.02 -.09 L.075 -.04 V.24 H.23 L.32 .16 L.31 .33 H.054 V.54 L.089 .6 L0 .71 L-.089 .6 L-.054 .54 V.33 H-.31 L-.32 .16 L-.23 .24 H-.09Z',
      ),
    )
    c.shadowBlur = 0
    c.fillStyle = pale
    c.fill(new Path2D('M0 -.59 L.07 -.47 L.048 -.13 L0 -.17Z'))
    disc(c, 0, 0.282, 0.088, '#592d12')
    disc(c, 0, 0.282, 0.057, pale)
  })
}
export function duel(world, camera) {
  const root = new T.Group()
  world.add(root)
  function rig() {
    const m = new T.Group()
    root.add(m)
    return m
  }
  function shape(parent, geometry, color, x, y, z, glow = false) {
    const mat = new T.MeshBasicMaterial({
      color,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      blending: glow ? T.AdditiveBlending : T.NormalBlending,
    })
    const m = new T.Mesh(geometry, mat)
    parent.add(m)
    m.position.set(x, y, z)
    return m
  }
  function fade(group, alpha) {
    group.visible = alpha > 0
    if (group.visible)
      for (const m of group.children) m.material.opacity = alpha
  }
  const emblems = [false, true].map((won) => {
    const mesh = shape(
      root,
      new T.PlaneGeometry(5.5, 5.5),
      0xffffff,
      0,
      1.68,
      0.7,
    )
    mesh.material.map = laurels(won)
    mesh.material.depthTest = false
    mesh.renderOrder = 10
    return mesh
  })
  const arrow = rig(),
    gold = 0xffd568
  shape(arrow, new T.CylinderGeometry(0.06, 0.07, 2.13, 8), gold, 0, -0.12, 0)
  shape(arrow, new T.ConeGeometry(0.32, 0.77, 4), 0xfff6d5, 0, 1.04, 0)
  for (let j = 0; j < 4; j++) {
    const a = (j * Math.PI) / 2
    const vane = shape(
      arrow,
      new T.BoxGeometry(0.23, 0.58, 0.04),
      j % 2 ? 0xf9aa47 : 0xfdf1c4,
      Math.cos(a) * 0.1,
      -0.92,
      -Math.sin(a) * 0.1,
    )
    vane.rotation.order = 'YXZ'
    vane.rotation.y = a
    vane.rotation.z = 0.36
  }
  shape(
    arrow,
    new T.ConeGeometry(0.078, 2.5, 6),
    0xf18828,
    0,
    -1.62,
    0,
    true,
  ).rotation.x = Math.PI
  // Spectral bow, two tapered limbs and a string pulled back to the nock.
  const recurve = rig()
  const strings = []
  for (const side of [-1, 1]) {
    const limb = new T.CatmullRomCurve3([
      new T.Vector3(0, 0, 0),
      new T.Vector3(side * 0.48, 0.18, 0),
      new T.Vector3(side * 1.04, -0.09, 0),
      new T.Vector3(side * 1.32, -0.4, 0),
      new T.Vector3(side * 1.52, -0.32, 0),
    ])
    shape(recurve, new T.TubeGeometry(limb, 18, 0.067, 5, false), gold, 0, 0, 0)
    shape(
      recurve,
      new T.OctahedronGeometry(0.15),
      0x92f4ff,
      side * 1.52,
      -0.32,
      0,
      true,
    )
    strings.push(
      shape(
        recurve,
        new T.CylinderGeometry(0.026, 0.026, 1, 5),
        0xf4ffff,
        side * 0.76,
        0,
        0,
        true,
      ),
    )
  }
  const pierce = rig()
  for (let j = 0; j < 3; j++) {
    const spark = shape(
      pierce,
      new T.OctahedronGeometry(1),
      j === 0 ? 0xfff2d1 : gold,
      j === 0 ? 0 : j === 1 ? 0.24 : -0.24,
      0,
      0,
      true,
    )
    spark.scale.set(j === 0 ? 0.14 : 0.042, j === 0 ? 1.86 : 1.13, 0.052)
  }
  const hammer = rig()
  shape(hammer, new T.CylinderGeometry(0.085, 0.07, 2.23, 7), gold, 0, -1, 0)
  shape(hammer, new T.BoxGeometry(1.7, 0.76, 0.68), 0xb5561e, 0, 0, 0)
  for (const i of [-1, 1]) {
    shape(
      hammer,
      new T.CylinderGeometry(0.64, 0.6, 0.34, 8),
      gold,
      i * 0.84,
      0,
      0,
    ).rotation.z = Math.PI / 2
    shape(hammer, new T.BoxGeometry(0.08, 0.81, 0.76), 0xffdb9b, i * 0.42, 0, 0)
  }
  shape(hammer, new T.OctahedronGeometry(0.41), 0xffffd1, 0, 0, 0.4)
  for (const m of hammer.children) {
    const base = m.material.color
    m.material.dispose()
    m.material = new T.MeshStandardMaterial({
      color: base,
      emissive: base,
      emissiveIntensity: 0.13,
      metalness: 0.48,
      roughness: 0.36,
      transparent: true,
    })
  }
  hammer.scale.setScalar(0.91)
  const sweep = rig()
  for (let i = 0; i < 3; i++) {
    const mesh = shape(
      sweep,
      new T.RingGeometry(
        1.28 + i * 0.1,
        1.37 + i * 0.1,
        40,
        1,
        0,
        2.6 - i * 0.6,
      ),
      i === 0 ? 0xffefb8 : 0xff7c1f,
      0,
      0,
      0,
      true,
    )
    mesh.rotation.z = i * 0.6
  }
  const shield = rig()
  const guard = new T.Shape()
  guard.moveTo(0, 1.26)
  guard.lineTo(1, 0.85)
  guard.bezierCurveTo(1, -0.55, 0.65, -1, 0, -1.36)
  guard.bezierCurveTo(-0.65, -1, -1, -0.55, -1, 0.85)
  guard.closePath()
  const pane = shape(shield, new T.ShapeGeometry(guard), 0x006ace, 0, 0, 0)
  const rim = shape(
    shield,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        guard.getPoints(12).map((v) => new T.Vector3(v.x, v.y, 0)),
        true,
      ),
      48,
      0.052,
      5,
      true,
    ),
    0x84f4ff,
    0,
    0,
    0.02,
    true,
  )
  shape(
    shield,
    new T.OctahedronGeometry(0.35),
    0xa2e9ff,
    0,
    0,
    0.18,
    true,
  ).scale.set(0.7, 1.9, 1)
  const star = rig()
  for (let i = 0; i < 4; i++) {
    const ray = shape(
      star,
      new T.OctahedronGeometry(1),
      i % 2 ? 0x16dccb : 0xe9ffdc,
      0,
      0,
      0,
      true,
    )
    ray.rotation.z = (i * Math.PI) / 4
    ray.scale.set(0.088, i % 2 ? 1 : 1.75, 0.074)
  }
  const fragments = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    40,
  )
  const mote = new T.Object3D(),
    color = new T.Color(),
    up = new T.Vector3(0, 1, 0),
    dir = new T.Vector3()
  fragments.frustumCulled = false
  root.add(fragments)
  function scatter(x, z, p, mode, winner) {
    const pieces = mode === 'glass',
      heat = mode === 'fire',
      end = mode === 'end'
    fragments.visible = true
    fragments.count = end ? 40 : heat ? 30 : 20
    fragments.material.opacity = impulse(0, 0.15, 1, p)
    for (let i = 0; i < fragments.count; i++) {
      const j = i % 5
      const a = i * 2.39996 + (end ? 1.7 * p : heat ? 0.6 * p : 0)
      const u = heat ? (p + j * 0.13) % 1 : p
      const r = end
        ? (1.5 + j * 0.7) * (winner ? 1 - p * 0.65 : 0.31 + p)
        : heat
          ? 0.18 + j * 0.17
          : pieces
            ? 0.68 + u * (1 + j * 0.29)
            : 1.24 + u * 1.35
      const y = end
        ? (winner ? u * 3.1 : 3.1 * (1 - u)) + 0.28
        : heat
          ? 0.67 + u * (1.63 + j * 0.49)
          : pieces
            ? 1.5 + (1 + j * 0.55) * u - 3.1 * u * u
            : 0.42 + 1.6 * u - 2.7 * u * u
      mote.position.set(x + r * Math.sin(a), y, z + r * Math.cos(a))
      if (heat) mote.rotation.set(0.16, a, 0.1 * Math.cos(i + p * 9))
      else mote.rotation.set(u * 4, a, u * 8)
      const size = heat ? Math.sin(u * Math.PI) : 1 - p * 0.48
      if (pieces) mote.scale.set(0.16, 0.27, 0.055)
      else if (heat) mote.scale.set(0.148, 0.54, 0.137)
      else if (end) mote.scale.set(0.052, 0.24, 0.046)
      else mote.scale.set(0.089, 0.12, 0.17)
      mote.scale.multiplyScalar(size)
      mote.updateMatrix()
      fragments.setMatrixAt(i, mote.matrix)
      color.setHex(
        pieces
          ? i % 2
            ? 0x56bfff
            : 0xafffff
          : heat
            ? u > 0.45
              ? 0xf33a0a
              : 0xff9f28
            : end
              ? winner
                ? gold
                : 0xc41c24
              : 0xf8a43a,
      )
      fragments.setColorAt(i, color)
    }
    fragments.instanceMatrix.needsUpdate =
      fragments.instanceColor.needsUpdate = true
  }
  function frame(zoom, dx, dz) {
    if (camera.zoom !== zoom) {
      camera.zoom = zoom
      camera.updateProjectionMatrix()
    }
    camera.position.set(dx, 15, 10 + dz)
  }
  return (event, p, spots, finish, entrance = 0) => {
    root.visible = !!finish || (!!event && p < 1)
    if (!root.visible) {
      frame(1 + 0.136 * entrance, 0, 0.51 * entrance)
      return
    }
    for (const o of root.children) o.visible = false
    if (finish) {
      const { won, u } = finish
      const a = impulse(0, 0.34, 1, u)
      scatter(0, 0, u, 'end', won)
      const m = emblems[Number(won)]
      m.visible = true
      m.material.opacity = smooth(0, 0.29, u) * (1 - smooth(0.71, 1, u))
      m.scale.setScalar(
        0.38 + 0.65 * smooth(0, 0.29, u) + 0.04 * Math.sin(6 * u),
      )
      m.rotation.set(
        -0.98 + (won ? 1 : -1) * 0.92 * (1 - smooth(0, 0.33, u)),
        0,
        (won ? 1 : -1) * 0.28 * (1 - smooth(0.04, 0.4, u)),
      )
      frame(1 + 0.028 * a, 0, (won ? 0.11 : -0.2) * a)
      return
    }
    const [x, z] = spots[event.actor],
      [tx, tz] = spots[event.target]
    const bow = event.action === 'Arc',
      heavy = event.action === 'Marteau',
      cut = event.action === 'Épée'
    const fire = event.element === 'Feu'
    const dx = tx - x,
      dz = tz - z,
      dist = Math.max(0.01, Math.hypot(dx, dz))
    const rise =
      impulse(0.08, 0.43, 0.98, p) *
      (heavy || event.weak ? 0.062 : fire ? 0.042 : 0.017)
    const shock =
      impulse(0.406, 0.455, 0.66, p) * (heavy ? 0.133 : event.weak ? 0.076 : 0)
    if (event.lethal) {
      // Keep the contact point in frame, even for the left and right seats.
      const close = impulse(0.04, 0.44, 1, p)
      const zoom = 1 + 0.286 * close
      const pan = 0.41 * close
      frame(
        zoom,
        (tx - (0.56 * dx) / dist) * pan + 0.053 * shock,
        (tz - 1.18 - (0.56 * dz) / dist) * pan,
      )
    } else
      frame(
        1 + rise,
        tx * rise + shock * Math.sin(p * 69),
        tz * rise * 2.45 + shock * Math.cos(p * 82),
      )
    if (bow) {
      const draw = impulse(0, 0.134, 0.209, p)
      fade(recurve, impulse(0, 0.118, 0.355, p))
      recurve.position.set(x + (1.23 * dx) / dist, 1.32, z + (1.23 * dz) / dist)
      recurve.quaternion.setFromUnitVectors(up, dir.set(dx, 0, dz).normalize())
      for (let j = 0; j < 2; j++) {
        const thread = strings[j]
        thread.position.y = -0.32 - draw * 0.49
        thread.rotation.z = (j === 0 ? 1 : -1) * Math.atan2(1.52, draw * 0.98)
        thread.scale.y = Math.hypot(1.52, draw * 0.98)
      }
    }
    if (bow && p > 0.13 && p < 0.53) {
      const u = smooth(0.13, 0.426, p),
        s = 1.6 * Math.sin(Math.PI * u),
        sway = 0.82 * Math.sin(Math.PI * u)
      fade(arrow, impulse(0.085, 0.21, 0.53, p))
      arrow.position.set(
        x + u * dx - (sway * dz) / dist,
        1.4 + s,
        z + u * dz + (sway * dx) / dist,
      )
      const offset = (0.82 * Math.PI * Math.cos(Math.PI * u)) / dist
      dir
        .set(
          dx - offset * dz,
          Math.PI * 1.6 * Math.cos(Math.PI * u),
          dz + offset * dx,
        )
        .normalize()
      arrow.quaternion.setFromUnitVectors(up, dir)
    }
    if (heavy) {
      const v = smooth(0.28, 0.432, p)
      fade(hammer, impulse(0.19, 0.337, 0.56, p))
      hammer.position.set(
        tx - (1.11 * dx) / dist - 0.65 * (1 - v),
        0.82 + (1 - v) * 2.15,
        tz - (1.11 * dz) / dist,
      )
      hammer.rotation.set(-0.83, 0.5, 1.25 - v * 2.5)
    }
    if (cut && event.thrust) {
      fade(pierce, impulse(0.245, 0.42, 0.714, p))
      const q = 2.39 - 3.15 * smooth(0.28, 0.55, p)
      pierce.position.set(tx - (q * dx) / dist, 1.17, tz - (q * dz) / dist)
      pierce.quaternion.setFromUnitVectors(
        up,
        dir.set(dx, 0.13, dz).normalize(),
      )
    } else if (cut) {
      // La traînée des armes reprend le métal du héros.
      const tone = sigils[event.job] || 0xff7c1f
      for (const blade of sweep.children)
        blade.material.color.setHex(
          blade === sweep.children[0] ? 0xffefb8 : tone,
        )
      fade(sweep, impulse(0.25, 0.414, 0.59, p))
      sweep.position.set(tx - dx / dist, 1.22, tz - dz / dist)
      sweep.rotation.set(
        -0.94,
        -0.35,
        (event.actor ? 1 : -1) * ((p - 0.25) * 11 + 0.3),
      )
    }
    if (event.blocked || event.action === 'Bouclier') {
      const a = impulse(0.06, 0.365, event.shattered ? 0.53 : 0.91, p)
      fade(shield, a)
      pane.material.opacity = 0.52 * a
      rim.material.opacity = a
      shield.position.set(tx - (0.45 * dx) / dist, 1.4, tz - (0.45 * dz) / dist)
      shield.rotation.set(-0.9, 0.26 * Math.cos(p * 8), 0)
      shield.scale.setScalar(0.36 + 0.67 * smooth(0.06, 0.32, p))
    }
    if (event.weak) {
      const a = impulse(0.4, 0.484, 0.77, p)
      fade(star, a)
      star.position.set(tx, 1.36, tz)
      star.scale.setScalar(0.31 + 0.67 * a)
      star.rotation.set(-1, 0, 0.28 + p)
    }
    if (p > 0.4 && (heavy || fire || event.shattered))
      scatter(
        tx,
        tz,
        (p - 0.4) / 0.6,
        event.shattered ? 'glass' : fire ? 'fire' : 'rock',
      )
  }
}
