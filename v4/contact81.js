import * as T from 'three'
import { smooth } from '../scene.js'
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
    const reach =
      actor.userData.shape === 'Knife'
        ? 0.56
        : e.action === 'Marteau'
          ? 0.76
          : 0.96
    tip.set(-0.37 * reach, -0.47 * reach, reach).applyMatrix4(hand.matrixWorld)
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

// Hand bones retain Blender's local axes. Fit the wrist to the actual guard
// after FK, before sampling the ribbon. Never change a seat or a hit result.
export function guardContact() {
  const tip = new T.Vector3(),
    origin = new T.Vector3(),
    goal = new T.Vector3(),
    dir = new T.Vector3()
  const rotation = new T.Quaternion(),
    parent = new T.Quaternion(),
    identity = new T.Quaternion()
  return (e, p, pieces) => {
    if (
      !e?.blocked ||
      p <= 0.26 ||
      p >= 0.63 ||
      !['Épée', 'Marteau'].includes(e.action)
    )
      return
    const attacker = pieces[e.actor],
      defender = pieces[e.target]
    const hand = attacker.actor?.userData.grip,
      shield = defender.actor?.userData.offHand
    if (!hand || !shield) return
    hand.updateWorldMatrix(true, false)
    shield.updateWorldMatrix(true, false)
    origin.setFromMatrixPosition(hand.matrixWorld)
    goal.set(0, -0.196, -0.052).applyMatrix4(shield.matrixWorld)
    const length =
      attacker.actor.userData.shape === 'Knife'
        ? 0.56
        : e.action === 'Marteau'
          ? 0.72
          : 0.83
    tip
      .set(-0.37 * length, -0.47 * length, length)
      .applyMatrix4(hand.matrixWorld)
      .sub(origin)
    dir.copy(goal).sub(origin)
    const weight = p < 0.42 ? smooth(0.26, 0.42, p) : 1 - smooth(0.42, 0.63, p)
    const distance = dir.length(),
      reach = tip.length()
    if (distance < 0.001 || reach < 0.001) return
    rotation.setFromUnitVectors(tip.normalize(), dir.normalize())
    hand.parent.getWorldQuaternion(parent)
    rotation.multiply(parent).premultiply(parent.invert())
    hand.quaternion.premultiply(identity.identity().slerp(rotation, weight))
    attacker.m.position.addScaledVector(
      dir,
      weight * Math.max(-0.35, Math.min(0.48, distance - reach)),
    )
  }
}
