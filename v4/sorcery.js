import * as T from 'three'
import { paint, line, flat, disc } from '../wheel.js'
import { smooth, impulse } from '../scene.js'
import { spells } from './magic.js'

const colors = {
  Enchantement: 0xff9740,
  Protection: 0x50cfff,
  Élément: 0x949aff,
  Mécanisme: 0xffce68,
  Soin: 0x6fff9a,
  Altération: 0xe081ff,
  Feu: 0xff5821,
  Foudre: 0xbab9ff,
  Glace: 0x80eaff,
  Eau: 0x19baff,
  Ombre: 0xb341ff,
  Lumière: 0xffee8e,
}
export function hue(spell) {
  return colors[spell.tag] || colors[spell.family] || 0xffc859
}
const tau = 2 * Math.PI

// Continuous, tapered ribbons describe an arc in space. One strip per strand,
// reused on each cast. The core of the arc reaches the target at recoil.
function thread(parent, count, width, white) {
  const n = 32
  const geo = new T.BufferGeometry(),
    pos = new T.BufferAttribute(new Float32Array(count * (n + 1) * 6), 3)
  const indices = []
  for (let j = 0; j < count; j++)
    for (let i = 0; i < n; i++) {
      const a = (j * (n + 1) + i) * 2
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  geo.setAttribute('position', pos)
  geo.setIndex(indices)
  const mesh = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  mesh.frustumCulled = false
  parent.add(mesh)
  return (source, dest, p, color, lightning) => {
    const [x, z] = source,
      [tx, tz] = dest
    mesh.visible = p > 0.085 && p < 0.72 && (x !== tx || z !== tz)
    if (!mesh.visible) return
    mesh.material.color.setHex(white ? 0xfffbee : color)
    mesh.material.opacity = impulse(0.085, 0.35, 0.72, p) * (white ? 0.9 : 0.58)
    const head = smooth(0.08, 0.427, p),
      tail = smooth(0.365, 0.72, p)
    const distance = Math.hypot(tx - x, tz - z)
    const vx = (tz - z) / distance,
      vz = -(tx - x) / distance
    for (let j = 0; j < count; j++)
      for (let i = 0; i <= n; i++) {
        const u = tail + ((head - tail) * i) / n,
          arc = Math.sin(u * Math.PI)
        const phase = u * 8.6 + (j * tau) / count - p * 7
        const sway =
          arc *
          (0.43 +
            (j ? 0.56 * Math.cos(phase) : 0) +
            (lightning ? 0.34 * Math.sin(6.78 * i * i - 13 * p) : 0))
        const height = 1.28 + arc * (1.12 + (j ? 0.52 * Math.sin(phase) : 0))
        const dx = x + (tx - x) * u + vx * sway,
          dz = z + (tz - z) * u + vz * sway
        const r = width * (j ? 0.47 : 1) * Math.sin((Math.PI * i) / n) ** 0.4
        const k = (j * (n + 1) + i) * 2
        pos.setXYZ(k, dx + r * vx, height, dz + r * vz)
        pos.setXYZ(k + 1, dx - r * vx, height, dz - r * vz)
      }
    pos.needsUpdate = true
  }
}
export function sorcery(world) {
  const ink = paint(512, 1, (c) => {
    line(c, 0.94, 0.017, 'white')
    line(c, 0.88, 0.008, 'white')
    line(c, 0.59, 0.024, 'white')
    for (let j = 0; j < 12; j++) {
      c.rotate(tau / 12)
      line(c, 0.78, 0.026, 'white', 0, 0.31)
      c.beginPath()
      c.moveTo(-0.094, -0.67)
      c.lineTo(0, -0.988)
      c.lineTo(0.094, -0.67)
      c.lineTo(0, -0.59)
      c.closePath()
      c.strokeStyle = 'white'
      c.lineWidth = 0.016
      c.stroke()
      disc(c, 0, -0.713, 0.033, 'white')
      c.beginPath()
      c.moveTo(0, -0.59)
      c.lineTo(0.511, -0.295)
      c.lineTo(-0.511, -0.295)
      c.stroke()
    }
  })
  const seal = flat(world, 0, 1, 0.25, ink, {
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
  })
  const rune = flat(world, 0, 1, 0.45, ink, {
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
  })
  const rays = thread(world, 3, 0.126, false),
    filament = thread(world, 1, 0.04, true)
  const shards = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    28,
  )
  const point = new T.Object3D()
  shards.frustumCulled = false
  world.add(shards)
  let prepared = null
  return {
    show(s) {
      prepared = spells[s.spell]
      seal.visible = !!prepared
      if (!prepared) return
      const a = (s.units[0].slot * tau) / 8
      seal.position.set(3.38 * Math.sin(a), 0.248, -3.38 * Math.cos(a))
      seal.material.color.setHex(hue(prepared))
    },
    tick(event, p, t, spots) {
      const spell = event?.spell
      seal.visible =
        (!!prepared && !event) || (!!spell && !event.actor && p < 0.45)
      if (seal.visible) {
        seal.rotation.z = t * 0.84 + p * 2
        seal.scale.setScalar(event ? 1.13 + 0.4 * Math.sin(p * 7) : 1.074)
        seal.material.opacity = event
          ? 0.81 * impulse(-0.21, 0.17, 0.45, p)
          : 0.49 + 0.085 * Math.cos(3 * t)
      }
      const visible = !!spell && p < 1
      const color = visible ? hue(spell) : 0
      const target = spots[event?.target] || spots[0]
      const lightning =
        spell?.tag === 'Foudre' || /foudre|éclair/i.test(spell?.name)
      const source = spots[event?.actor] || spots[0]
      rays(source, target, visible ? p : 0, color, lightning)
      filament(source, target, visible ? p : 0, color, lightning)
      rune.visible = shards.visible = visible && p > 0.27
      if (!rune.visible) return
      const u = smooth(0.27, 1, p),
        pulse = impulse(0.27, 0.475, 1, p)
      const heal = spell.family === 'Soin',
        shield = spell.family === 'Protection',
        freeze = spell.tag === 'Glace',
        fire = spell.tag === 'Feu'
      rune.position.set(target[0], 0.22 + (heal ? u * 1.67 : 0), target[1])
      rune.rotation.z = 3 * u
      rune.material.opacity = 0.91 * pulse
      rune.material.color.setHex(color)
      rune.scale.setScalar(0.3 + 1.29 * Math.sqrt(u))
      shards.material.color.setHex(color)
      shards.material.opacity = pulse
      for (let j = 0; j < shards.count; j++) {
        const a = j * 2.39996 + u * (shield ? 2 : fire ? 3 : heal ? -2 : 0)
        const r =
          shield || freeze
            ? 1.02
            : heal
              ? 1.24 - u
              : 0.58 + u * (0.68 + (j % 4) * 0.25)
        const h =
          freeze || shield
            ? 0.71
            : heal || fire
              ? u * 2.2 + (j % 5) * 0.24
              : 1 + 3.1 * u - 3.52 * u * u
        point.position.set(
          target[0] + Math.cos(a) * r,
          h,
          target[1] + Math.sin(a) * r,
        )
        point.rotation.set(
          shield ? 0 : freeze ? 0.31 : fire ? 0.25 : u * 4,
          -a,
          shield ? 0 : freeze ? -0.36 : fire ? 0.2 : u * 6,
        )
        point.scale
          .set(
            shield ? 0.12 : freeze ? 0.113 : 0.047,
            (shield || freeze ? 0.45 : fire ? 0.21 : 0.12) *
              (1 + (j % 3) * 0.65),
            shield ? 0.088 : 0.058,
          )
          .multiplyScalar(pulse)
        point.updateMatrix()
        shards.setMatrixAt(j, point.matrix)
      }
      shards.instanceMatrix.needsUpdate = true
    },
  }
}
