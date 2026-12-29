import * as T from 'three'

const palette = {
  shock: [0x638dff, 0xa9ffff],
  shatter: [0x63acff, 0xe5ffff],
  explode: [0xff4b17, 0xffd553],
  toxic: [0x83ff46, 0xff923c],
  reflect: [0xa381ff, 0x8feaff],
  leech: [0xe25bfc, 0x67ffb5],
  purify: [0xffbc53, 0xfffbc3],
  thermal: [0x63deff, 0xff6a24],
}

// A single batch of lit crystal splinters. All paths derive from the
// resolution progress, including when the player skips the animation.
export function catalyst(world) {
  const shards = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    72,
  )
  shards.frustumCulled = false
  world.add(shards)
  const point = new T.Object3D(),
    color = new T.Color()
  return (e, p, spots, previous) => {
    const id = e?.reaction,
      ink = palette[id]
    shards.visible = !!ink && p > 0.32 && p < 0.98
    if (!shards.visible) return
    const f = (p - 0.32) / 0.66
    const alpha = Math.sin(Math.PI * f)
    shards.material.opacity = Math.min(1, alpha * 1.6)
    const [sx, sz] = spots[e.actor]
    const chain = previous.findIndex(
      (u, i) => i !== e.target && i !== e.actor && u.hp > e.units[i].hp,
    )
    // A healing tile targets its own caster. Trace the return from the
    // opponent who actually lost life, even when the heal reached its cap.
    const [x, z] =
      spots[
        id === 'leech' && e.target === e.actor && chain >= 0 ? chain : e.target
      ]
    const [tx, tz] = spots[chain] || [x, z]
    for (let i = 0; i < shards.count; i++) {
      const j = i % 24,
        u = j / 24,
        k = Math.floor(i / 24),
        a = u * 2 * Math.PI
      let r = 0.3 + f * 1.4
      const h = 0.058 + (i % 5) * 0.009
      point.rotation.set(0, 0, 0)
      point.scale.set(h, 2 * h, h)
      color.setHex(ink[i % 2])
      switch (id) {
        case 'shock': {
          // The secondary bolt only travels to a unit actually hit.
          const arc = k === 2 && chain >= 0
          const l = arc ? u : (u - 0.5) * 2
          const dx = arc ? tx - x : 1.55 * Math.cos(k * 1.7 + f * 4)
          const dz = arc ? tz - z : 1.55 * Math.sin(k * 1.7 + f * 4)
          point.position.set(
            x + dx * l,
            1 + 0.21 * Math.sin(i * 12.23 + Math.floor(f * 11)),
            z + dz * l,
          )
          point.scale.set(0.075, arc ? 0.44 : 0.21, 0.08)
          point.rotation.set(Math.PI / 2, Math.atan2(dx, dz), 0, 'YXZ')
          break
        }
        case 'shatter':
          r = 0.52 + (1 - (1 - f) ** 3) * (0.72 + 0.42 * k)
          point.position.set(
            x + Math.cos(a) * r,
            0.24 + alpha * (k + 0.6) * 0.72,
            z + Math.sin(a) * r,
          )
          point.rotation.set(0, -a, Math.PI * f * 3 + i, 'YXZ')
          point.scale.set(0.088, 0.37 * (1 - f) + 0.06, 0.08)
          break
        case 'explode':
          r = 0.15 + Math.sqrt(f) * (0.67 + k * 0.52)
          point.position.set(
            x + Math.cos(a) * r,
            0.28 + alpha * (2.5 - 0.81 * k) + 0.21 * Math.sin(i * 12),
            z + Math.sin(a) * r,
          )
          point.scale.set(0.15, 0.16 + 0.52 * alpha, 0.15)
          point.rotation.set(0, -a, -f * 1.6, 'YXZ')
          break
        case 'toxic': {
          const rise = (u + f) % 1
          point.position.set(
            x + Math.cos(a * 7 + k + f) * (0.58 + k * 0.36),
            0.12 + rise * 2.35,
            z + Math.sin(a * 7 + k + f) * (0.58 + k * 0.36),
          )
          point.scale.setScalar(Math.sin(Math.PI * rise) * 0.18)
          color.setHex(ink[k === 0 ? 1 : 0])
          break
        }
        case 'reflect':
          point.position.set(
            sx + 1.15 * Math.sin(a),
            0.28 + k * 0.46 + 0.15 * Math.sin(a * 4 + f * 9),
            sz + 1.15 * Math.cos(a),
          )
          point.rotation.y = a
          point.scale.set(0.17, 0.28, 0.044)
          break
        case 'leech': {
          const q = Math.min(1, Math.max(0, f * 1.62 - u * 0.62))
          const wave = Math.sin(q * Math.PI)
          const theta = k * 2.094 + q * 7
          point.position.set(
            x + (sx - x) * q + wave * Math.sin(theta),
            0.74 + wave * (1.3 + Math.cos(theta)),
            z + (sz - z) * q,
          )
          point.scale.setScalar(h * 1.6 * wave)
          color.setHex(ink[q < 0.58 ? 0 : 1])
          break
        }
        case 'purify':
          r = 0.54 + 0.48 * k
          point.position.set(
            x + Math.cos(a) * r,
            0.43 + f * 2.42,
            z + Math.sin(a) * r,
          )
          point.scale.set(0.056, j % 3 === 0 ? 2.45 : 0.61, 0.056)
          break
        case 'thermal': {
          const theta = a + f * 6 + k * 2.094
          point.position.set(
            x + Math.sin(theta) * r,
            0.3 + k * 0.48 + 0.26 * Math.sin(theta * 2),
            z + Math.cos(theta) * r,
          )
          point.rotation.y = theta
          point.scale.set(0.29, 0.12, 0.09)
          color.setHex(ink[j < 12 ? 1 : 0])
          break
        }
      }
      point.updateMatrix()
      shards.setMatrixAt(i, point.matrix)
      shards.setColorAt(i, color)
    }
    shards.instanceMatrix.needsUpdate = shards.instanceColor.needsUpdate = true
  }
}
