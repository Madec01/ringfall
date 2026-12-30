import * as T from 'three'
import { pairs } from './runes.js'

export const resonance = (e) =>
  !e.actor && pairs.some(([, , name]) => e.label?.split(' · ').includes(name))

// Sample the weapon in world space after both the root displacement and FK.
// The ribbon is bounded in phase so fast playback never leaves a tail on the seat.
export function bladePath(scene) {
  const N = 15,
    geo = new T.BufferGeometry(),
    pos = new T.BufferAttribute(new Float32Array(6 * N), 3)
  geo.setAttribute('position', pos)
  const index = []
  for (let i = 2; i < N * 2; i += 2)
    index.push(i - 2, i - 1, i, i, i - 1, i + 1)
  geo.setIndex(index)
  const mesh = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
    }),
  )
  mesh.frustumCulled = false
  mesh.visible = false
  scene.add(mesh)
  const tip = new T.Vector3(),
    base = new T.Vector3(),
    history = Array.from({ length: N }, () => ({
      p: 0,
      tip: new T.Vector3(),
      base: new T.Vector3(),
    }))
  let last,
    head = 0,
    count = 0
  return (e, p, actor, color) => {
    mesh.visible = false
    if (
      !e ||
      !actor ||
      p < 0.24 ||
      p > 0.66 ||
      !['Épée', 'Marteau'].includes(e.action)
    ) {
      count = 0
      return
    }
    const hand = actor.userData.grip
    if (!hand) return
    if (e !== last) {
      last = e
      count = 0
    }
    hand.updateWorldMatrix(true, false)
    base.setFromMatrixPosition(hand.matrixWorld)
    tip.set(-0.37, 0.96, 0.45).applyMatrix4(hand.matrixWorld)
    head = (head + 1) % N
    const cur = history[head]
    cur.p = p
    cur.base.copy(base)
    cur.tip.copy(tip)
    count = Math.min(N, count + 1)
    let n = 0
    for (; n < count; n++) {
      const v = history[(head + N - n) % N],
        age = (p - v.p) / 0.136
      if (age >= 1) break
      base.copy(v.tip).lerp(v.base, 0.59 * (1 - age))
      pos.setXYZ(2 * n, v.tip.x, v.tip.y, v.tip.z)
      pos.setXYZ(2 * n + 1, base.x, base.y, base.z)
    }
    if (n < 2) return
    geo.setDrawRange(0, 6 * (n - 1))
    pos.needsUpdate = true
    mesh.material.color.copy(color)
    mesh.material.opacity = 0.52 * Math.sin((Math.PI * (p - 0.24)) / 0.42)
    mesh.visible = true
  }
}
