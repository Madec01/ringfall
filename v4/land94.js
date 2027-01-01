import * as T from 'three'
import { xy72, height72 } from './terrain72.js'
import { caravan } from './travel76.js'

// Scatter small folded leaves on the actual crown triangles once per species.
export function canopy(source, pine) {
  const { position: p, color: c } = source.attributes,
    points = [],
    colors = []
  for (let i = 0; i < p.count; i++) {
    points.push(p.getX(i), p.getY(i), p.getZ(i))
    colors.push(c.getX(i), c.getY(i), c.getZ(i))
  }
  let seed = 9034
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  for (let i = 0; i < p.count; i += 3) {
    if (p.getY(i) < 0.19 || c.getY(i) < c.getX(i) * 0.83) continue
    const a = new T.Vector3().fromBufferAttribute(p, i),
      b = new T.Vector3().fromBufferAttribute(p, i + 1),
      d = new T.Vector3().fromBufferAttribute(p, i + 2)
    const n = Math.min(
      18,
      Math.ceil(new T.Triangle(a, b, d).getArea() * (pine ? 450 : 330)),
    )
    for (let j = 0; j < n; j++) {
      const v = a
        .clone()
        .lerp(b, rand())
        .lerp(d, 1 - Math.sqrt(rand()))
      const u = Math.atan2(v.z, v.x) + rand() - 0.5,
        r = (0.018 + rand() * 0.044) * (pine ? 0.92 : 1),
        x = r * Math.cos(u),
        z = r * Math.sin(u),
        h = pine ? -r * 0.9 : r * (rand() - 0.18)
      const l = [v.x - z * 0.48, v.y, v.z + x * 0.48],
        right = [v.x + z * 0.48, v.y, v.z - x * 0.48]
      const peak = [v.x + x * 0.48, v.y + 0.028, v.z + z * 0.48],
        tip = [v.x + x, v.y + h, v.z + z]
      points.push(...l, ...peak, ...tip, ...peak, ...right, ...tip)
      const k = 0.74 + 0.63 * rand()
      for (const f of [0.83, 1.14, 1.3, 1, 0.71, 1.18])
        colors.push(c.getX(i) * k * f, c.getY(i) * k * f, c.getZ(i) * k * f)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

export function country(scene, time, low) {
  const root = new T.Group()
  scene.add(root)
  const shapes = [
    new T.SphereGeometry(1, 9, 6),
    new T.BoxGeometry(),
    new T.CylinderGeometry(1, 1, 1, 10),
    new T.TorusGeometry(1, 0.17, 6, 16),
  ]
  const meshes = shapes.map((g) => {
    const m = new T.InstancedMesh(g, new T.MeshLambertMaterial(), 256)
    m.frustumCulled = false
    m.count = 0
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(m)
    return m
  })
  const tmp = new T.Object3D(),
    color = new T.Color()
  function part(i, h, x, y, z, w, v, d, rz = 0, ry = 0, rx = 0) {
    const m = meshes[i],
      j = m.count++
    tmp.position.set(x, y, z)
    tmp.scale.set(w, v, d)
    tmp.rotation.set(rx, ry, rz, 'YXZ')
    tmp.updateMatrix()
    m.setMatrixAt(j, tmp.matrix)
    m.setColorAt(j, color.setHex(h))
  }
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const ctx = canvas.getContext('2d'),
    g = ctx.createRadialGradient(48, 48, 1, 48, 48, 48)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.46, '#ffffff8a')
  g.addColorStop(1, '#ffffff00')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 96, 96)
  const stamp = new T.CanvasTexture(canvas)
  function haze(opacity, blend) {
    const m = new T.InstancedMesh(
      new T.PlaneGeometry(),
      new T.MeshBasicMaterial({
        transparent: true,
        opacity,
        map: stamp,
        blending: blend,
        depthWrite: false,
      }),
      1024,
    )
    m.frustumCulled = false
    m.count = 0
    root.add(m)
    return m
  }
  const dark = haze(0.69, T.NormalBlending),
    steam = haze(0.35, T.NormalBlending),
    gold = haze(0.78, T.AdditiveBlending)
  function splat(m, x, y, z, w, h, ink) {
    if (m.count >= 1024) return
    tmp.position.set(x, y, z)
    tmp.scale.set(w, h, 1)
    if (m === dark) tmp.rotation.set(-Math.PI / 2, 0, 0.52)
    else tmp.quaternion.copy(camera.quaternion)
    tmp.updateMatrix()
    m.setMatrixAt(m.count, tmp.matrix)
    m.setColorAt(m.count++, color.setHex(ink))
  }
  let camera,
    sites = [],
    herds = [],
    cart = null,
    signature
  function update(w, seen, tiles) {
    root.visible = !w.surface
    if (w.surface) {
      signature = null
      return
    }
    const sig = [w.day, w.pos, ...seen].join(',')
    if (signature === sig) return
    signature = sig
    sites = []
    herds = []
    cart = null
    dark.count = 0
    for (const c of w.cells) {
      if (!seen.has(c.id)) continue
      const [x, z] = xy72(c),
        y = height72(c)
      for (const p of tiles.get(c.id)?.geometry.userData.props || []) {
        const tree = p.name.startsWith('Bois35')
        if (
          tree ||
          ['Auberge', 'Colombages', 'Moulin', 'Pecheur'].includes(p.name)
        ) {
          const r = p.size * (tree ? 0.96 : 0.65)
          splat(
            dark,
            p.x + r * 0.15,
            y + 0.017,
            p.z - r * 0.12,
            r,
            r * 0.75,
            0x151524,
          )
        }
      }
      if (['village', 'mill', 'camp'].includes(c.site?.kind))
        sites.push({ x, y, z, kind: c.site.kind })
      if (c.site?.key === caravan(w)) cart = { x, y, z }
      if (
        !c.site &&
        !c.land &&
        c.terrain === 'plain' &&
        c.id !== w.pos &&
        c.id % 7 === 0
      )
        herds.push({
          x,
          y,
          z,
          id: c.id,
          d: Math.hypot(
            x - xy72(w.cells[w.pos])[0],
            z - xy72(w.cells[w.pos])[1],
          ),
        })
    }
    herds.sort((a, b) => a.d - b.d)
    herds.length = Math.min(herds.length, low ? 1 : 4)
    dark.instanceMatrix.needsUpdate = true
    if (dark.instanceColor) dark.instanceColor.needsUpdate = true
  }
  function animal(x, y, z, t, horse) {
    const coat = horse ? 0x68351f : 0xb3642d,
      legs = 0x42241b
    const f = horse ? 0 : Math.sin(t) * 0.12
    y += 0.016
    part(0, coat, x, y + 0.214, z, 0.177, 0.088, 0.074)
    part(
      0,
      coat,
      x + 0.135,
      y + 0.295 + f * 0.42,
      z,
      0.059,
      0.127,
      0.053,
      -0.42 - f * 4,
    )
    part(
      0,
      coat,
      x + 0.207 - f * 0.25,
      y + 0.38 + f,
      z,
      0.081,
      0.052,
      0.045,
      0.02 + f * 3,
    )
    part(0, legs, x + 0.276 - f * 0.25, y + 0.37 + f, z, 0.025, 0.028, 0.034)
    part(
      0,
      horse ? legs : 0xffe6bc,
      x - 0.177,
      y + 0.206,
      z,
      0.033,
      0.062,
      0.025,
      -0.41,
    )
    for (const side of [-1, 1]) {
      for (const i of [-1, 1]) {
        const s = horse
          ? 0.15 * Math.sin(t * 5) * i * side
          : Math.sin(t * 2.7) * i * side * 0.17
        part(
          2,
          legs,
          x + i * 0.107 + s * 0.08,
          y + 0.105,
          z + 0.043 * side,
          0.015,
          0.218,
          0.015,
          s,
        )
      }
      part(
        0,
        coat,
        x + 0.18 - f * 0.25,
        y + 0.435 + f,
        z + 0.036 * side,
        0.019,
        0.042,
        0.016,
        0.43,
      )
      if (!horse) {
        part(
          2,
          0xecc78d,
          x + 0.15 - f * 0.25,
          y + 0.483 + f,
          z + 0.057 * side,
          0.009,
          0.167,
          0.009,
          0.62,
          0,
          side * 0.37,
        )
        part(
          2,
          0xecc78d,
          x + 0.157 - f * 0.25,
          y + 0.514 + f,
          z + 0.07 * side,
          0.007,
          0.072,
          0.007,
          -0.17,
        )
      }
    }
  }
  function tick(cam) {
    if (!root.visible) return
    camera = cam
    const t = time.value
    for (const m of [...meshes, steam, gold]) m.count = 0
    for (const { x, y, z, kind } of sites) {
      const camp = kind === 'camp'
      if (!low)
        for (let i = 0; i < 8; i++) {
          const a = (i / 8 + t * 0.31) % 1
          splat(
            steam,
            x + (camp ? 0 : -0.43) + a * 0.26 + Math.sin(7 * a + t) * 0.04,
            y + (camp ? 0.25 : 0.89) + a * 0.74,
            z + (camp ? 0 : -0.32),
            0.14 + 0.32 * a,
            0.16 + 0.28 * a,
            0xd4c0ad,
          )
        }
      if (camp) splat(gold, x, y + 0.19, z, 0.6, 0.54, 0xff8821)
      else
        for (const i of [-1, 1])
          splat(gold, x + i * 0.39, y + 0.24, z + 0.05, 0.34, 0.32, 0xffab45)
    }
    for (const { x, y, z, id } of herds)
      animal(
        x + 0.21 * Math.sin(t * 0.51 + id),
        y,
        z + 0.15,
        t * 0.92 + id,
        false,
      )
    if (cart) {
      const x = cart.x - 0.63 + 0.18 * Math.sin(t * 0.83),
        y = cart.y + 0.02,
        z = cart.z + 0.59
      part(1, 0x613925, x, y + 0.145, z, 0.48, 0.088, 0.286)
      part(2, 0xf5c078, x, y + 0.263, z, 0.17, 0.41, 0.154, Math.PI / 2)
      for (let i = -1; i <= 1; i++)
        part(
          3,
          0x864423,
          x + i * 0.166,
          y + 0.262,
          z,
          0.16,
          0.16,
          0.16,
          0,
          Math.PI / 2,
        )
      for (const i of [-1, 1])
        for (const j of [-1, 1])
          part(
            3,
            0x45261a,
            x + i * 0.146,
            y + 0.107,
            z + j * 0.146,
            0.096,
            0.096,
            0.096,
          )
      animal(x + 0.45, y, z, t, true)
    }
    if (!low)
      for (const { x, y, z } of sites.slice(0, 2))
        for (let i = 0; i < 3; i++) {
          const a = t * 0.55 + i * 0.43,
            flap = Math.sin(t * 8 + i) * 0.54
          for (const s of [-1, 1])
            part(
              0,
              0x2d2331,
              x + 0.84 * Math.cos(a) + s * 0.062,
              y + 1.32 + 0.14 * Math.sin(a + i),
              z + 0.75 * Math.sin(a),
              0.082,
              0.012,
              0.027,
              s * flap,
            )
        }
    for (const m of [...meshes, steam, gold]) {
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
  }
  return {
    update,
    tick,
    dispose() {
      stamp.dispose()
      for (const m of [...meshes, steam, gold, dark]) {
        m.geometry.dispose()
        m.material.dispose()
        m.dispose()
      }
    },
  }
}
