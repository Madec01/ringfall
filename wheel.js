import { hotSlots, stars, tide, frozen } from './boards.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const π = Math.PI,
  τ = π * 2,
  step = π / 4
const bounds = [
  [3.25, 4.5],
  [2.1, 3.25],
  [1, 2.1],
]
const glyphs = {
  Épée: [
    '#fff1c6',
    'M52 3L60 3 60 14 29 44 34 49 30 53 24 48 14 58 14 62 6 62 2 58 2 51 7 51 17 41 11 35 15 31 20 35Z',
    'M24 39L58 6',
  ],
  Bouclier: [
    '#ffe5ae',
    'M32 2Q44 10 57 10Q58 47 32 62Q6 48 7 10Q19 11 32 2Z M32 9Q22 15 13 15Q14 42 32 54Q50 42 51 15Q41 14 32 9Z M32 14L37 25 46 28 37 32 32 49 27 32 18 28 27 25Z',
  ],
  Marteau: [
    '#ffdda0',
    'M22 6L34 1 61 28 56 41 48 44 18 14Z M28 28L36 36 14 61 3 51Z',
    'M26 8L53 35M38 5L31 12M57 23L50 31',
  ],
  Arc: [
    '#ffefcc',
    'M4 13Q14 9 23 10Q46 10 54 32Q57 44 52 60L46 44Q46 17 20 18Z M44 5L61 3 59 20 54 14 10 58 6 54 50 10Z M7 13L52 58 45 54 9 18Z',
  ],
  Soin: [
    '#95ffc3',
    'M24 3H40V22H59V39H40V59H24V39H5V22H24Z',
    'M32 11V51M13 30H51',
  ],
  Vide: [
    '#ff8270',
    'M4 32A28 28 0 1 1 60 32A28 28 0 1 1 4 32 M10 32A22 22 0 1 1 54 32A22 22 0 1 1 10 32 M7 50L50 7 57 14 14 57Z',
  ],
  Eau: [
    '#54ceff',
    'M32 1C32 1 9 26 9 39A23 23 0 1 0 55 39Q54 28 32 1 M16 34Q14 54 34 56Q9 62 16 34',
  ],
  Glace: [
    '#9cfaff',
    'M32 1L41 17 35 14V27L47 20 41 16 60 16 51 32 50 25 38 32 50 39 51 32 60 48 41 48 47 44 35 37V50L41 47 32 63 23 47 29 50V37L17 44 23 48 4 48 13 32 14 39 26 32 14 25 13 32 4 16 23 16 17 20 29 27V14L23 17Z',
  ],
  Feu: [
    '#ff7625',
    'M32 62Q-4 56 16 21Q15 33 21 34Q19 29 30 16Q35 8 30 1Q50 11 44 31Q51 27 50 19Q71 53 32 62 M33 58Q48 53 38 36L35 44Q36 35 30 30Q31 36 25 43Q19 55 33 58',
  ],
  Foudre: ['#ffe239', 'M33 2H56L36 25H55L13 63 26 36H8Z'],
  Terre: [
    '#91dc73',
    'M1 53L20 21 26 31 16 46 39 5 63 53H21L34 33 43 46 39 20 20 53Z',
  ],
  Ombre: [
    '#d392ff',
    'M45 3A30 30 0 1 0 60 43Q38 56 26 35Q18 14 45 3 M45 12L49 23 59 27 49 31 45 42 41 31 31 27 41 23Z',
  ],
  Simple: [
    '#fde3ab',
    'M32 1L54 32 32 63 10 32Z M32 12L17 32 32 52 47 32Z M32 21L39 32 32 43 25 32Z',
  ],
  Double: [
    '#fff1c0',
    'M3 19L32 2 61 19 61 31 32 14 3 31Z M3 43L32 26 61 43 61 55 32 38 3 55Z',
  ],
  Zone: [
    '#ffe1a3',
    'M2 32A30 30 0 1 1 62 32A30 30 0 1 1 2 32 M8 32A24 24 0 1 1 56 32A24 24 0 1 1 8 32 M32 9L38 26 55 32 38 38 32 55 26 38 9 32 26 26Z',
  ],
  Drain: [
    '#ffc2bc',
    'M12 5Q-10 48 32 62Q74 48 52 5Q57 40 32 46Q7 40 12 5 M32 1Q20 21 20 26A12 12 0 1 0 44 26Q44 21 32 1',
  ],
  Percée: [
    '#ffe6b3',
    'M32 1L49 31 36 25 36 63H28V25L15 31Z M4 17L22 28V37L4 26Z M42 28L60 17V26L42 37Z M4 36L22 47V56L4 45Z M42 47L60 36V45L42 56Z',
  ],
  Écho: [
    '#fff4ce',
    'M49 10A28 28 0 1 0 60 37H52A20 20 0 1 1 43 16L35 24H59V1Z M32 20L43 32 32 44 21 32Z',
  ],
}

// Shared by the ring atlas, combat readout and simulator. SVG keeps the
// engraving crisp at every device pixel ratio without another texture request.
const urls = new Map()
export function glyphURL(name) {
  if (name === 'Force') name = 'Double'
  if (urls.has(name)) return urls.get(name)
  if (!Object.hasOwn(glyphs, name)) return ''
  const [ink, path, cut] = glyphs[name]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 68 68"><path fill="${ink}" fill-rule="evenodd" stroke="${ink}" stroke-width="1.25" d="${path}"/>${cut ? `<path fill="none" stroke="#794923" stroke-width="2.4" d="${cut}"/>` : ''}</svg>`
  const url = 'data:image/svg+xml,' + encodeURIComponent(svg)
  urls.set(name, url)
  return url
}

function paint(n, radius, draw) {
  const page = document.createElement('canvas')
  page.width = page.height = n
  const c = page.getContext('2d')
  c.translate(n / 2, n / 2)
  c.scale(n / (radius * 2), n / (radius * 2))
  draw(c)
  let map = new T.CanvasTexture(page)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 2
  return map
}
function line(c, r, w, color, start = 0, end = τ) {
  c.beginPath()
  c.arc(0, 0, r, start, end)
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}
function disc(c, x, y, r, color) {
  c.beginPath()
  c.arc(x, y, r, 0, τ)
  c.fillStyle = color
  c.fill()
}
function gradient(g, colors) {
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}
function trim(c, r, w) {
  const g = gradient(c.createLinearGradient(-r, -r, r, r), [
    '#633b1e',
    '#ffdc8a',
    '#84462b',
    '#f4bd6d',
    '#603d26',
    '#ffdb8d',
    '#804126',
  ])
  line(c, r, w + 0.045, '#10090c')
  line(c, r, w, g)
  line(c, r + w * 0.38, 0.012, '#ffecb3')
  line(c, r - w * 0.34, 0.015, '#4c241a')
}
function sector(c, a, b, h) {
  c.beginPath()
  c.arc(0, 0, b, -π / 2 - h, -π / 2 + h)
  c.arc(0, 0, a, -π / 2 + h, -π / 2 - h, true)
  c.closePath()
}
function face(a, b, index) {
  return paint([1024, 768, 512][index], b, (c) => {
    const tint = ['#404359', '#20414a', '#473759'][index]
    const g = gradient(c.createRadialGradient(0, 0, a, 0, 0, b), [
      '#090815',
      tint,
      '#151522',
      '#262230',
      tint,
      '#070615',
    ])
    const metal = gradient(c.createLinearGradient(-b, b, b, -b), [
      '#4d291b',
      '#ffc273',
      '#6a402b',
      '#ffc777',
      '#764220',
    ])
    disc(c, 0, 0, b, '#0c090f')
    for (let i = 0; i < 8; i++) {
      const h = step / 2
      sector(c, a + 0.055, b - 0.055, h - 0.008)
      c.fillStyle = g
      c.fill()
      c.lineWidth = 0.043
      c.strokeStyle = '#06060e'
      c.stroke()
      sector(c, a + 0.065, b - 0.067, h - 0.019)
      c.lineWidth = 0.025
      c.strokeStyle = metal
      c.stroke()
      sector(c, a + 0.125, b - 0.134, h - 0.039)
      c.lineWidth = 0.012
      c.strokeStyle = '#aa8461'
      c.stroke()
      if (index === 0) {
        c.save()
        c.translate(0, -(a + b) / 2)
        line(c, 0.556, 0.018, '#987148')
        for (let j = 0; j < 24; j++) {
          c.fillStyle = '#ca995c'
          c.fillRect(-0.01, -0.54, 0.02, j % 3 === 0 ? 0.077 : 0.037)
          c.rotate(τ / 24)
        }
        c.restore()
      }
      for (let sign of [1, -1]) {
        c.save()
        c.scale(sign, 1)
        c.rotate(h)
        let m = (a + b) / 2
        if (index !== 2) {
          c.beginPath()
          c.moveTo(-0.11, -a - 0.15)
          c.bezierCurveTo(-0.2, -m, -0.53, -m + 0.14, -0.27, -m - 0.17)
          c.bezierCurveTo(-0.13, -m - 0.3, -0.13, -m, -0.27, -m - 0.06)
          c.moveTo(-0.34, -m - 0.07)
          c.lineTo(-0.65, -b + 0.2)
          c.lineTo(-0.21, -m - 0.32)
          c.strokeStyle = '#b7844e'
          c.lineWidth = 0.022
          c.stroke()
          disc(c, -0.22, -m - 0.08, 0.048, '#dcac6f')
        }
        for (let r of [a + 0.105, b - 0.105]) {
          disc(c, -0.105, -r, 0.067, '#160d0a')
          disc(c, -0.105, -r, 0.045, '#a56d35')
          disc(c, -0.116, -r - 0.013, 0.025, '#ffdc90')
        }
        c.restore()
      }
      c.rotate(step)
    }
    trim(c, b - 0.046, 0.063)
    trim(c, a + 0.039, 0.045)
    let seed = 1234567
    const noise = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
    for (let i = 0; i < 8500; i++) {
      c.rotate(noise() * τ)
      c.fillStyle = i % 2 ? '#eee1bc24' : '#09000355'
      c.fillRect(
        0,
        a + noise() * (b - a),
        0.008 + noise() ** 5 * 0.125,
        0.004 + noise() * 0.017,
      )
    }
  })
}
function iconAtlas() {
  return paint(768, 256, (c) => {
    Object.values(glyphs).forEach(([color, d, engraving], i) => {
      c.save()
      c.translate(-256 + (i % 4) * 128, -256 + Math.floor(i / 4) * 104)
      c.translate(32, 20)
      c.shadowColor = color
      c.shadowBlur = 3
      c.fillStyle = color
      const path = new Path2D(d)
      c.fill(path, 'evenodd')
      c.shadowBlur = 0
      c.strokeStyle = '#160c17'
      c.lineWidth = 3.4
      c.stroke(path)
      c.fill(path, 'evenodd')
      c.lineWidth = 1.05
      c.strokeStyle = '#fff9ca'
      c.stroke(path)
      if (engraving) {
        c.lineWidth = 2
        c.strokeStyle = '#91613a'
        c.stroke(new Path2D(engraving))
      }
      c.restore()
    })
  })
}

function mesh(parent, geo, material, y) {
  let obj = new T.Mesh(geo, material)
  obj.position.y = y
  parent.add(obj)
  return obj
}
function flat(parent, a, b, y, map, options = {}) {
  const mat = new T.MeshBasicMaterial({ map, ...options })
  const obj = mesh(parent, new T.RingGeometry(a, b, 144), mat, y)
  obj.rotation.x = -π / 2
  return obj
}
function gear() {
  const shape = new T.Shape()
  for (let i = 0; i < 14; i++) {
    for (let [f, r] of [
      [0, 0.78],
      [0.16, 0.78],
      [0.27, 1],
      [0.73, 1],
      [0.84, 0.78],
    ]) {
      const theta = ((i + f) * τ) / 14
      shape[i + f === 0 ? 'moveTo' : 'lineTo'](
        Math.cos(theta) * r,
        Math.sin(theta) * r,
      )
    }
  }
  for (let i = 0; i < 6; i++) {
    const hole = new T.Path()
    hole.absarc(
      Math.cos((i * τ) / 6) * 0.46,
      Math.sin((i * τ) / 6) * 0.46,
      0.176,
      0,
      τ,
      true,
    )
    shape.holes.push(hole)
  }
  const geo = new T.ExtrudeGeometry(shape, {
    curveSegments: 5,
    depth: 0.11,
    bevelSize: 0.034,
    bevelThickness: 0.033,
    bevelSegments: 1,
  })
  geo.rotateX(-π / 2)
  const hub = new T.CylinderGeometry(0.235, 0.28, 0.14, 16).toNonIndexed()
  hub.translate(0, 0.15, 0)
  const pin = new T.CylinderGeometry(0.109, 0.13, 0.06, 8).toNonIndexed()
  pin.translate(0, 0.235, 0)
  const merged = mergeGeometries([geo, hub, pin])
  const color = new T.Color(),
    pos = merged.getAttribute('position'),
    colors = []
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getZ(i)),
      y = pos.getY(i)
    color.setHex(
      r < 0.16
        ? 0x503530
        : r < 0.28
          ? 0xffefbb
          : r > 0.78
            ? 0xe8c69b
            : y < 0.09
              ? 0x341e1c
              : 0xa78877,
    )
    colors.push(...color.toArray())
  }
  merged.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return merged
}
function mechanism(group, brass) {
  const wheels = []
  const cogMaterial = brass.clone()
  cogMaterial.vertexColors = true
  cogMaterial.emissive.set(0x160909)
  const gears = new T.InstancedMesh(gear(), cogMaterial, 8)
  group.add(gears)
  for (let i = 0; i < 8; i++) {
    const obj = new T.Object3D()
    obj.rotation.y = i % 2 ? π / 14 : 0
    obj.position.set(
      Math.sin(i * step) * 0.68,
      0.012,
      Math.cos(i * step) * 0.68,
    )
    obj.scale.setScalar(0.283)
    wheels.push(obj)
  }
  const bezel = mesh(
    group,
    new T.TorusGeometry(0.416, 0.052, 8, 48),
    brass,
    0.131,
  )
  bezel.rotation.x = π / 2
  const gemColors = [
    '#8cffff',
    '#2af3ff',
    '#128cb8',
    '#21579e',
    '#11f9ff',
    '#ddffff',
    '#2ecddc',
    '#128fdb',
  ]
  const stone = new T.BufferGeometry(),
    pts = [],
    rgb = []
  for (let i = 0; i < 8; i++) {
    const v = (j, r, y) => [Math.cos(step * j) * r, y, Math.sin(step * j) * r]
    function facet(k, ...p) {
      pts.push(...p.flat())
      let color = new T.Color(gemColors[k % 8])
      for (let j = 0; j < 3; j++) rgb.push(...color.toArray())
    }
    const a = v(i, 0.39, 0.128),
      b = v(i + 1, 0.39, 0.128),
      c = v(i + 0.5, 0.194, 0.35),
      d = v(i + 1.5, 0.194, 0.35)
    facet(i, a, c, b)
    facet(i + 3, c, d, b)
    facet(i % 2 ? 5 : 0, c, [0, 0.4, 0], d)
  }
  stone.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  stone.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  const gem = mesh(
    group,
    stone,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
    0,
  )
  const glowMap = paint(128, 1, (c) => {
    disc(
      c,
      0,
      0,
      1,
      gradient(c.createRadialGradient(0, 0, 0, 0, 0, 1), [
        '#faffff',
        '#00e8ff99',
        '#00d9ff44',
        '#0055ff22',
        '#0000',
      ]),
    )
  })
  const glow = flat(group, 0, 1.22, 0.42, glowMap, {
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  return (t, motion) => {
    wheels.forEach((g, i) => {
      g.rotation.y =
        (i % 2 ? 1 : -1) * (0.5 * t + motion * 3.1) + (i % 2 ? π / 14 : 0)
      g.updateMatrix()
      gears.setMatrixAt(i, g.matrix)
    })
    gears.instanceMatrix.needsUpdate = true
    gem.rotation.y = 0.27 * t
    glow.material.opacity = 0.28 + 0.085 * Math.cos(3 * t)
  }
}
function alignment() {
  return paint(512, 4.65, (c) => {
    c.rotate(step * 4)
    for (let [a, b] of bounds) {
      sector(c, a + 0.075, b - 0.075, step / 2 - 0.024)
      c.shadowColor = '#ffaf21'
      c.shadowBlur = 4
      c.strokeStyle = '#ffca63'
      c.lineWidth = 0.051
      c.stroke()
      c.fillStyle = '#ffb22412'
      c.fill()
      c.shadowBlur = 0
    }
    for (let r of [1, 2.1, 3.25, 4.55]) {
      c.save()
      c.translate(0, -r)
      c.scale(1, 1.33)
      c.rotate(π / 4)
      c.shadowColor = '#ffb23a'
      c.shadowBlur = 10
      c.fillStyle = '#ffe58b'
      c.fillRect(-0.084, -0.084, 0.168, 0.168)
      c.restore()
    }
    c.fillStyle = '#fff5cb'
    for (let [a, b] of bounds) {
      const gap = (b - a - 0.82) / 2
      c.fillRect(-0.029, -a - gap, 0.058, gap)
      c.fillRect(-0.029, -b, 0.058, gap)
    }
  })
}
function body(group, brass) {
  mesh(
    group,
    new T.CylinderGeometry(4.62, 4.55, 0.44, 128),
    new T.MeshStandardMaterial({ color: 0x422718, roughness: 0.5 }),
    -0.243,
  )
  const cross = [
    [4.55, -0.48],
    [4.66, -0.42],
    [4.66, -0.354],
    [4.575, -0.314],
    [4.59, -0.2],
    [4.64, -0.17],
    [4.64, -0.119],
    [4.66, -0.08],
    [4.59, -0.012],
    [4.5, -0.012],
    [4.5, -0.05],
  ]
  mesh(
    group,
    new T.LatheGeometry(
      cross.map((v) => new T.Vector2(...v)),
      144,
    ),
    brass,
    0,
  )
  flat(
    group,
    4.49,
    4.65,
    0.002,
    paint(1024, 4.65, (c) => {
      disc(c, 0, 0, 4.65, '#59331b')
      trim(c, 4.585, 0.12)
      for (let i = 0; i < 192; i++) {
        c.fillStyle = '#2a120c'
        c.fillRect(-0.018, -4.64, 0.036, i % 3 ? 0.055 : 0.113)
        c.rotate(τ / 192)
      }
    }),
  )
  flat(
    group,
    0,
    1.01,
    0,
    paint(384, 1, (c) => {
      disc(c, 0, 0, 1, '#130d13')
      trim(c, 0.966, 0.05)
      trim(c, 0.81, 0.032)
      trim(c, 0.58, 0.064)
    }),
  )
}
// One dynamic mesh for all glyphs. Each inset travels with its sector while remaining readable.
function icons(group) {
  const geo = new T.BufferGeometry()
  const positions = new T.Float32BufferAttribute(new Float32Array(24 * 12), 3)
  const uvs = new T.Float32BufferAttribute(new Float32Array(24 * 8), 2)
  geo.setAttribute('position', positions)
  geo.setAttribute('uv', uvs)
  geo.setIndex(
    Array.from({ length: 24 }, (_, i) =>
      [0, 2, 1, 2, 3, 1].map((k) => 4 * i + k),
    ).flat(),
  )
  const material = new T.MeshBasicMaterial({
    map: iconAtlas(),
    transparent: true,
    depthWrite: false,
  })
  const obj = mesh(group, geo, material, 0.045)
  obj.frustumCulled = false
  obj.renderOrder = 3
  const names = Object.keys(glyphs)
  return (rings) => {
    rings.forEach(({ labels, delta, rim }, i) => {
      const r = (bounds[i][0] + bounds[i][1]) / 2
      const w = [0.575, 0.548, 0.459][i]
      labels.forEach((name, j) => {
        const id = names.indexOf(name)
        const angle = j * step + delta
        const x = r * Math.sin(angle),
          z = -r * Math.cos(angle)
        for (let k = 0; k < 4; k++) {
          const idx = (i * 8 + j) * 4 + k
          const a = k % 2 ? 1 : -1,
            b = k >= 2 ? 1 : -1
          positions.setXYZ(idx, x + w * a, rim.position.y, z + w * b * 1.065)
          uvs.setXY(
            idx,
            ((id % 4) * 128 + 64 + a * 43) / 512,
            1 - (Math.floor(id / 4) * 104 + 52 + b * 43) / 512,
          )
        }
      })
    })
    positions.needsUpdate = uvs.needsUpdate = true
  }
}
// Fixed inlays on the bezel share one canvas and one draw call.
function bezel(group) {
  const map = paint(1024, 5.08, () => {}),
    c = map.image.getContext('2d')
  const border = flat(group, 4.52, 5.08, 0.009, map, {
    transparent: true,
    depthWrite: false,
  })
  let lastBoard = -1
  return (board) => {
    if (lastBoard === board) return
    lastBoard = board
    border.visible = !!board
    if (!board) return
    const light = ['', '#ff9d47', '#46ffe3', '#c6f7ff', '#e1b5ff', '#fac572'][
      board
    ]
    c.clearRect(-6, -6, 12, 12)
    c.save()
    c.strokeStyle = light
    c.fillStyle = ['', '#862a10', '#0a4553', '#438ed9', '#62289e', '#79441f'][
      board
    ]
    c.lineWidth = 0.024
    c.shadowBlur = 8
    c.shadowColor = light
    for (let i = 0; i < 32; i++) {
      c.save()
      c.rotate((i * τ) / 32)
      c.translate(0, -4.59)
      c.beginPath()
      if (board === 1) {
        c.moveTo(-0.31, 0)
        c.lineTo(-0.16, -0.16)
        c.lineTo(-0.1, -0.09)
        c.lineTo(0.1, i % 2 ? -0.25 : -0.4)
        c.lineTo(0.13, -0.13)
        c.lineTo(0.31, 0)
      } else if (board === 2) {
        c.moveTo(-0.46, 0)
        c.bezierCurveTo(-0.15, -0.03, 0.04, -0.48, 0.35, -0.19)
        c.bezierCurveTo(0.12, -0.25, 0.25, 0, 0.46, 0)
      } else if (board === 3) {
        c.moveTo(-0.17, 0)
        c.lineTo(-0.12, -0.17)
        c.lineTo(0, i % 2 ? -0.28 : -0.46)
        c.lineTo(0.12, -0.17)
        c.lineTo(0.17, 0)
        c.lineTo(0, -0.11)
        c.lineTo(0, i % 2 ? -0.28 : -0.46)
      } else if (board === 4) {
        c.translate(0, -0.19)
        for (let j = 0; j < 4; j++) {
          c.lineTo(0, i % 2 ? -0.1 : -0.22)
          c.lineTo(0.037, -0.037)
          c.rotate(π / 2)
        }
        c.closePath()
      } else {
        c.moveTo(-0.24, 0)
        c.lineTo(-0.2, -0.26)
        c.lineTo(0.2, -0.26)
        c.lineTo(0.24, 0)
      }
      c.fill()
      c.stroke()
      c.restore()
    }
    if (board === 4) line(c, 4.78, 0.018, light)
    c.restore()
    map.needsUpdate = true
  }
}

export function wheel() {
  const group = new T.Group()
  const brass = new T.MeshStandardMaterial({
    color: 0xe6a45e,
    metalness: 0.27,
    roughness: 0.72,
    emissive: 0x120a06,
  })
  body(group, brass)
  const spin = mechanism(group, brass)
  const overlay = terrain(group),
    trimBoard = bezel(group)
  const draw = icons(group)
  const rings = bounds.map(([a, b], i) => {
    const rim = flat(group, a, b, 0, face(a, b, i))
    // Turned brass sidewalls close the gaps as the plates separate.
    // Hide them once seated to avoid any extra draw calls at rest.
    const profile = [
      [b - 0.016, 0],
      [b, -0.035],
      [b, -0.095],
      [b - 0.041, -0.145],
      [b - 0.041, -0.88],
      [a + 0.041, -0.88],
      [a + 0.041, -0.145],
      [a, -0.095],
      [a, -0.035],
      [a + 0.016, 0],
    ]
    const edge = new T.Mesh(
      new T.LatheGeometry(
        profile.reverse().map(([r, y]) => new T.Vector2(r, y)),
        96,
      ).rotateX(π / 2),
      brass,
    )
    rim.add(edge)
    edge.visible = false
    return { rim, edge, labels: [], delta: 0, offset: 0, start: null }
  })
  const rays = alignment()
  const lines = [4, 7, 1].map((slot) => {
    const sectorGeometry = new T.RingGeometry(
      0.85,
      4.65,
      24,
      1,
      1.5 * π - step / 2,
      step,
    )
    const obj = mesh(
      group,
      sectorGeometry,
      new T.MeshBasicMaterial({
        map: rays,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
      0.016,
    )
    obj.rotation.x = -π / 2
    obj.rotation.z = (4 - slot) * step
    obj.renderOrder = 1
    return obj
  })
  const cursor = bounds.map(([, b]) =>
    flat(group, b - 0.069, b - 0.008, 0.014, null, {
      transparent: true,
      color: 0xffdd87,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  // A hollow compass rose highlights a possible reaction, following the
  // sector while the crown is in motion and leaving the glyph uncovered.
  const sight = flat(
    group,
    0,
    0.8,
    0.064,
    paint(128, 0.8, (c) => {
      c.shadowBlur = 6
      c.shadowColor = '#36eccb'
      for (let i = 0; i < 4; i++) {
        line(c, 0.51, 0.055, '#b3fff6', 0.21, π / 2 - 0.21)
        c.fillStyle = '#ffe796'
        c.beginPath()
        c.moveTo(0.49, 0)
        c.lineTo(0.69, 0.09)
        c.lineTo(0.63, 0)
        c.lineTo(0.69, -0.09)
        c.fill()
        c.rotate(π / 2)
      }
    }),
    { transparent: true, depthWrite: false },
  )
  sight.renderOrder = 4
  sight.visible = false
  let opportunity = -1,
    position = 0
  function hint(ring, slot = 0) {
    opportunity =
      Number.isInteger(slot) && slot >= 0 && slot < 8 && rings[ring] ? ring : -1
    position = slot
  }
  const wave = flat(
    group,
    0.01,
    1,
    0.08,
    paint(256, 1, (c) => {
      line(c, 0.912, 0.012, '#ffecb3')
      line(c, 0.878, 0.026, '#ffbd624a')
      for (let i = 0; i < 32; i++) {
        line(c, 0.947, 0.016, '#fecd90', 0, 0.106)
        c.rotate(τ / 32)
      }
    }),
    { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
  )
  wave.visible = false
  // Veils also dim the shared glyph atlas and terrain accents.
  const veils = bounds.map(([a, b]) => {
    const v = flat(group, a, b, 0.073, null, {
      transparent: true,
      depthWrite: false,
      color: 0x070817,
      opacity: 0.59,
    })
    v.renderOrder = 5
    v.visible = false
    return v
  })
  let focused = -1,
    forecast,
    selection = -1
  function focus(index) {
    focused = Number.isInteger(index) && bounds[index] ? index : -1
    cursor.forEach(
      (v, i) => (v.visible = i === (focused === -1 ? selection : focused)),
    )
    veils.forEach((v, i) => (v.visible = focused !== -1 && focused !== i))
  }
  function settle() {
    assembling = null
    waveAt = lockedAt = -1
    rings.forEach((r) => {
      r.edge.visible = false
      r.delta = r.offset = r.rim.rotation.z = r.rim.position.y = 0
    })
    dirty = true
  }
  function preview(now, next) {
    settle()
    focus(-1)
    hint(-1)
    forecast ??= projection(group)
    // Keep engravings visible, but do not draw the following tide or
    // normal manual linkage on top of the movement just previewed.
    if (
      next.board === 2 ||
      (next.board === 5 &&
        next.lastEvent?.turn === now.turn &&
        next.lastEvent.kind === 'fracture')
    )
      overlay.show(next, selection, true)
    forecast.render(now, next)
  }
  let waveAt = -1,
    waveDuration = 0.55
  let last = 0,
    motion = 0,
    dirty = true,
    lockedAt = -1
  let assembling = null
  function assemble(fast) {
    waveAt = -1
    assembling = { speed: fast ? 2 : 1, begin: null }
    rings.forEach((r, i) => {
      r.offset = r.delta = [-3, 4, -5][i] * step
      r.start = null
    })
    dirty = true
  }
  function update(labels, selected, alive = [true, true, true], state) {
    selection = selected
    const leaving = forecast?.layer.visible
    if (leaving) forecast.layer.visible = false
    if (assembling || leaving) settle()
    const board = state?.board || 0
    trimBoard(board)
    overlay.show(state, [0, 1, 2].includes(selected) ? selected : 0)
    brass.color.setHex(
      [0xe6a45e, 0xff7243, 0x6bc9ad, 0xb7cde6, 0xbc8cf5, 0xffc05f][board],
    )
    labels.forEach((row, i) => {
      const r = rings[i]
      r.rim.material.color.setHex(
        [0xffffff, 0xffb299, 0x8cfff1, 0xc0dcff, 0xdac2ff, 0xffdb9f][board],
      )
      r.rim.material.color.multiplyScalar(0.84)
      const shift = [0, 1, -1, 2, -2, 3, -3, 4].find((n) =>
        row.every((v, k) => v === r.labels[(k - n + 8) % 8]),
      )
      if (shift !== 0) {
        r.offset = r.delta - (shift ?? 0) * step
        r.duration =
          state?.lastEvent?.kind === 'fracture' &&
          state.lastEvent.turn === state.turn - 1 &&
          state.lastEvent !== r.lastEvent
            ? 0.235
            : 0.315
        r.lastEvent = state?.lastEvent
        if (r.labels.length) lockedAt = last + r.duration * 0.7
        r.delta = r.offset
        r.start = null
        r.labels = [...row]
        dirty = true
      }
      cursor[i].visible = i === (focused === -1 ? selected : focused)
    })
    if (leaving) settle()
    lines.forEach((l, i) => (l.visible = alive[i]))
  }
  function tick(t, reduced = false) {
    if (assembling && assembling.begin === null) {
      assembling.begin = t
      lockedAt = t + 1.04 / assembling.speed
      waveAt = t + 0.74 / assembling.speed
      waveDuration = 0.62 / assembling.speed
    }
    let energy = 0
    rings.forEach((r, i) => {
      if (r.delta !== 0) {
        if (r.start === null) r.start = t
        const f = reduced
          ? 1
          : assembling
            ? Math.min(
                1,
                Math.max(
                  0,
                  ((t - assembling.begin) * assembling.speed - i * 0.18) / 0.78,
                ),
              )
            : Math.min(1, Math.max(0, (t - r.start) / (r.duration || 0.315)))
        // Each separate brass plate descends onto its bearing, rebounds once,
        // then locks. Keep the labels at the same elevation as their plate.
        r.rim.position.y = assembling
          ? (0.68 + i * 0.22) * (1 - f) ** 2 +
            0.08 * Math.sin(π * Math.max(0, (f - 0.72) / 0.28))
          : 0
        r.edge.visible = r.rim.position.y > 0.002
        const delta =
          r.offset * (1 - f) ** 2 * (1 - (assembling ? 1.47 : 2) * f)
        motion += (delta - r.delta) * [1, -0.75, 0.58][i]
        r.delta = delta
        r.rim.rotation.z = -delta
        energy = Math.max(energy, Math.min(1, Math.abs(delta) * 2))
        dirty = true
      }
    })
    if (assembling && rings.every((r) => !r.delta)) assembling = null
    if (dirty) draw(rings)
    dirty = false
    const waveAge = (t - waveAt) / waveDuration
    wave.visible = !reduced && waveAt >= 0 && waveAge > 0 && waveAge < 1
    if (wave.visible) {
      wave.scale.setScalar(0.68 + 4.4 * (1 - (1 - waveAge) ** 2))
      wave.material.opacity = 0.86 * Math.sin(π * Math.sqrt(waveAge))
    }
    sight.visible =
      opportunity !== -1 &&
      !assembling &&
      !forecast?.layer.visible &&
      (focused === -1 || focused === opportunity)
    if (sight.visible) {
      const [a, b] = bounds[opportunity]
      const angle = step * position + rings[opportunity].delta
      const beat = reduced ? 0.7 : 0.5 + 0.5 * Math.cos(t * 5)
      sight.position.x = (a + b) * 0.5 * Math.sin(angle)
      sight.position.z = -(a + b) * 0.5 * Math.cos(angle)
      sight.rotation.z = reduced ? 0 : t * 0.42
      sight.material.opacity = 0.58 + 0.42 * beat
      sight.scale.setScalar((opportunity === 2 ? 0.86 : 0.95) + 0.11 * beat)
    }
    spin(reduced ? 0 : t, motion)
    overlay.tick(reduced ? 0 : t, energy)
    const release = t - lockedAt
    if (release >= 0 && release <= 0.46 && !reduced) {
      const f = release / 0.46
      lines.forEach((l) =>
        l.material.color.setRGB(
          1 + 0.56 * Math.sin(π * f),
          1 + 0.56 * Math.sin(π * f),
          1 + 0.5 * Math.sin(π * f),
        ),
      )
    } else {
      lines.forEach((l) => l.material.color.setRGB(1, 1, 1))
    }
    lines.forEach(
      (l) =>
        (l.material.opacity =
          (1 - 0.84 * energy) *
          (reduced ? 0.56 : 0.56 + 0.076 * Math.sin(2 * t))),
    )
    cursor.forEach((l, i) => {
      if (forecast?.layer.visible) l.material.opacity = 0
      else if (focused !== -1) l.material.opacity = focused === i ? 0.91 : 0
      else l.material.opacity = reduced ? 0.54 : 0.54 + 0.11 * Math.sin(3 * t)
    })
    last = t
  }
  return { group, update, tick, assemble, hint, focus, preview }
}

// Painted in world space so terrain stays still while the sectors travel.
function terrain(group) {
  const map = paint(768, 4.68, () => {})
  const c = map.image.getContext('2d')
  const obj = flat(group, 0.96, 4.68, 0.024, map, {
    transparent: true,
    depthWrite: false,
  })
  obj.renderOrder = 2
  let previous
  function mark(ring, dir, color) {
    const [a, b] = bounds[ring]
    const m = (a + b) / 2
    line(c, b - 0.09, 0.052, color)
    line(c, a + 0.09, 0.052, color)
    c.save()
    c.rotate(step / 2)
    c.scale(dir, 1)
    for (let j = 0; j < 8; j++) {
      c.fillStyle = color
      c.strokeStyle = '#090b18'
      c.lineWidth = 0.043
      c.beginPath()
      c.moveTo(0.22, -m)
      c.lineTo(-0.18, -m + 0.24)
      c.lineTo(-0.09, -m)
      c.lineTo(-0.18, -m - 0.24)
      c.closePath()
      c.stroke()
      c.fill()
      c.rotate(step)
    }
    c.restore()
  }
  return {
    show(s, selected, omitMovement = false) {
      obj.visible = !!(s?.board || s?.marks || s?.active)
      if (!obj.visible) return
      const key = [
        omitMovement,
        s.board,
        s.turn,
        s.phase,
        s.marks?.join(),
        s.active?.kind,
        s.active?.ring,
        s.board === 5 ? selected : '',
        s.board === 4 ? s.rings.slice(1).join() : '',
      ].join(':')
      if (previous === key) return
      previous = key
      c.clearRect(-5, -5, 10, 10)
      c.save()
      if (s.board === 1) {
        for (const j of hotSlots(s)) {
          c.save()
          c.rotate(j * step)
          sector(c, 1.01, 4.63, step / 2 - 0.015)
          c.shadowColor = '#ff4900'
          c.shadowBlur = 18
          c.fillStyle = '#f63d0059'
          c.fill()
          c.strokeStyle = '#ff9a38'
          c.lineWidth = 0.073
          c.stroke()
          c.strokeStyle = '#fff6a4'
          c.lineWidth = 0.025
          c.stroke()
          c.restore()
        }
      } else if (s.board === 2 && !omitMovement) {
        const { ring, dir } = tide(s)
        c.shadowColor = '#00e3ff'
        c.shadowBlur = 8
        mark(ring, dir, '#5effed')
      } else if (frozen(s) >= 0) {
        const [a, b] = bounds[frozen(s)]
        line(c, (a + b) / 2, b - a, '#66cfff66')
        line(c, a + 0.06, 0.066, '#ddfcff')
        line(c, b - 0.06, 0.066, '#ddfcff')
        c.rotate(step / 2)
        for (let j = 0; j < 8; j++) {
          c.save()
          c.translate(0, -(a + b) / 2)
          c.rotate(-step * (j + 0.5))
          c.fillStyle = '#09284b'
          c.beginPath()
          c.arc(0, -0.055, 0.131, π, τ)
          c.strokeStyle = '#a6faff'
          c.lineWidth = 0.072
          c.stroke()
          c.fillRect(-0.2, -0.07, 0.4, 0.305)
          c.strokeRect(-0.2, -0.07, 0.4, 0.305)
          disc(c, 0, 0.07, 0.055, '#cefaff')
          c.restore()
          c.rotate(step)
        }
      } else if (s.board === 4) {
        stars(s).forEach((name, i) => {
          const [a, b] = bounds[i + 1]
          s.rings[i + 1].forEach((symbol, j) => {
            if (symbol !== name) return
            c.save()
            c.rotate(step * j)
            sector(c, a + 0.05, b - 0.05, step / 2 - 0.03)
            c.fillStyle = '#da7cff70'
            c.strokeStyle = '#ecb5ff'
            c.shadowColor = '#e43cff'
            c.shadowBlur = 13
            c.lineWidth = 0.055
            c.stroke()
            c.fill()
            c.translate(0, -b + 0.06)
            c.fillStyle = '#fffbc1'
            c.beginPath()
            for (let k = 0; k < 8; k++) {
              c.lineTo(0, k % 2 ? 0.074 : 0.24)
              c.rotate(step)
            }
            c.closePath()
            c.fill()
            c.restore()
          })
        })
      } else if (s.board === 5 && !omitMovement) {
        mark(selected, 1, '#ffe597')
        mark((selected + (s.phase === 2 ? 2 : 1)) % 3, -1, '#ff8749')
      }
      c.restore()
      if (s.marks)
        s.marks.forEach((row, i) =>
          row.forEach((n, j) => {
            if (!n) return
            c.save()
            c.rotate(step * j + 0.24)
            disc(c, 0, -bounds[i][1] + 0.17, 0.125, '#613813')
            disc(c, 0, -bounds[i][1] + 0.17, 0.086, '#fff291')
            c.restore()
          }),
        )
      map.needsUpdate = true
    },
    tick(t, energy) {
      obj.material.opacity =
        (0.8 + 0.08 * Math.sin(3 * t)) * (1 - 0.67 * energy)
    },
  }
}

// Annotations live on a separate transparent plane. They describe the
// transition that produced the supplied state, never recompute that state.
function projection(group) {
  const size = 6.4
  const map = paint(1024, size, () => {})
  const c = map.image.getContext('2d')
  const layer = flat(group, 0, size, 0.107, map, {
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  layer.visible = false
  layer.renderOrder = 7
  const aqua = '#78f4e3',
    gold = '#ffe594',
    violet = '#edc7ff',
    ink = '#0b1021'
  function badge(x, z, str, color, r = 0.316) {
    c.save()
    c.translate(x, z)
    c.scale(1, 1.18)
    disc(c, 0, 0, r, ink)
    line(c, r, 0.047, color)
    c.fillStyle = color
    c.font = 'bold ' + r * (str.length > 2 ? 0.88 : 1.15) + 'px sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(str, 0, 0.022)
    c.restore()
  }
  function pointer(x, z, angle, color) {
    c.save()
    c.translate(x, z)
    c.rotate(angle)
    c.scale(1.38, 1.38)
    c.beginPath()
    c.moveTo(0.23, 0)
    c.lineTo(-0.17, 0.18)
    c.lineTo(-0.09, 0)
    c.lineTo(-0.17, -0.18)
    c.closePath()
    c.lineWidth = 0.085
    c.strokeStyle = ink
    c.stroke()
    c.fillStyle = color
    c.fill()
    c.restore()
  }
  function motion(ring, steps, color) {
    // One notch per tooth, anchored at the hero's seat. Keep the path on
    // the outer lip so it never masks the arriving glyphs.
    const r = bounds[ring][1] - 0.042
    c.save()
    c.rotate(π)
    c.scale(Math.sign(steps), 1)
    const end = Math.abs(steps) * step
    line(c, r, 0.255, ink, -π / 2, -π / 2 + end)
    line(c, r, 0.109, color, -π / 2, -π / 2 + end)
    disc(c, 0, -r, 0.19, ink)
    disc(c, 0, -r, 0.123, color)
    for (let i = 0; i < Math.abs(steps); i++) {
      c.rotate(step)
      pointer(0, -r, 0, color)
    }
    c.restore()
  }
  function highlight(i, slot, color) {
    const [a, b] = bounds[i]
    c.save()
    c.rotate(slot * step)
    sector(c, a + 0.065, b - 0.065, step / 2 - 0.022)
    c.fillStyle = color + '2b'
    c.fill()
    c.lineWidth = 0.163
    c.strokeStyle = ink
    c.stroke()
    c.lineWidth = 0.098
    c.strokeStyle = color
    c.stroke()
    c.restore()
  }
  function band(i, color, str) {
    const [a, b] = bounds[i]
    line(c, b - 0.055, 0.09, color)
    line(c, a + 0.055, 0.044, color)
    if (str) {
      const offset = (a + b) * 0.5
      badge(
        offset * Math.sin(step * 1.5),
        -offset * Math.cos(step * 1.5),
        str,
        color,
      )
    }
  }
  function render(now, next) {
    c.save()
    c.clearRect(-size, -size, 2 * size, 2 * size)
    c.lineJoin = 'round'
    line(c, 4.68, 0.055, aqua)
    const e = next.lastEvent?.turn === now.turn ? next.lastEvent : null
    if (!next.result) {
      // A tide and a linked fracture use the phase at resolution, before
      // any boss phase transition. The displayed board already uses next.
      if (now.effects?.rewind) {
        motion(now.cardTarget, -1, violet)
        if (now.board === 5)
          motion((now.cardTarget + (now.phase === 2 ? 2 : 1)) % 3, 1, violet)
      }
      if (now.board === 2) {
        const { ring, dir } = tide(now)
        motion(ring, dir, aqua)
      }
      if (e && !(e.kind === 'invert' && e.ring === frozen(now))) {
        switch (e.kind) {
          case 'fracture':
            motion(e.ring, e.steps, gold)
            if (now.board === 5)
              motion((e.ring + (now.phase === 2 ? 2 : 1)) % 3, -e.steps, aqua)
            break
          case 'invert':
            highlight(e.ring, e.slot, gold)
            highlight(e.ring, e.slot + 4, gold)
            break
          case 'mutation':
            highlight(2, e.slot + 4, aqua)
            break
          case 'eclipse':
            next.rings[0].forEach((v, j) => {
              if (v === e.action) highlight(0, j, '#ff836d')
            })
            break
          case 'align':
            next.rings[1].forEach((v, j) => {
              if (v === e.element) highlight(1, j, aqua)
            })
            break
          case 'overload':
            band(e.ring, '#ff8b67', '2')
            band(e.free, aqua, '0')
            break
          case 'resonate':
            bounds.forEach(([, b]) => line(c, b - 0.045, 0.09, aqua))
            break
          // The terrain texture already stamps eight locks on the
          // resolved frozen crown, replacing the normal frost cycle.
          case 'lock':
            band(frozen(next), '#ccf6ff')
            break
        }
      }
      if (now.units[1].identity !== next.units[1].identity) {
        c.beginPath()
        c.moveTo(-2.87, -4.05)
        c.quadraticCurveTo(0, -6.8, 2.87, -4.05)
        c.lineWidth = 0.167
        c.strokeStyle = ink
        c.stroke()
        c.lineWidth = 0.075
        c.strokeStyle = aqua
        c.stroke()
        pointer(-2.87, -4.05, π * 0.75, aqua)
        pointer(2.87, -4.05, π * 0.25, aqua)
      }
      if (next.phase === 2 && next.units[1].hp)
        badge(-3.1, -4.48, 'II', gold, 0.31)
    }
    badge(0, 0.076, 'T' + next.turn, aqua, 0.631)
    c.restore()
    map.needsUpdate = true
    layer.visible = true
  }
  return { render, layer }
}

// Shared mechanical workbench for the experimental one-ring board.
export { body, mechanism, paint, flat, line, trim, disc, sector, gradient, glyphs }
