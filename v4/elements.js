import * as T from 'three'
import { paint, disc, gradient } from '../wheel.js'
import { impulse, smooth } from '../scene.js'

const palette = {
  Foudre: [0x8171ff, 0x6adbff, 0xf6ffff],
  Feu: [0xf22508, 0xff7900, 0xffef79],
  Eau: [0x046beb, 0x09d1f6, 0xcfffff],
  Glace: [0x197cfe, 0x74edff, 0xeaffff],
  Terre: [0x733727, 0xd17731, 0xffdf8d],
  Ombre: [0x410a6b, 0x9413ee, 0xe79bff],
  Poison: [0x57ad12, 0xaff23a, 0xeaffe0],
  Lumière: [0xff9137, 0xffdd52, 0xfffeed],
  Garde: [0x245dcb, 0x67d9ff, 0xeeffff],
  Soin: [0x10ac67, 0x64ffb9, 0xefffc4],
}
export function schoolOf(e) {
  if (!e || e.action === 'Vide') return null
  if (e.reaction === 'shock' || e.reaction === 'reflect') return 'Foudre'
  if (e.reaction === 'leech') return 'Ombre'
  if (e.reaction === 'purify') return 'Lumière'
  if (e.reaction === 'shatter') return 'Glace'
  if (e.action === 'Soin') return 'Soin'
  if (e.action === 'Bouclier') return 'Garde'
  return palette[e.element] ? e.element : e.staff ? 'Lumière' : null
}

// All lightning filaments are short luminous cylinders in world space.
// A second, wider blue shell gives the flash a coloured corona.
export function elements(world) {
  const temp = new T.Object3D(),
    color = new T.Color(),
    up = new T.Vector3(0, 1, 0),
    dir = new T.Vector3()
  const groups = []
  function bank(geo, count, additive, opacity = 1) {
    const mesh = new T.InstancedMesh(
      geo,
      new T.MeshBasicMaterial({
        transparent: true,
        opacity,
        depthWrite: false,
        blending: additive ? T.AdditiveBlending : T.NormalBlending,
      }),
      count,
    )
    mesh.frustumCulled = false
    mesh.visible = false
    mesh.renderOrder = additive ? 7 : 6
    world.add(mesh)
    groups.push(mesh)
    return mesh
  }
  const tube = new T.CylinderGeometry(1, 1, 1, 5, 1, true)
  const flash = bank(tube, 320, true),
    aura = bank(tube, 320, true, 0.23)
  const gems = bank(new T.OctahedronGeometry(1), 72, false)
  const foam = bank(new T.IcosahedronGeometry(1, 0), 56, true, 0.56)
  const rings = bank(
    new T.TorusGeometry(1, 0.034, 5, 40).rotateX(-Math.PI / 2),
    5,
    true,
    0.84,
  )
  const fog = bank(new T.PlaneGeometry(1, 1).rotateX(-0.98279), 48, true, 0.65)
  fog.material.map = paint(64, 1, (c) =>
    disc(
      c,
      0,
      0,
      1,
      gradient(c.createRadialGradient(0, 0, 0, 0, 0, 1), [
        '#ffffff',
        '#ffffff88',
        '#ffffff22',
        '#ffffff00',
      ]),
    ),
  )
  const dome = new T.Mesh(
    new T.IcosahedronGeometry(1.34, 1),
    new T.MeshBasicMaterial({
      transparent: true,
      wireframe: true,
      color: 0x74eaff,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  world.add(dome)
  function put(mesh, tint) {
    if (mesh.count >= mesh.instanceMatrix.count) return
    temp.updateMatrix()
    mesh.setMatrixAt(mesh.count, temp.matrix)
    mesh.setColorAt(mesh.count++, color.setHex(tint))
  }
  function mote(mesh, x, y, z, w, h, d, tint, angle = 0) {
    temp.position.set(x, y, z)
    temp.scale.set(w, h, d)
    temp.rotation.set(0, 0, angle)
    put(mesh, tint)
  }
  function line(x, y, z, tx, ty, tz, size, tint, bloom) {
    dir.set(tx - x, ty - y, tz - z)
    const length = dir.length()
    if (length <= 0.00001) return
    temp.position.set((x + tx) * 0.5, (y + ty) * 0.5, (z + tz) * 0.5)
    temp.quaternion.setFromUnitVectors(up, dir.normalize())
    temp.scale.set(size, length + size, size)
    put(flash, tint)
    if (bloom) {
      temp.scale.set(size * 3.4, length + size, size * 3.4)
      put(aura, bloom)
    }
  }
  let seed = 1
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296 - 0.5
  }
  function bolt(x, y, z, X, Y, Z, r, n, split) {
    let a = x,
      b = y,
      c = z
    for (let j = 1; j <= n; j++) {
      const h = j / n,
        spread = Math.sin(h * Math.PI) ** 0.45 * (split ? 0.95 : 0.53)
      const u = x + (X - x) * h + noise() * spread,
        v = y + (Y - y) * h + noise() * spread,
        w = z + (Z - z) * h + noise() * spread
      line(
        a,
        b,
        c,
        u,
        v,
        w,
        r * (1 - h * 0.55),
        split ? 0xdefaff : 0x87a5ff,
        0x514bff,
      )
      if (split && j % 5 === 3)
        bolt(
          u,
          v,
          w,
          u + noise() * 3,
          v + noise() * 2,
          w + noise() * 3,
          r * 0.4,
          5,
          false,
        )
      a = u
      b = v
      c = w
    }
  }
  return (e, p, spots, previous, slot) => {
    for (const mesh of groups) {
      mesh.visible = false
      mesh.count = 0
    }
    dome.visible = false
    const kind = schoolOf(e)
    if (!kind || p <= 0.04 || p >= 0.98) return
    const [dark, mid, bright] = palette[kind]
    const [sx, sz] = spots[e.actor],
      [x, z] = spots[e.target]
    const t = smooth(0.26, 0.97, p),
      pulse = impulse(0.18, 0.445, 0.98, p),
      energy = impulse(0.04, 0.38, 0.84, p)
    seed = (1 + Math.floor(p * 14)) * 2173
    const theta = (slot * Math.PI) / 4,
      bx = Math.sin(theta) * 3.1,
      bz = -Math.cos(theta) * 3.1
    const flare = (x, y, z, s, tint) => mote(fog, x, y, z, s, s, 1, tint)
    if (e.staff && p < 0.48) {
      for (let j = 0; j < 12; j++) {
        const f = smooth(0.12, 0.42, p - 0.006 * j)
        flare(
          sx + f * (x - sx),
          1.45 + 1.52 * Math.sin(f * Math.PI),
          sz + f * (z - sz),
          (0.98 - 0.065 * j) * energy,
          j ? mid : bright,
        )
      }
    }
    flare(sx, 1.43, sz, 2.1 * energy, mid)
    flare(x, 1.22, z, 3.8 * pulse, mid)
    if (kind === 'Foudre') {
      const head = smooth(0.09, 0.34, p)
      bolt(bx, 0.4, bz, sx, 1.51, sz, 0.071 * energy, 9, true)
      bolt(
        sx,
        1.51,
        sz,
        sx + (x - sx) * head,
        1.51,
        sz + (z - sz) * head,
        0.087 * energy,
        23,
        true,
      )
      if (p > 0.28) {
        bolt(x + 0.76, 6, z - 0.84, x, 0.32, z, 0.11 * pulse, 16, true)
        for (let i = 1; i < previous.length; i++) {
          if (
            i === e.target ||
            i === e.actor ||
            !previous[i].hp ||
            e.units[i].hp >= previous[i].hp
          )
            continue
          const [a, b] = spots[i]
          bolt(x, 1.4, z, a, 1.38, b, 0.093 * pulse, 18, true)
          flare(a, 1, b, 3 * pulse, mid)
        }
      }
    }
    if (kind === 'Garde') {
      dome.visible = true
      dome.material.opacity = 0.86 * pulse
      dome.position.set(x, 1.15, z)
      dome.scale.setScalar(0.67 + 0.48 * smooth(0.1, 0.45, p))
      dome.rotation.y = t * 1.1
    }
    if (kind === 'Eau' || kind === 'Soin' || kind === 'Garde')
      for (let j = 0; j < 3; j++) {
        const r = kind === 'Eau' ? t * (2.5 - j * 0.5) : 1.24 - 0.15 * j
        mote(
          rings,
          x,
          kind === 'Eau'
            ? 0.39 + Math.sin(j) * 0.15
            : 0.22 + (t + j * 0.2) * 1.48,
          z,
          r,
          r,
          r,
          j === 1 ? bright : mid,
        )
      }
    if (kind === 'Ombre') {
      for (let j = 0; j < 5; j++) {
        let a = x,
          b = 0.94,
          c = z
        for (let i = 1; i <= 16; i++) {
          const h = i / 16,
            q = h * 11 + t * 7 + j * 1.256,
            swirl = Math.sin(Math.PI * h)
          const u = x + (sx - x) * h + Math.cos(q) * swirl,
            v = 1 + swirl * (1.22 + Math.sin(q)),
            w = z + (sz - z) * h + Math.sin(q) * swirl
          line(a, b, c, u, v, w, 0.07 * energy * (1.2 - h), j ? dark : mid, mid)
          a = u
          b = v
          c = w
        }
      }
    }
    if (p > 0.24)
      for (let j = 0; j < 36; j++) {
        const a = j * 2.39996,
          u = (j % 7) / 7,
          k = Math.sin(a * 7),
          r = 0.61 + 0.52 * u
        const X = x + Math.sin(a) * r,
          Z = z + Math.cos(a) * r
        switch (kind) {
          case 'Feu': {
            if (j < 12) {
              let ax = X,
                ay = 0.25,
                az = Z
              for (let i = 1; i <= 9; i++) {
                const v = i / 9
                const q = v * 6 + t * 12 + j
                const fx = X + 0.25 * v * Math.cos(q),
                  fz = Z + 0.25 * v * Math.sin(q)
                const fy =
                  0.25 + v * (2.18 + 0.95 * Math.sin(10 * t + j) + k * 0.38)
                line(
                  ax,
                  ay,
                  az,
                  fx,
                  fy,
                  fz,
                  0.126 * pulse * (1.08 - v),
                  i < 3 ? bright : i < 5 ? mid : dark,
                  dark,
                )
                ax = fx
                ay = fy
                az = fz
              }
            }
            const rise = (t * 1.5 + u) % 1
            const f = 0.07 * pulse * (1 - rise)
            mote(
              foam,
              X + 0.38 * Math.sin(rise * 4 + j),
              0.4 + rise * (3.25 + k),
              Z,
              f,
              f * 2.2,
              f,
              bright,
              k * 0.46,
            )
            if (j % 2 === 0) flare(X, 0.34 + rise, Z, 1.52 * pulse, dark)
            break
          }
          case 'Eau': {
            const r = 0.8 + t * 1.4
            const v = Math.sin(Math.PI * t)
            const c = x + Math.sin(a) * r,
              d = z + Math.cos(a) * r,
              h = 0.3 + v * (1.5 + 0.87 * k)
            if (j < 12) {
              let ax = X,
                ay = 0.14,
                az = Z
              for (let i = 1; i <= 10; i++) {
                const u = i / 10
                const bx = X + (c - X) * u,
                  by = 0.14 + h * Math.sin(u * 2),
                  bz = Z + (d - Z) * u
                line(
                  ax,
                  ay,
                  az,
                  bx,
                  by,
                  bz,
                  0.068 * pulse * (1.12 - u),
                  i === 10 ? bright : dark,
                  mid,
                )
                ax = bx
                ay = by
                az = bz
              }
            }
            const w = (0.05 + 0.09 * u) * pulse
            mote(foam, c, h + 0.28, d, w, w * 1.4, w, bright)
            break
          }
          case 'Lumière': {
            if (j < 12)
              line(
                X,
                0.2,
                Z,
                X,
                6 + k * 2,
                Z,
                0.045 * pulse,
                j % 3 ? mid : bright,
                dark,
              )
            break
          }
          case 'Terre':
          case 'Glace': {
            const ice = kind === 'Glace'
            const spread = ice ? smooth(0.44, 1, t) : t
            const w = 0.08 + 0.15 * u,
              h = ice ? 0.36 + 0.87 * u : w * 1.45
            const y = ice
              ? h * 0.75 + spread * (k + 0.6)
              : 0.3 + (3 + k) * 4 * t * (1 - t)
            mote(
              gems,
              X + Math.sin(a) * spread,
              y,
              Z + Math.cos(a) * spread,
              w * pulse,
              h * pulse,
              w * pulse,
              j % 3 ? mid : j % 2 ? dark : bright,
              ice ? k * 0.42 + spread * j : t * j,
            )
            if (j < 8)
              line(
                x,
                0.32,
                z,
                X + 0.8 * Math.sin(a),
                0.34,
                Z + 0.8 * Math.cos(a),
                0.034 * pulse,
                mid,
                dark,
              )
            break
          }
          case 'Poison': {
            const v = (u + t) % 1
            flare(X, 0.52 + v * 1.67, Z, pulse * (1.54 - v), dark)
            const w = (0.05 + 0.19 * u) * pulse
            mote(foam, X, 0.5 + v * 2.5, Z, w, w, w, bright)
            break
          }
          case 'Soin': {
            if (j % 3) break
            const y = 0.35 + t * 2.7 + k * 0.43
            line(X - 0.16, y, Z, X + 0.16, y, Z, 0.041 * pulse, bright, mid)
            line(X, y - 0.21, Z, X, y + 0.21, Z, 0.041 * pulse, bright, mid)
            break
          }
          default: {
            const d = 0.65 + 2.7 * t
            const w = (0.036 + 0.06 * u) * pulse
            mote(
              gems,
              x + Math.sin(a) * d,
              0.32 + Math.sin(t * 3.14) * (1.6 + k),
              z + Math.cos(a) * d,
              w,
              w * 2.6,
              w,
              j % 2 ? bright : mid,
              a,
            )
          }
        }
      }
    for (const mesh of groups)
      if (mesh.count) {
        mesh.visible = true
        mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
      }
    rings.material.opacity = 0.8 * pulse
  }
}
