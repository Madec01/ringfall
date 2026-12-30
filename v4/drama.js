import * as T from 'three'
import { smooth, impulse } from '../scene.js'

// Hold the instant of contact. The attack still reaches the target at 42%,
// exactly when the status bar and the sound engine register the hit.
export function beat(p, lethal) {
  if (!lethal || p <= 0.42 || p >= 1) return p
  if (p < 0.55) return 0.42 + (p - 0.42) * 0.24
  return 0.4512 + (p - 0.55) * (0.5488 / 0.45)
}

// Layers on the skinned rig after class stance and breathing have been set.
export function posture(
  m,
  attack,
  wind,
  hit,
  guard,
  evade,
  hop,
  death,
  p,
  thrust,
) {
  const [, chest, head, arm, shield, cape] = m.children[0].skeleton.bones
  const side = m.userData.side
  const recoil = impulse(0.42, 0.51, 0.73, p)
  if (attack === 'Arc') {
    const draw = impulse(0, 0.14, 0.26, p)
    chest.rotation.y += side * (draw * 0.68 + hit * 0.3)
    arm.rotation.x -= 0.92 * (draw + hit * 0.4)
    arm.rotation.y += side * 0.54 * draw
    shield.rotation.x -= 0.78 * (draw + 0.7 * hit)
    head.rotation.y -= side * 0.42 * draw
  } else if (attack === 'Marteau') {
    arm.rotation.x -= wind * 0.85
    shield.rotation.y += side * 0.86 * wind
    chest.rotation.x += 0.38 * hit - 0.22 * wind
    head.rotation.x -= recoil * 0.35
    cape.rotation.x += 0.42 * wind
  } else if (attack === 'Épée') {
    const follow = impulse(0.36, 0.55, 0.81, p)
    arm.rotation.y +=
      side * ((thrust ? 0.14 : 0.74) * wind - (thrust ? 0.13 : 0.9) * follow)
    arm.rotation.x -= (thrust ? 1.06 : 0.45) * hit
    chest.rotation.z += side * (thrust ? 0.23 : 0.39) * follow
    cape.rotation.z -= side * 0.55 * follow
  }
  shield.rotation.z += side * (0.4 * guard + 0.35 * evade - 0.4 * death)
  chest.rotation.x += 0.42 * hop - 0.16 * guard
  arm.rotation.z += side * (hop * 0.33 + 0.48 * death)
  cape.rotation.x += 0.63 * hop + 0.63 * evade - 0.52 * death
  head.rotation.x += death * 0.61 - 0.2 * hop
}

const palette = {
  fire: [0xff531e, 0xffd26d],
  ice: [0x53cfff, 0xf5ffff],
  water: [0x2199ff, 0x68faff],
  poison: [0x67c22f, 0xbbff7b],
  oil: [0xbd6516, 0xffdc58],
  shadow: [0x8c40eb, 0xe68fff],
  charge: [0x9d8aff, 0x98f6ff],
  guard: [0x3dafff, 0x9befff],
}
// One instanced draw for crystals on all figures, a second for their ripples.
// Emitters follow the miniature's current position, including jumps.
export function theatre(world) {
  const temp = new T.Object3D(),
    color = new T.Color()
  function pool(geometry, count, opacity) {
    const mesh = new T.InstancedMesh(
      geometry,
      new T.MeshBasicMaterial({
        transparent: true,
        opacity,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
      count,
    )
    mesh.frustumCulled = false
    mesh.renderOrder = 5
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    world.add(mesh)
    return mesh
  }
  const crystals = pool(new T.OctahedronGeometry(1), 200, 0.91)
  const circles = pool(
    new T.TorusGeometry(1, 0.031, 5, 40).rotateX(-Math.PI / 2),
    24,
    0.68,
  )
  function draw(mesh, x, y, z, w, h, d, a, b, c, tint) {
    if (mesh.count >= mesh.instanceMatrix.count) return
    temp.position.set(x, y, z)
    temp.scale.set(w, h, d)
    temp.rotation.set(a, b, c)
    temp.updateMatrix()
    mesh.setMatrixAt(mesh.count, temp.matrix)
    mesh.setColorAt(mesh.count++, color.setHex(tint))
  }
  function halo(x, y, z, r, ink, lean = 0) {
    draw(circles, x, y, z, r, r, r, lean, 0, 0, ink)
  }
  function aura(m, u, t) {
    const { x, y, z } = m.position
    const type = u.wet ? 'water' : u.mark
    if (u.shield || u.armor) halo(x, y + 0.21, z, 1.04, palette.guard[0])
    if (u.conductor) {
      for (let j = 0; j < 3; j++) {
        const a = t * 3 + j * 2.094
        draw(
          crystals,
          x + Math.sin(a),
          y + 0.86 + 0.33 * Math.cos(a * 2),
          z + Math.cos(a),
          0.067,
          0.29,
          0.07,
          0.45,
          a,
          0.6,
          palette.charge[j % 2],
        )
      }
    }
    if (!palette[type]) return
    const [base, light] = palette[type]
    const ice = type === 'ice',
      burn = type === 'fire',
      shade = type === 'shadow'
    halo(x, y + 0.255, z, 1.018, base)
    for (let j = 0; j < 10; j++) {
      const v = (t * (burn ? 1.38 : 0.79) + j * 0.371) % 1
      const a = j * 2.4 + (ice ? 0 : t * (shade ? 2.54 : 0.52))
      const r = 0.96 + 0.13 * Math.cos(j * 2.73)
      const size = ice ? 1 : 0.24 + 0.76 * Math.sin(Math.PI * v)
      const height = ice
        ? 0.42
        : burn
          ? 0.38
          : shade
            ? 0.24
            : type === 'water'
              ? 0.145
              : 0.11
      const lift = ice
        ? 0.39
        : shade
          ? 0.74 + 0.43 * Math.cos(a * 2)
          : 0.4 + 1.36 * (type === 'water' ? 1 - v : v)
      draw(
        crystals,
        x + r * Math.sin(a),
        y + lift,
        z + r * Math.cos(a),
        size * (ice ? 0.16 : 0.127),
        height * size,
        size * 0.095,
        ice ? 0.34 : 0,
        a,
        shade ? 0.92 : burn ? 0.24 * Math.sin(a + t * 7) : 0,
        j % 3 ? base : light,
      )
    }
  }
  function release(x, z, p, tint) {
    const u = smooth(0.49, 1, p)
    if (u <= 0 || u >= 1) return
    for (let j = 0; j < 22; j++) {
      const f = Math.sin(Math.PI * u),
        a = j * 2.4 + u * 2.3
      const r = (0.57 + (j % 4) * 0.19) * (1 - u * u)
      draw(
        crystals,
        x + r * Math.sin(a),
        0.34 + u * (1.9 + (j % 5) * 0.57),
        z + r * Math.cos(a),
        0.084 * f,
        0.29 * f,
        0.08 * f,
        0.27,
        a,
        0.27,
        j % 3 ? tint : 0xfff9df,
      )
    }
  }
  function fracture(p, tone) {
    if (p <= 0 || p >= 1) return
    const spread = smooth(0.1, 0.9, p),
      crest = impulse(0, 0.35, 1, p)
    halo(0, 0.68, 0, 0.4 + spread * 3.48, tone)
    for (let j = 0; j < 8; j++) {
      const angle = (j * Math.PI) / 4 + Math.PI / 8
      for (let k = 0; k < 6; k++) {
        const a = angle + (1 - spread) * 1.57 + k * 0.042
        const r = 0.34 + spread * (3.28 - k * 0.39),
          s = crest * (1 - k * 0.13)
        draw(
          crystals,
          r * Math.sin(a),
          0.61 + crest * 0.69,
          r * Math.cos(a),
          0.07 * s,
          0.24 * s,
          0.43 * s,
          0,
          a,
          0.18,
          s > 0.55 ? 0xfeebbb : tone,
        )
      }
    }
  }
  return (pieces, units, previous, playing, t, p, birth, tone, arrival) => {
    crystals.count = circles.count = 0
    fracture(birth, 0x75edff)
    if (playing?.resonant && p > 0.03 && p < 0.58) {
      const f = (p - 0.03) / 0.55,
        { x, y, z } = pieces[playing.actor].m.position
      for (let j = 0; j < 2; j++) {
        const hue = j ? 0xffbc53 : 0x62eaff
        halo(
          x,
          y + 0.13 + 1.6 * f,
          z,
          0.97 * Math.sin(f * Math.PI),
          hue,
          (j ? 1 : -1) * 0.52,
        )
        for (let l = 0; l < 9; l++) {
          const a = j * Math.PI + f * 10 - l * 0.137,
            r = 0.99 - 0.52 * f,
            k = 0.012 * (9 - l)
          draw(
            crystals,
            x + Math.sin(a) * r,
            y + 0.23 + f * 2.15,
            z + Math.cos(a) * r,
            k,
            k * 1.6,
            k,
            0,
            a,
            0.52,
            hue,
          )
        }
      }
    }
    if (playing?.shattered && p > 0.42 && p < 0.91) {
      const f = (p - 0.42) / 0.49,
        { x, z } = pieces[playing.target].m.position
      for (let j = 0; j < 18; j++) {
        const a = 2.4 * j,
          r = 0.32 + Math.sqrt(f) * (0.67 + (j % 5) * 0.26),
          k = 0.11 * (1 - f)
        draw(
          crystals,
          x + r * Math.cos(a),
          1.2 + f * (2 + (j % 3)) - 4 * f * f,
          z + r * Math.sin(a),
          k,
          k * (2 + (j % 3)),
          k * 0.49,
          a + 6 * f,
          2 * a,
          f * 8,
          j % 3 ? 0x71dcff : 0xffe6a1,
        )
      }
    }
    for (let i = 0; i < units.length; i++) {
      const m = pieces[i].m
      const current = playing && p >= 0.42 ? playing.units[i] : previous[i]
      if (m?.visible && current?.hp) aura(m, current, t)
      if (previous[i].hp && !current?.hp && playing) {
        const [x, z] = pieces[i].seatPoint
        release(x, z, p, i ? 0xf9a83b : 0x5cdbff)
      }
      if (i && m?.visible && arrival > 0) {
        const { x, z } = m.position
        halo(x, 0.31, z, 1.32 * arrival, tone)
        for (let j = 0; j < 12; j++) {
          const a = (j * Math.PI) / 6 + t * 1.4
          draw(
            crystals,
            x + 1.43 * Math.sin(a),
            0.38 + 0.54 * arrival,
            z + 1.43 * Math.cos(a),
            0.071 * arrival,
            (j % 2 ? 0.42 : 1.04) * arrival,
            0.071 * arrival,
            0.18,
            a,
            0,
            j % 2 ? tone : 0xffdb86,
          )
        }
      }
    }
    for (const pool of [crystals, circles]) {
      pool.visible = pool.count > 0
      if (pool.visible)
        pool.instanceMatrix.needsUpdate = pool.instanceColor.needsUpdate = true
    }
  }
}
