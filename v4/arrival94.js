import * as T from 'three'
import { smooth } from '../scene.js'
// Eight arcs of sparks trace the path from the raised crystal to each socket.
export function arrival(world) {
  const n = 176,
    geo = new T.BufferGeometry(),
    xyz = new T.BufferAttribute(new Float32Array(3 * n), 3)
  geo.setAttribute('position', xyz)
  const sparks = new T.Points(
    geo,
    new T.PointsMaterial({
      color: 0xffd68c,
      size: 0.087,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  sparks.frustumCulled = false
  const seals = new T.Group()
  for (let i = 0; i < 2; i++) {
    const ring = new T.Mesh(
      new T.RingGeometry(1, 1.012, 96),
      new T.MeshBasicMaterial({
        color: i ? 0xffbe55 : 0x83efff,
        side: T.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    ring.rotation.x = -Math.PI / 2
    seals.add(ring)
  }
  world.add(sparks, seals)
  return (u, camera, fixed) => {
    sparks.visible = seals.visible = u < 1
    if (u >= 1) return
    const k = smooth(0, 0.99, u)
    if (!fixed) {
      const yaw = -0.84 * (1 - k),
        pitch = 0.31 + 0.673 * k
      camera.position.set(
        Math.sin(yaw) * 18 * Math.cos(pitch),
        18 * Math.sin(pitch) + 0.94 * (1 - k),
        Math.cos(yaw) * 18 * Math.cos(pitch),
      )
      camera.lookAt(0, 0.94 * (1 - k), 0)
      camera.zoom =
        1 +
        0.94 * (1 - smooth(0.02, 0.72, u)) -
        0.085 * Math.sin(Math.PI * smooth(0.48, 1, u))
      camera.updateProjectionMatrix()
    }
    for (let i = 0; i < n; i++) {
      const j = i % 8,
        p = smooth(0, 1, (u - 0.004 * (i % 22) - j * 0.018) * 1.48)
      const a = (j * Math.PI) / 4 + 2.6 * (1 - p) + 0.052 * Math.sin(i * 37),
        r = 0.56 + 4.25 * p
      xyz.setXYZ(
        i,
        Math.sin(a) * r,
        0.45 +
          (1 - p) * 1.23 +
          Math.sin(p * Math.PI) * (0.67 + 0.39 * Math.cos(i * 31)),
        Math.cos(a) * r,
      )
    }
    xyz.needsUpdate = true
    sparks.material.opacity =
      0.95 * smooth(0, 0.1, u) * (1 - smooth(0.75, 0.95, u))
    seals.children.forEach((s, i) => {
      const p = smooth(0.04 + 0.29 * i, 0.68 + 0.31 * i, u)
      s.position.y = 0.36 + 0.74 * (1 - p)
      s.scale.setScalar(0.52 + 4.59 * p)
      s.material.opacity = 0.88 * Math.sin(p * Math.PI)
    })
  }
}
