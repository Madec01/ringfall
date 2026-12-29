import * as T from 'three'
import { impulse, smooth } from '../scene.js'

// Une seule réserve d'éclats par scène, partagée entre l'entrée et les ultimes.
export const sigils = [0xffcf80, 0x63ffe1, 0x62c8ff, 0xffb636, 0xff365f]
export function legend(world) {
  const shards = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshStandardMaterial({
      roughness: 0.27,
      metalness: 0.45,
      emissiveIntensity: 0.3,
      transparent: true,
      depthWrite: false,
    }),
    48,
  )
  const rim = new T.Mesh(
    new T.RingGeometry(0.97, 1, 80),
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  const tracer = new T.Mesh(
    new T.RingGeometry(0.86, 1, 40, 1, 0, Math.PI * 1.41),
    rim.material.clone(),
  )
  const veil = new T.Mesh(
    new T.CircleGeometry(4.84, 64),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      color: 0x100817,
    }),
  )
  veil.rotation.x = -Math.PI / 2
  veil.position.y = 0.57
  veil.renderOrder = 4
  shards.renderOrder = rim.renderOrder = tracer.renderOrder = 5
  world.add(shards, rim, tracer, veil)
  shards.frustumCulled = false
  const transform = new T.Object3D(),
    col = new T.Color()
  function gem(x, y, z, w, h, d, rx, ry, rz, tint) {
    transform.position.set(x, y, z)
    transform.scale.set(w, h, d)
    transform.rotation.set(rx, ry, rz, 'YXZ')
    transform.updateMatrix()
    shards.setMatrixAt(shards.count, transform.matrix)
    shards.setColorAt(shards.count++, col.setHex(tint))
  }
  function halo(obj, x, y, z, r, alpha, tint, angle = 0, tilt = -Math.PI / 2) {
    obj.visible = true
    obj.position.set(x, y, z)
    obj.rotation.set(tilt, 0, angle)
    obj.scale.setScalar(r)
    obj.material.opacity = alpha
    obj.material.color.setHex(tint)
  }
  return (e, p, spots, entrance, tone) => {
    veil.visible = entrance > 0
    veil.material.opacity = entrance * 0.84
    rim.visible = tracer.visible = shards.visible = false
    if (!entrance && (e?.ultimate == null || p >= 1)) return
    shards.visible = true
    shards.count = 0
    const job = e?.ultimate
    const tint = entrance ? tone : sigils[job]
    const gold = 0xffdb94
    const alpha = entrance || impulse(0, 0.22, 0.93, p)
    shards.material.opacity = alpha
    shards.material.emissive.setHex(tint)
    if (entrance) {
      // Une herse d'or se lève derrière les deux visages.
      const r = 2.25 + entrance * 0.8
      halo(rim, 0, 0.7, -1.25, r, 0.9 * entrance, tint, 0, -1)
      halo(
        tracer,
        0,
        0.7,
        -1.25,
        r * 0.96,
        0.58 * entrance,
        gold,
        entrance * 2,
        -1,
      )
      for (let j = 0; j < 32; j++) {
        const a = (j * Math.PI) / 16
        gem(
          r * Math.sin(a),
          0.78 + 0.54 * r * Math.cos(a),
          -1.25 - 0.84 * r * Math.cos(a),
          j % 4 ? 0.061 : 0.144,
          (j % 4 ? 0.2 : 0.84) * entrance,
          0.09,
          -1,
          0,
          -a,
          j % 4 ? tint : gold,
        )
      }
    } else {
      const [x, z] = spots[e.actor]
      const [tx, tz] = spots[e.target]
      const progress = smooth(0.03, 0.44, p)
      const wave = smooth(0.33, 0.9, p)
      const r = 0.1 + progress * 1.43 + wave * 0.85
      if (job === 0) {
        halo(rim, x, 0.54, z, r, alpha, tint)
        for (let j = 0; j < 16; j++) {
          const a = (j * Math.PI) / 8 + 0.8 * p
          gem(
            x + r * Math.sin(a),
            0.78,
            z + r * Math.cos(a),
            0.23,
            (j % 2 ? 0.8 : 1.43) * alpha,
            0.1,
            0,
            a,
            0,
            j % 2 ? gold : tint,
          )
        }
      } else if (job === 1) {
        // Deux poignards convergent. Leurs lames croisent le siège à l'impact.
        const d = 1 - progress
        for (const side of [-1, 1]) {
          let ax = tx + side * (d * 2.8 - 0.65 * wave),
            ay = 1.3 + 2 * d - 0.65 * wave
          gem(ax, ay, tz, 0.155, 1.3, 0.14, -0.34, 0, -side * 0.9, tint)
          gem(
            ax + side * 0.82,
            ay + 0.65,
            tz - 0.3,
            0.5,
            0.113,
            0.108,
            -0.34,
            0,
            -side * 0.9,
            gold,
          )
        }
        halo(tracer, tx, 1.42, tz, r, alpha, tint, -p * 9, -1)
      } else if (job === 2) {
        halo(rim, tx, 0.55, tz, 0.27 + progress + wave * 5.2, alpha, tint)
        for (let i = 1; i < e.units.length; i++) {
          const [a, b] = spots[i]
          for (let j = 0; j < 12; j++) {
            const angle = (j * Math.PI) / 6 + 4 * p
            gem(
              a + r * Math.sin(angle) * 0.67,
              0.43 + Math.sin(p * Math.PI) * (0.6 + (j % 4) * 0.43),
              b + r * Math.cos(angle) * 0.67,
              0.1,
              0.42,
              0.12,
              0.43,
              angle,
              0,
              j % 2 ? tint : gold,
            )
          }
        }
      } else if (job === 3) {
        const bearing = Math.atan2(x, -z)
        for (let tooth = 0; tooth < 2; tooth++) {
          const a = bearing + (Math.PI / 4) * tooth
          const px = 3.14 * Math.sin(a),
            pz = -3.14 * Math.cos(a)
          for (let j = 0; j < 12; j++) {
            const b = (Math.PI * j) / 6 + (tooth ? 1 : -1) * progress * 1.6
            gem(
              px + Math.sin(b),
              0.66,
              pz + Math.cos(b),
              0.13,
              0.14,
              0.275,
              0,
              b,
              0,
              j % 2 ? tint : gold,
            )
          }
        }
        const gear = 1.02 + 0.72 * progress
        halo(rim, 0, 0.69, 0, gear, 0.77 * alpha, tint)
        halo(tracer, 0, 0.66, 0, gear * 0.86, 0.64 * alpha, gold, -p * 5)
        for (let j = 0; j < 16; j++) {
          const a = (j * Math.PI) / 8 + 1.57 * progress
          gem(
            gear * Math.sin(a),
            0.71,
            gear * Math.cos(a),
            0.14,
            0.11,
            j % 4 ? 0.24 : 0.58,
            0,
            a,
            0,
            j % 4 ? tint : gold,
          )
        }
      } else {
        halo(tracer, x, 1.35, z, r * 0.72, alpha, tint, 9 * p, -1)
        for (let j = 0; j < 28; j++) {
          const u = smooth(0.24 + j * 0.012, 0.6 + j * 0.012, p)
          const a = j * 2.399 + 8 * p
          gem(
            tx + (x - tx) * u + 0.67 * Math.cos(a),
            1.1 + Math.sin(u * Math.PI) * 1.48,
            tz + (z - tz) * u + 0.67 * Math.sin(a),
            0.08,
            0.21,
            0.08,
            a,
            a,
            0,
            j % 4 ? tint : gold,
          )
        }
      }
    }
    shards.instanceMatrix.needsUpdate = shards.instanceColor.needsUpdate = true
  }
}

// Les valeurs sont ajoutées à la pose du modèle, recalculée à chaque image.
export function flourish(
  m,
  job,
  p,
  attack,
  guard,
  evade,
  arrival,
  finisher,
  boss,
) {
  const [, chest, head, arm, shield, cape] = m.children[0].skeleton.bones
  const side = m.userData.side
  if (boss) {
    arm.rotation.z += side * arrival * 1.4
    shield.rotation.z -= side * arrival * 0.77
    head.rotation.x -= 0.4 * arrival
    cape.rotation.x += 0.6 * arrival
  }
  if (guard) {
    chest.rotation.y -= side * 0.45 * guard
    arm.rotation.z += side * 0.94 * guard
    shield.rotation.x -= 0.55 * guard
  }
  if (evade) {
    chest.rotation.z += side * 0.5 * evade
    cape.rotation.z -= side * 0.6 * evade
  }
  if (!attack && !finisher) return
  const power = finisher ? impulse(0.05, 0.4, 0.88, p) : attack
  switch (job) {
    case 0:
      shield.rotation.x -= power * 0.72
      chest.rotation.y += side * 0.32 * power
      break
    case 1:
      arm.rotation.z -= side * power * 0.92
      shield.rotation.z += side * power * 0.85
      chest.rotation.x += 0.42 * power
      cape.rotation.x += 0.42 * power
      break
    case 2:
      arm.rotation.x -= power * 1.14
      shield.rotation.x -= power * 1.28
      head.rotation.x -= power * 0.27
      break
    case 3:
      chest.rotation.y -= side * 0.45 * power
      arm.rotation.z += side * power * 0.78
      break
    case 4:
      head.rotation.x -= power * 0.35
      arm.rotation.z += side * power * 1.19
      shield.rotation.z -= side * power * 1.19
  }
}
