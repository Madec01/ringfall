import * as T from 'three'
import { paint, flat, disc, line } from '../wheel.js'

// The floor is shared by the six temples. The incised zodiac catches
// a different light in each, while the four shrines change silhouette.
export function domains(world, posts) {
  const zodiac = flat(
    world,
    4.96,
    7.65,
    -0.97,
    paint(768, 7.65, (c) => {
      for (const r of [5.08, 5.23, 6.54, 6.62, 6.98, 7.39])
        line(c, r, 0.036, '#ffe9bd')
      for (let j = 0; j < 64; j++) {
        c.rotate(Math.PI / 32)
        const main = j % 8 === 4
        c.fillStyle = '#ffdc96'
        c.fillRect(-0.023, -6.99, 0.046, j % 2 ? 0.14 : 0.3)
        if (main) {
          c.save()
          c.translate(0, -5.85)
          for (let i = 0; i < 4; i++) {
            c.rotate(Math.PI / 2)
            c.beginPath()
            c.moveTo(-0.12, -0.12)
            c.lineTo(0, -0.52)
            c.lineTo(0.12, -0.12)
            c.strokeStyle = '#ffe2ab'
            c.lineWidth = 0.043
            c.stroke()
          }
          disc(c, 0, 0, 0.098, '#fffada')
          c.restore()
        }
        disc(c, 0, -7.2, j % 2 ? 0.03 : 0.064, '#ffecbb')
      }
    }),
    {
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      blending: T.AdditiveBlending,
    },
  )
  const tmp = new T.Object3D()
  const metal = new T.MeshStandardMaterial({
    color: 0xe9a85d,
    roughness: 0.31,
    metalness: 0.61,
  })
  function pool(geo, n, mat = metal) {
    const obj = new T.InstancedMesh(geo, mat, n)
    obj.frustumCulled = false
    world.add(obj)
    return obj
  }
  const hoops = pool(new T.TorusGeometry(1, 0.052, 6, 36), 12)
  const shards = pool(
    new T.OctahedronGeometry(),
    32,
    new T.MeshStandardMaterial({
      flatShading: true,
      metalness: 0.22,
      roughness: 0.18,
    }),
  )
  const stars = pool(
    new T.IcosahedronGeometry(1, 1),
    12,
    new T.MeshBasicMaterial(),
  )
  const teeth = pool(new T.BoxGeometry(), 48)
  const batches = [hoops, shards, stars, teeth]
  function place(mesh, x, y, z, w, h = w, d = w, rx = 0, ry = 0, rz = 0) {
    tmp.position.set(x, y, z)
    tmp.rotation.set(rx, ry, rz)
    tmp.scale.set(w, h, d)
    tmp.updateMatrix()
    mesh.setMatrixAt(mesh.count++, tmp.matrix)
  }
  let realm = 0
  const occupied = [7, 5, 1, 3].map((slot) => ({ slot, busy: false }))
  return {
    show(id, hue, units) {
      for (const post of occupied)
        post.busy = units.some((u) => u.slot === post.slot && u.hp)
      realm = id
      zodiac.material.color.setHex(hue)
      for (const m of batches) m.visible = !!realm
      shards.material.color.setHex(hue)
      shards.material.emissive.setHex(hue).multiplyScalar(0.26)
      stars.material.color.setHex(hue).lerp(new T.Color(0xffffff), 0.58)
    },
    tick(t, angle) {
      if (!realm) return
      for (const m of batches) m.count = 0
      for (let i = 0; i < 4; i++) {
        const [x, , z] = posts[i],
          a = t * 0.83 + (i * Math.PI) / 2
        const y = 0.63 + 0.088 * Math.sin(a * 2)
        // Yield the skyline to the miniature and its weapon at a nearby seat.
        if (occupied[i].busy) {
          place(stars, x, 0.21, z, 0.17)
          continue
        }
        switch (realm) {
          case 1: // Forge — an open furnace and smouldering embers
            for (let j = 0; j < 8; j++) {
              const u = (j * Math.PI) / 4,
                b = 0.47 + 0.12 * Math.sin(a * 5 + j * 8)
              place(
                shards,
                x + b * Math.sin(u),
                0.28,
                z + b * Math.cos(u),
                0.165,
                b + 0.19,
                0.165,
                0,
                u,
                -0.24,
              )
            }
            place(stars, x, 0.32, z, 0.41, 0.29, 0.41)
            place(hoops, x, 0.54, z, 0.64, 0.64, 0.64, Math.PI / 2)
            break
          case 2: // Temple — a pearl suspended over concentric ripples
            place(stars, x, y, z, 0.23)
            for (let j = 0; j < 3; j++) {
              const f = (t * 0.59 + j / 3) % 1,
                r = 0.2 + 0.68 * f
              place(
                hoops,
                x,
                0.44 - f * 0.36,
                z,
                r,
                r,
                r,
                Math.PI / 2 + 0.24 * Math.cos(a + j),
              )
            }
            break
          case 3: // Sanctuary — crystals fanning out of the stone
            place(shards, x, 0.62, z, 0.34, 1.12, 0.34, 0, 0.3)
            for (let j = 0; j < 7; j++) {
              const b = (j * Math.PI * 2) / 7
              place(
                shards,
                x + 0.38 * Math.sin(b),
                0.34,
                z + 0.38 * Math.cos(b),
                0.21,
                0.65 + 0.12 * Math.sin(5 * j),
                0.21,
                0.38 * Math.cos(b),
                0,
                -0.38 * Math.sin(b),
              )
            }
            break
          case 4: // Observatory — a miniature armillary sphere
            place(shards, x, y, z, 0.37, 0.53, 0.37, 0, a)
            place(hoops, x, y, z, 0.74, 0.74, 0.74, -0.88, 0, 0.3)
            place(hoops, x, y, z, 0.67, 0.67, 0.67, 0.5, a)
            for (let j = 0; j < 3; j++) {
              const phase = a + (2 * Math.PI * j) / 3
              place(
                stars,
                x + 0.74 * Math.cos(phase),
                y + 0.46 * Math.sin(phase),
                z - 0.58 * Math.sin(phase),
                j ? 0.066 : 0.136,
              )
            }
            break
          case 5: // Horology — escapements driven by the shared ring
            for (const r of [0.25, 0.57, 0.67])
              place(hoops, x, 0.45, z, r, r, r, -1)
            for (let j = 0; j < 12; j++) {
              const u =
                (j * Math.PI) / 6 + (i % 2 ? -1 : 1) * (angle + 0.15 * t)
              const spoke = j % 3 === 0,
                r = spoke ? 0.51 : 0.71
              place(
                teeth,
                x + r * Math.cos(u),
                0.45 + 0.54 * r * Math.sin(u),
                z - 0.84 * r * Math.sin(u),
                spoke ? 0.57 : 0.19,
                0.156,
                0.12,
                -1,
                0,
                u,
              )
            }
            place(stars, x, 0.45, z, 0.17)
        }
      }
      for (const m of batches) m.instanceMatrix.needsUpdate = true
    },
  }
}
