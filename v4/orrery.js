import * as T from 'three'
import { paint, flat, disc, line, trim } from '../wheel.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const full = Math.PI * 2
const stones = [0x86eeff, 0xff6531, 0x33f7bc, 0xc0eaff, 0xd990ff, 0xffbd38]

// Collars, claws and planet cast in one batch, with a second layer for enamel.
function batch(parent, material) {
  const parts = []
  return {
    add(geo, c, x, y, z, a = 0) {
      const g = geo.index ? geo.toNonIndexed() : geo
      g.rotateY(-a).translate(x, y, z)
      const colors = new Float32Array(g.attributes.position.count * 3)
      const tint = new T.Color(c)
      for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i)
      g.setAttribute('color', new T.BufferAttribute(colors, 3))
      parts.push(g)
    },
    merge() {
      const mesh = new T.Mesh(mergeGeometries(parts), material)
      parent.add(mesh)
      parts.forEach((g) => g.dispose())
      return mesh
    },
  }
}
export function orrery(core, rotor) {
  const bronze = new T.MeshStandardMaterial({
    roughness: 0.43,
    metalness: 0.37,
    vertexColors: true,
  })
  const enamel = new T.MeshBasicMaterial({ vertexColors: true })
  const mounts = batch(core, bronze)
  const lights = batch(core, enamel)
  const ring = (r, d, h, c) =>
    mounts.add(
      new T.TorusGeometry(r, d, 6, 56).rotateX(-Math.PI / 2),
      c,
      0,
      h,
      0,
    )
  ring(0.478, 0.029, 0.152, 0x926035)
  ring(0.931, 0.038, 0.158, 0x9c6c47)
  for (let i = 0; i < 8; i++) {
    const a = (full * i) / 8 + Math.PI / 8
    const post = (layer, r, geo, c, h) =>
      layer.add(geo, c, r * Math.sin(a), h, -r * Math.cos(a), a)
    post(
      mounts,
      0.467,
      new T.OctahedronGeometry(1).scale(0.062, 0.064, 0.175),
      0xffcf76,
      0.226,
    )
    post(
      lights,
      0.439,
      new T.OctahedronGeometry(1).scale(0.029, 0.033, 0.081),
      0xeeffff,
      0.278,
    )
    post(
      mounts,
      0.812,
      new T.OctahedronGeometry(1).scale(0.064, 0.047, 0.165),
      0xcb9959,
      0.178,
    )
    post(
      mounts,
      0.91,
      new T.CylinderGeometry(0.076, 0.097, 0.077, 8),
      0x92613b,
      0.198,
    )
    post(lights, 0.91, new T.OctahedronGeometry(0.051), 0xffffff, 0.241)
  }
  mounts.merge()
  const eyes = lights.merge()
  const verge = flat(
    rotor,
    4.478,
    4.785,
    0.021,
    paint(1024, 4.785, (c) => {
      disc(c, 0, 0, 4.785, '#201827')
      trim(c, 4.74, 0.073)
      line(c, 4.657, 0.043, '#0e121f')
      trim(c, 4.512, 0.062)
      for (let i = 0; i < 128; i++) {
        c.rotate(full / 128)
        c.fillStyle = i % 4 ? '#b78249' : '#ffdf95'
        c.fillRect(-0.021, -4.699, 0.042, i % 4 ? 0.084 : 0.143)
        if (i % 4 === 0) {
          disc(c, 0, -4.639, 0.067, '#392c2b')
          disc(c, 0, -4.639, 0.046, '#ffd9a1')
        }
      }
    }),
  )
  const dial = flat(
    core,
    0.31,
    0.405,
    0.355,
    paint(256, 0.405, (c) => {
      line(c, 0.339, 0.014, 'white')
      for (let i = 0; i < 32; i++) {
        c.rotate(full / 32)
        c.fillStyle = 'white'
        c.fillRect(-0.006, -0.4, 0.012, i % 4 ? 0.028 : 0.062)
      }
    }),
    {
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: T.AdditiveBlending,
    },
  )
  const gem = core.children.find(
    (m) =>
      !m.isInstancedMesh &&
      m.geometry?.type === 'BufferGeometry' &&
      m.material.vertexColors,
  )
  const base = gem.geometry.attributes.color.array.slice()
  const ringColor = new T.Color()
  return {
    show(s) {
      const c = s.crystal?.color || stones[s.realm] || stones[0]
      ringColor.setHex(c)
      eyes.material.color.setHex(c)
      const rgb = gem.geometry.attributes.color
      for (let i = 0; i < rgb.count; i++) {
        const n = i * 3,
          v = base[n + 1]
        rgb.setXYZ(
          i,
          ringColor.r * v + base[n] * 0.56,
          ringColor.g * v + base[n] * 0.31,
          ringColor.b * v + base[n] * 0.26,
        )
      }
      rgb.needsUpdate = true
      verge.material.color.setHex(s.enraged ? 0xff8447 : 0xffffff)
    },
    tick(t, angle, pulse) {
      dial.rotation.z = t * 0.63 - angle * 1.12
      dial.material.opacity = 0.44 + 0.17 * Math.sin(t * 2) + pulse * 0.34
      gem.position.y = 0.053 + 0.039 * Math.cos(t * 2) + 0.18 * pulse
      dial.position.y = gem.position.y + 0.262
      gem.rotation.y += angle * 0.18
    },
  }
}
