import { domains } from './domains.js'
import * as T from 'three'
import { paint, disc, trim, line, gradient, flat } from '../wheel.js'
const step = Math.PI / 4
export const seats = Array.from({ length: 8 }, (_, i) => {
  const a = step * i
  // Slightly offset the front plinths to keep helmets clear of the cards.
  const r = [5.15, 5.63, 5.34, 6.03, 6.19, 6.03, 5.34, 5.63][i]
  return [Math.sin(a) * r, -Math.cos(a) * r]
})
const gold = 0xb57b3f,
  bronze = 0x613720,
  obsidian = 0x221b2a
function relief(r, h, n = 48, b = r) {
  return new T.CylinderGeometry(r, b, h, n)
}
function cast(parent, geo, items, metalness = 0.47) {
  const mesh = new T.InstancedMesh(
    geo,
    new T.MeshStandardMaterial({ roughness: 0.48, metalness }),
    items.length,
  )
  const tmp = new T.Object3D()
  items.forEach(([x, y, z, color, scale = 1, angle = 0], i) => {
    tmp.position.set(x, y, z)
    tmp.rotation.y = angle
    tmp.scale.setScalar(scale)
    tmp.updateMatrix()
    mesh.setMatrixAt(i, tmp.matrix)
    mesh.setColorAt(i, new T.Color(color))
  })
  parent.add(mesh)
  return mesh
}
export function arena(world) {
  const ring = new T.Group()
  world.add(ring)
  cast(ring, relief(4.81, 0.59, 96, 4.92), [[0, -0.7, 0, obsidian]])
  cast(ring, relief(4.96, 0.11, 96, 4.88), [
    [0, -0.96, 0, gold],
    [0, -0.54, 0, bronze, 0.98],
  ])
  const teeth = Array.from({ length: 108 }, (_, i) => [
    Math.sin((i * step) / 13.5) * 4.8,
    -0.52,
    Math.cos((i * step) / 13.5) * 4.8,
    i % 3 ? bronze : gold,
    1,
    (i * step) / 13.5,
  ])
  cast(ring, new T.BoxGeometry(0.145, 0.26, 0.25), teeth)
  const bases = (y, color) => seats.map(([x, z]) => [x, y, z, color])
  cast(world, relief(0.77, 0.74, 12, 0.87), bases(-0.56, obsidian))
  cast(world, relief(0.75, 0.11, 12, 0.8), [
    ...bases(-0.18, bronze),
    ...bases(-0.38, gold),
    ...bases(-0.89, bronze),
  ])
  const rims = cast(
    world,
    new T.TorusGeometry(0.704, 0.055, 6, 36).rotateX(Math.PI / 2),
    bases(-0.088, gold),
  )
  const etch = paint(192, 1, (c) => {
    disc(c, 0, 0, 1, '#221b2a')
    trim(c, 0.93, 0.076)
    trim(c, 0.69, 0.035)
    for (let j = 0; j < 20; j++) {
      c.rotate(Math.PI / 10)
      c.fillStyle = j % 5 ? '#79442c' : '#f3c079'
      c.fillRect(-0.032, -0.85, 0.064, 0.11)
    }
    for (let j = 0; j < 8; j++) {
      c.rotate(step)
      c.beginPath()
      c.moveTo(-0.1, -0.28)
      c.lineTo(0, j % 2 ? -0.46 : -0.65)
      c.lineTo(0.1, -0.28)
      c.fillStyle = j % 2 ? '#885744' : '#ddb582'
      c.fill()
    }
    disc(c, 0, 0, 0.2, '#674033')
    disc(c, -0.03, -0.05, 0.11, '#cc8957')
  })
  const tiles = new T.InstancedMesh(
    new T.CircleGeometry(0.7, 36).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: etch }),
    8,
  )
  seats.forEach(([x, z], i) =>
    tiles.setMatrixAt(i, new T.Matrix4().makeTranslation(x, -0.072, z)),
  )
  world.add(tiles)
  const fortified = flat(
    world,
    0.77,
    1.05,
    -0.05,
    paint(192, 1, (c) => {
      trim(c, 0.9, 0.13)
      line(c, 0.82, 0.055, '#b1fdff')
      for (let j = 0; j < 12; j++) {
        c.rotate(Math.PI / 6)
        disc(c, 0, -0.91, 0.068, '#16354f')
        disc(c, -0.014, -0.93, 0.038, '#c7ffff')
      }
    }),
  )
  fortified.visible = false
  const lights = [],
    posts = [],
    wick = []
  for (const side of [-1, 1]) {
    for (const sign of [-1, 1]) {
      const x = side * 5.45,
        z = sign * 5.81
      posts.push([x, -0.71, z, obsidian])
      for (let i = 0; i < 5; i++) {
        const a = i * 2.39,
          b = i === 0 ? 0 : 0.46
        const px = x + b * Math.sin(a),
          pz = z + b * Math.cos(a)
        const scale = i === 0 ? 1.14 : 0.36 + i * 0.089
        wick.push([px, -0.12 + scale * 0.33, pz, 0xd18c52, scale])
        lights.push([px, -0.12 + scale * 0.69, pz, scale])
      }
    }
  }
  cast(world, relief(0.73, 0.88, 8, 0.95), posts)
  cast(
    world,
    relief(0.81, 0.125, 8),
    posts.map(([x, , z]) => [x, -0.18, z, bronze]),
  )
  const shrines = domains(world, posts)
  const candles = cast(world, relief(0.123, 0.69, 9, 0.145), wick, 0)
  cast(
    world,
    relief(0.77, 0.066, 8),
    posts.map(([x, , z]) => [x, -0.4, z, gold]),
  )
  cast(
    world,
    relief(0.9, 0.066, 8),
    posts.map(([x, , z]) => [x, -0.87, z, bronze]),
  )
  const trimPosts = posts.flatMap(([x, , z]) =>
    Array.from({ length: 8 }, (_, i) => [
      x + 0.74 * Math.cos(i * step),
      -0.606,
      z + 0.74 * Math.sin(i * step),
      bronze,
    ]),
  )
  cast(world, relief(0.068, 0.55, 6, 0.097), trimPosts)
  // Lantern cages around the four ritual fires.
  const spires = posts.flatMap(([x, , z]) =>
    Array.from({ length: 6 }, (_, j) => {
      const a = (j * Math.PI) / 3
      return [
        x + 0.684 * Math.sin(a),
        0.103,
        z + 0.684 * Math.cos(a),
        j % 2 ? bronze : gold,
        j % 2 ? 0.66 : 1,
      ]
    }),
  )
  cast(world, relief(0.007, 0.675, 5, 0.077), spires)
  cast(
    world,
    new T.TorusGeometry(0.704, 0.034, 6, 24).rotateX(Math.PI / 2),
    posts.map(([x, , z]) => [x, 0.162, z, gold]),
  )
  const glow = paint(96, 1, (c) =>
    disc(
      c,
      0,
      0,
      1,
      gradient(c.createRadialGradient(0, 0, 0, 0, 0, 1), [
        '#ffffe7',
        '#ffab49aa',
        '#ff680038',
        '#ff841109',
        '#0000',
      ]),
    ),
  )
  const heat = new T.InstancedMesh(
    new T.PlaneGeometry(1.12, 1.12).rotateX(-1),
    new T.MeshBasicMaterial({
      map: glow,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    lights.length,
  )
  const fire = new T.InstancedMesh(
    new T.OctahedronGeometry(0.105),
    new T.MeshBasicMaterial({ color: 0xffc763 }),
    lights.length,
  )
  const dust = new T.InstancedMesh(
    new T.OctahedronGeometry(0.027),
    new T.MeshBasicMaterial({ color: 0xffbb60 }),
    56,
  )
  world.add(heat, fire, dust)
  const tmp = new T.Object3D()
  function set(mesh, i, x, y, z, s, h = s) {
    tmp.position.set(x, y, z)
    tmp.scale.set(s, h, s)
    tmp.updateMatrix()
    mesh.setMatrixAt(i, tmp.matrix)
  }
  return {
    show(s) {
      const hue = [0xffbd76, 0xff622b, 0x57ffda, 0xb6efff, 0xe29cff, 0xffbe55][
        s.realm || 0
      ]
      shrines.show(s.realm || 0, hue, s.units)
      candles.visible = fire.visible = !s.realm
      dust.material.color.setHex(hue)
      heat.count = fire.visible ? lights.length : posts.length
      fire.material.color.setHex(hue)
      heat.material.color.setHex(
        [0xffffff, 0xffae6a, 0x71ffcb, 0x99dbff, 0xcc99ff, 0xffdf8f][
          s.realm || 0
        ],
      )
      seats.forEach((_, i) => {
        const actor = s.units.findIndex((u) => u.hp && u.slot === i)
        rims.setColorAt(
          i,
          new T.Color(
            actor === 0
              ? 0x61e5ff
              : actor > 0
                ? s.units[actor].name.startsWith('Orion')
                  ? actor === 1
                    ? 0xe899ff
                    : 0x86dfff
                  : 0xfe8a3a
                : gold,
          ),
        )
      })
      rims.instanceColor.needsUpdate = true
      fortified.visible = Number.isInteger(s.fort)
      if (fortified.visible) {
        const [x, z] = seats[s.fort]
        fortified.position.set(x, -0.04, z)
      }
    },
    tick(t, angle) {
      shrines.tick(t, angle)
      ring.rotation.y = angle * 0.38
      lights.forEach(([x, y, z, r], i) => {
        if (!fire.visible && i % 5) return
        const k =
          r *
          (1 + 0.18 * Math.sin(t * 9 + i * 21) + 0.16 * Math.sin(t * 5 - i * 3))
        set(fire, i, x, y + 0.09, z, 0.77 * r, 1.96 * k)
        set(
          heat,
          fire.visible ? i : i / 5,
          x,
          y + 0.1,
          z,
          fire.visible ? k : k * 1.52,
        )
      })
      for (let i = 0; i < dust.count; i++) {
        const a = i * 2.39 + t * 0.042
        const r = 5.05 + (i % 10) * 0.22
        const p = (t * 0.21 + i * 0.33) % 1
        set(
          dust,
          i,
          r * Math.sin(a),
          p * 2.1 - 0.53,
          r * Math.cos(a),
          Math.sin(Math.PI * p),
        )
      }
      for (const m of [dust, heat, fire]) m.instanceMatrix.needsUpdate = true
    },
  }
}

// A fan of particles drawn from the face of the card, towards its holder.
// Defence raises a palisade, attacks forge a blade, healing spirals inwards.
export function invocation(world) {
  const shards = new T.InstancedMesh(
    new T.OctahedronGeometry(0.11),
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
  return (event, p, slot, color) => {
    shards.visible = !!event && event.action !== 'Vide' && p > 0 && p < 0.65
    if (!shards.visible) return
    shards.material.color.copy(color)
    shards.material.opacity = Math.sin((Math.PI * p) / 0.65)
    const [x, z] = seats[slot],
      a = step * slot
    const defend = event.action === 'Bouclier',
      attack = event.action === 'Épée' || event.action === 'Marteau'
    const flame = event.element === 'Feu'
    const startX = Math.sin(a) * 3.3,
      startZ = -Math.cos(a) * 3.3
    for (let j = 0; j < shards.count; j++) {
      const h = Math.min(1, Math.max(0, (p - j * 0.005) * 2.12))
      const rise = Math.sin(h * Math.PI)
      const arc = (2 * Math.PI * j) / shards.count + (defend ? 0 : h * 4.4)
      const rad = defend ? 1.12 : flame ? 0.61 : attack ? 0.19 : 0.85
      point.position.set(
        startX + (x - startX) * h + Math.cos(arc) * rad * rise,
        0.33 + rise * (0.83 + (j % 5) * 0.23) + h,
        startZ + (z - startZ) * h + Math.sin(arc) * rad * rise,
      )
      point.scale
        .set(defend ? 1.7 : 0.69, defend ? 4.6 : flame ? 3 + (j % 3) : 1.75, 1)
        .multiplyScalar(rise)
      point.updateMatrix()
      shards.setMatrixAt(j, point.matrix)
    }
    shards.instanceMatrix.needsUpdate = true
  }
}
