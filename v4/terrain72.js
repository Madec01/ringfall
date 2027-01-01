import * as T from 'three'
const { cos, sin, PI } = Math,
  tau = PI * 2
export const xy72 = ({ q, r }) => [Math.sqrt(3) * (q + r * 0.5), 1.5 * r]
export const height72 = (c) =>
  c.terrain === 'water'
    ? -0.18
    : c.terrain === 'bridge'
      ? 0.135
      : c.terrain === 'forest'
        ? 0.09
        : 0.04
const stone = 0xceb185,
  edge = 0x776451,
  soot = 0x342939,
  gold = 0xf5bd59,
  ember = 0xffdb77
// One coloured, non-indexed mesh per tile. Lighting is baked in world coordinates.
const cache = new Map()
function rgb(c) {
  if (!cache.has(c)) cache.set(c, new T.Color(c).toArray())
  return cache.get(c)
}
export function terrain72(c, fog, cleared = false) {
  let seed = Math.imul(c.id + 71, 31847) >>> 0
  const rand = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    pick = (a) => a[Math.floor(rand() * a.length)]
  const props = []
  const pos = [],
    colors = [],
    movement = []
  let anim = 0
  const [cx, cz] = xy72(c)
  function tri(a, b, d, col, k = 1) {
    pos.push(...a, ...b, ...d)
    const [r, g, v] = rgb(col)
    for (let i = 0; i < 3; i++) {
      colors.push(k * r, k * g, k * v)
      movement.push(anim)
    }
  }
  function rim(x, y, z, r, n = 6, s = r, t = 0, jitter = 0) {
    return Array.from({ length: n }, (_, i) => {
      const a = t + (tau * i) / n,
        j = 1 + jitter * (rand() - 0.5)
      return [x + sin(a) * r * j, y, z + cos(a) * s * j]
    })
  }
  function wall(lo, hi, col, k = 1) {
    lo.forEach((v, i) => {
      const j = (i + 1) % lo.length,
        dx = lo[j][0] - v[0],
        dz = lo[j][2] - v[2]
      const l =
        k * (0.71 + (0.38 * (dz + 0.54 * dx)) / (Math.hypot(dx, dz) || 1))
      tri(v, lo[j], hi[j], col, l)
      if (hi[j] !== hi[i]) tri(v, hi[j], hi[i], col, l)
    })
  }
  function cap(v, col, k = 1) {
    for (let i = 2; i < v.length; i++) tri(v[0], v[i - 1], v[i], col, k)
  }
  function cyl(x, y, z, r, h, col, n = 8, u = r, t = 0) {
    const lo = rim(x, y, z, r, n, r, t),
      hi = u ? rim(x, y + h, z, u, n, u, t) : Array(n).fill([x, y + h, z])
    wall(lo, hi, col)
    if (u) cap(hi, col, 1.15)
  }
  function box(x, y, z, w, h, d, col, u = 1, v = 1, angle = 0) {
    const layer = (e, a, b) =>
      [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ].map(([i, j]) => [
        x + (i * w * a * cos(angle) - j * d * b * sin(angle)) * 0.5,
        e,
        z + (i * w * a * sin(angle) + j * d * b * cos(angle)) * 0.5,
      ])
    const hi = layer(y + h, u, v)
    wall(layer(y, 1, 1), hi, col)
    cap(hi, col, 1.1)
  }
  function rock(x, y, z, r, h, col) {
    const n = 6,
      lo = rim(x, y, z, r, n, r * 0.84, 0, 0.37),
      hi = rim(x - r * 0.1, y + h * 0.68, z, r * 0.72, n, r * 0.58, 0.07, 0.45)
    wall(lo, hi, col)
    const pt = [x + r * 0.23, y + h, z - r * 0.34]
    hi.forEach((v, i) => tri(v, hi[(i + 1) % n], pt, col, 0.86 + rand() * 0.45))
  }
  const y = fog ? -0.035 : height72(c)
  function shadow(x, z, r) {
    cap(
      rim(x + r * 0.26, y + 0.005, z - r * 0.22, r * 0.93, 12, r * 0.63),
      0x344c31,
      0.93,
    )
  }
  if (c.terrain === 'cryptFloor') {
    for (let i = -6; i <= 6; i++)
      for (let j = -9; j <= 9; j++) {
        const tone = pick([0x211c30, 0x272139, 0x221f34, 0x29233b])
        box(
          i + 0.5 * (j & 1),
          -1.26,
          j - 2,
          0.997,
          0.14,
          0.993,
          tone,
          0.98,
          0.98,
        )
      }
    const z0 = -2.2
    for (const rad of [3.36, 3.54, 4.14, 4.19, 5.3]) {
      const ring = rim(cx, -1.11, z0, rad, 96),
        inner = rim(cx, -1.11, z0, rad - 0.035, 96)
      wall(ring, inner, 0x966142)
    }
    for (let i = 0; i < 72; i++) {
      const a = (i * tau) / 72,
        x = 3.82 * cos(a),
        z = z0 + 3.82 * sin(a)
      box(
        x,
        -1.108,
        z,
        i % 3 ? 0.14 : 0.43,
        0.012,
        0.048,
        i % 3 ? 0x694234 : 0xe69651,
        1,
        1,
        a,
      )
      if (i % 3 === 0)
        box(x, -1.104, z, 0.17, 0.025, 0.17, 0xac783e, 1, 1, a + PI / 4)
    }
    for (let i = 0; i < 18; i++) {
      const a = (i * tau) / 18,
        x = 5.1 * cos(a),
        z = z0 + 5.1 * sin(a),
        h = 0.9 + rand() * 1.08
      for (let j = 0; j < 7; j++)
        cyl(
          x,
          -1.13 + j * 0.14 * h,
          z,
          j === 0 || j === 6 ? 0.47 : 0.36,
          0.135 * h,
          j === 5 ? 0x775039 : 0x39314a,
          8,
        )
      cyl(x, h - 1.14, z, 0.31, 0.16, 0x76432b, 10, 0.37)
      anim = 4
      for (let j = -1; j < 2; j++)
        cyl(
          x + 0.117 * j,
          h - 0.98,
          z,
          0.14,
          j ? 0.31 : 0.56,
          j ? 0xff6515 : 0xffcf57,
          6,
          0,
        )
      anim = 0
    }
    return build()
  }
  const river = ['water', 'bridge'].includes(c.terrain) && !fog
  const ground = river ? -0.18 : y
  const mount = c.terrain === 'mountain' && !c.land
  const forest = c.terrain === 'forest'
  const grass =
    c.land === 'pass'
      ? 0x9d9483
      : c.land === 'marsh'
        ? 0x3c7770
        : c.land === 'road'
          ? 0xb49261
          : forest
            ? pick([0x426746, 0x426243, 0x34593b])
            : pick([0x829c56, 0x78914a, 0x789c56, 0x8caa60])
  const earth =
    c.terrain === 'vault'
      ? 0x312542
      : fog
        ? 0x232138
        : river
          ? 0x157887
          : mount
            ? 0x65655a
            : grass
  if (!river || fog) {
    wall(rim(0, -0.66, 0, 0.997), rim(0, ground - 0.08, 0, 0.997), 0x4c3a3b)
    wall(
      rim(0, ground - 0.08, 0, 0.997),
      rim(0, ground - 0.036, 0, 0.993),
      fog ? 0x39314c : 0x9b7853,
    )
    wall(rim(0, ground - 0.036, 0, 0.993), rim(0, ground, 0, 0.981), earth)
  }
  if (fog) anim = 3
  else if (river) anim = 2
  else if (c.terrain !== 'vault') anim = 5
  const border = rim(
    0,
    ground,
    0,
    fog ? 1.013 : river ? 1.005 : c.terrain === 'vault' ? 0.981 : 0.999,
  )
  for (let i = 0; i < 6; i++) {
    const a = border[i],
      b = border[(i + 1) % 6]
    for (let j = 0; j < 5; j++) {
      const p = (n) => [
        a[0] + ((b[0] - a[0]) * n) / 5,
        ground,
        a[2] + ((b[2] - a[2]) * n) / 5,
      ]
      const v = p(j),
        w = p(j + 1),
        mid = [v[0] * 0.63, ground, v[2] * 0.63],
        next = [w[0] * 0.63, ground, w[2] * 0.63]
      tri(v, w, mid, earth, 0.77 + rand() * 0.19)
      tri(mid, w, next, earth, 0.86 + rand() * 0.2)
      tri(mid, next, [0, ground, 0], earth, 0.91 + rand() * 0.15)
    }
  }
  anim = 0
  function build() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geo.setAttribute('motion', new T.Float32BufferAttribute(movement, 1))
    geo.userData.props = props
    geo.translate(cx, 0, cz)
    return geo
  }
  if (c.terrain === 'vault') {
    const k = c.site.kind,
      base = 0x29233b,
      stone = 0x726583,
      brass = 0xb17b42,
      light = cleared ? 0x655973 : 0x5efae0
    function fire(x, z, h) {
      cyl(x, y, z, 0.095, h, base, 6, 0.067)
      cyl(x, y + h, z, 0.072, 0.088, brass, 8, 0.13)
      anim = 4
      cyl(x, y + h + 0.088, z, 0.09, 0.24, 0xff7a26, 6, 0)
      cyl(x, y + h + 0.088, z, 0.095, 0.134, 0xffeb78, 5, 0)
      anim = 0
    }
    cyl(0, y, 0, 0.931, 0.022, 0x966437, 6)
    cyl(0, y + 0.022, 0, 0.896, 0.017, base, 6)
    for (let i = 0; i < 6; i++) {
      const a = (PI * i) / 3
      for (let j = 0; j < 4; j++) {
        const x = 0.66 * cos(a) - 0.17 * (j - 1.5) * sin(a),
          z = 0.66 * sin(a) + 0.17 * (j - 1.5) * cos(a)
        box(
          x,
          y + 0.04,
          z,
          0.246,
          0.04,
          0.162,
          pick([0x433951, 0x534760, 0x685673]),
          0.96,
          0.97,
          a,
        )
      }
    }
    cyl(0, y + 0.04, 0, 0.55, 0.014, brass, 24)
    cyl(0, y + 0.054, 0, 0.52, 0.014, 0x413752, 24)
    if (k === 'stairs') {
      for (let i = 0; i < 5; i++)
        box(0, y, -0.46 + i * 0.17, 0.77, 0.1 + (4 - i) * 0.084, 0.18, stone)
      for (const s of [-1, 1]) box(s * 0.46, y, -0.48, 0.18, 1, 0.26, stone)
      box(0, y + 0.92, -0.48, 1.18, 0.2, 0.3, brass)
      box(0, y + 0.16, -0.5, 0.75, 0.76, 0.1, 0x140e20)
      fire(-0.59, 0, 0.34)
      fire(0.59, 0, 0.34)
    } else if (k === 'cage') {
      for (const h of [0.075, 0.92]) cyl(0, y + h, -0.15, 0.42, 0.09, brass, 10)
      for (let i = 0; i < 10; i++) {
        if (cleared && i < 3) continue
        cyl(
          0.37 * sin((i * tau) / 10),
          y + 0.12,
          -0.15 + 0.37 * cos((i * tau) / 10),
          0.032,
          0.81,
          stone,
          6,
        )
      }
      if (!cleared) {
        cyl(0, y + 0.16, -0.15, 0.24, 0.46, 0x38c69e, 6, 0.07)
        cyl(0, y + 0.62, -0.15, 0.11, 0.21, light, 6, 0)
      }
      fire(-0.61, 0.14, 0.21)
    } else if (k === 'forge') {
      for (let i = 0; i < 4; i++)
        box(0, y + i * 0.17, -0.28, 0.87 - i * 0.09, 0.18, 0.5, stone)
      box(0, y + 0.15, 0, 0.5, 0.36, 0.15, cleared ? base : 0xff6a21)
      box(0, y + 0.15, 0.32, 0.54, 0.15, 0.25, brass)
      if (!cleared) {
        fire(0.48, 0.04, 0.26)
        fire(-0.48, 0.04, 0.26)
      }
    } else if (k === 'well') {
      cyl(0, y, 0, 0.46, 0.38, stone, 12, 0.54)
      cyl(0, y + 0.38, 0, 0.45, 0.04, light, 16)
      if (!cleared) {
        anim = 4
        cyl(0, y + 0.5, 0, 0.008, 0.28, 0x508de5, 5, 0.18)
        cyl(0, y + 0.78, 0, 0.18, 0.4, light, 5, 0)
        anim = 0
      }
    } else if (k === 'bell') {
      for (const s of [-1, 1]) box(s * 0.45, y, -0.15, 0.12, 1.03, 0.22, brass)
      box(0, y + 0.95, -0.15, 1.2, 0.15, 0.22, brass)
      cyl(0, y + 0.33, -0.15, 0.38, 0.14, gold, 16, 0.29)
      cyl(0, y + 0.47, -0.15, 0.29, 0.45, cleared ? base : brass, 16, 0.14)
      cyl(0, y + 0.21, -0.15, 0.085, 0.17, light)
    } else {
      for (let i = 0; i < 3; i++)
        box(
          0,
          y + i * 0.13,
          -0.25,
          1.14 - i * 0.17,
          0.14,
          0.82 - i * 0.14,
          stone,
        )
      box(0, y + 0.39, -0.44, 0.68, k === 'throne' ? 1.04 : 0.56, 0.21, base)
      for (const s of [-1, 1]) {
        box(
          0.35 * s,
          y + 0.39,
          -0.46,
          0.094,
          k === 'throne' ? 1.19 : 0.64,
          0.2,
          brass,
        )
        fire(0.58 * s, 0.19, 0.56)
      }
      cyl(0, y + 0.4, -0.17, 0.23, 0.17, brass)
      cyl(0, y + 0.57, -0.17, 0.146, 0.35, cleared ? base : 0xff494a, 6, 0)
    }
    return build()
  }
  if (fog) return build()
  function prop(name, x, z, size, angle, tint = 0xffffff, detail = false) {
    props.push({
      name,
      x: cx + x,
      z: cz + z,
      y: y - 0.012,
      size,
      angle,
      tint,
      detail,
    })
  }
  if (river) {
    if (c.terrain === 'water') {
      if (c.id % 4 === 0 || c.id % 4 === 1) {
        prop('Canard', -0.17, 0.04, 0.122, 0, 0xffffff, true)
        if (c.id % 2) prop('Canard', 0.14, 0.29, 0.076, 0, 0xffffff, true)
      }
      if (c.banks?.length) {
        const a = c.banks[c.id % c.banks.length]
        prop('Massette37', 0.64 * cos(a), 0.64 * sin(a), 1.48, a)
        if (c.id % 3 !== 0) {
          const theta = a + (c.id % 2 ? 0.72 : -0.65)
          prop(
            'Nenuphar37',
            0.49 * cos(theta),
            0.49 * sin(theta),
            1.22 + 0.16 * (c.id % 4),
            a,
            0xffffff,
            true,
          )
          props.at(-1).y = ground + 0.014
        }
      }
    }
    // Foam and reeds along the landward edges, never across a water seam.
    for (const angle of c.banks || []) {
      const dx = cos(angle),
        dz = sin(angle)
      for (let j = -5; j <= 5; j++) {
        const t = j * 0.081,
          r = 0.827 - rand() * 0.047
        const x = r * dx - t * dz,
          z = r * dz + t * dx
        anim = 2
        box(
          x - dx * 0.09,
          ground + 0.006,
          z - dz * 0.09,
          0.032,
          0.004,
          0.094,
          0x79c6be,
          1,
          1,
          angle,
        )
        anim = 0
        rock(
          x,
          ground - 0.025,
          z,
          0.085 + rand() * 0.102,
          0.13 + rand() * 0.097,
          pick([0x817568, 0x514f48, 0x917d65]),
        )
        if (rand() < 0.4) {
          anim = 1
          for (let k = 0; k < 4; k++)
            cyl(
              x + 0.04 * cos(k * 2),
              ground + 0.074,
              z + 0.04 * sin(k * 2),
              0.013,
              0.16 + rand() * 0.18,
              0x89a549,
              4,
              0,
            )
          anim = 0
        }
      }
    }
    anim = 2
    for (let n = 0; n < 16; n++) {
      const a = tau * rand(),
        r = rand() * 0.84
      box(
        sin(a) * r,
        ground + 0.007,
        cos(a) * r,
        0.014,
        0.003,
        0.055 + rand() * 0.18,
        pick([0x60b1bb, 0x379da2, 0x1c8b9b]),
      )
    }
    anim = 0
    if (c.terrain === 'bridge') {
      for (let j = -6; j <= 6; j++)
        box(
          j * 0.146,
          y - 0.072 - 0.002 * j * j,
          0,
          0.136,
          0.072,
          0.77,
          pick([0xb87743, 0xc1894f, 0x976440]),
        )
      for (let j of [-1, 1]) {
        box(0, y + 0.144, j * 0.391, 1.84, 0.053, 0.065, 0x77472d)
        for (let k = -2; k <= 2; k++) {
          box(0.436 * k, ground, j * 0.39, 0.105, 0.555, 0.102, 0x80472a)
          box(0.436 * k, y + 0.23, j * 0.39, 0.116, 0.044, 0.116, gold)
        }
      }
    }
    return build()
  }
  if (mount) {
    function crag(x, z, h, r) {
      const shape = Array.from(
        { length: 16 },
        (_, i) => 0.85 + 0.22 * rand() + 0.14 * sin(i * 2.7),
      )
      let lower = rim(x, y, z, r, 16)
      for (let j = 1; j <= 7; j++) {
        const f = j / 7
        const upper = rim(
          x + f * 0.08,
          y + h * f,
          z - f * 0.09,
          r * (1 - f * 0.94),
          16,
        )
        upper.forEach((v, i) => {
          const k = shape[i] * (0.84 + rand() * 0.32)
          v[0] = x + f * 0.08 + (v[0] - x - f * 0.08) * k
          v[2] = z - f * 0.09 + (v[2] - z + f * 0.09) * k
          v[1] += h * (0.15 * sin(3.21 * i) + rand() * 0.12) * (1 - 0.89 * f)
        })
        for (let i = 0; i < 16; i++) {
          const n = (i + 1) % 16,
            shade = 0.81 + 0.32 * cos((i * PI) / 8 + 1.1) + 0.14 * rand()
          const snow = h > 1 && j > 4.5 + sin(i * 3.6)
          const tone = snow
            ? pick([0xd1dde5, 0xfdf6dc, 0xc0cddb])
            : pick([0x706a65, 0x726760, 0x827971, 0x91857c])
          tri(lower[i], upper[i], lower[n], tone, shade)
          tri(upper[i], upper[n], lower[n], tone, shade * 1.17)
        }
        lower = upper
      }
      cap(lower, h > 1 ? 0xfffaeb : 0x9d9794)
    }
    crag(-0.25, -0.21, 1.04 + rand() * 0.6, 0.585)
    crag(0.32, 0.08, 0.75 + rand() * 0.61, 0.5)
    crag(-0.24, 0.39, 0.39 + rand() * 0.27, 0.42)
  }
  const kind = c.site?.kind
  for (let i = 0; i < 20; i++) {
    const a = rand() * tau,
      r = 0.22 + 0.59 * Math.sqrt(rand()),
      x = r * sin(a),
      z = r * cos(a)
    if (i < 5)
      rock(
        x,
        y,
        z,
        0.027 + 0.052 * rand(),
        0.036 + rand() * 0.045,
        pick([0x76765b, 0x666548, 0xb7af81]),
      )
    else if (!mount) {
      const col = pick([0x8db348, 0xaec453, 0x5d8325, 0xf1df9d])
      for (let q = 0; q < 3; q++)
        tri(
          [x + q * 0.015, y, z],
          [x + 0.026 + q * 0.015, y, z],
          [x + (q - 1) * 0.056, y + 0.036 + rand() * 0.09, z],
          col,
        )
    }
  }
  const density = forest ? 11 : mount ? 3 : kind ? 2 : rand() < 0.48 ? 2 : 0
  if (!mount) {
    for (let i = 0; i < 5; i++) {
      const a = rand() * tau,
        r = 0.44 + rand() * 0.32
      prop(
        i === 0 && forest ? 'Champignon' : 'Fougere',
        cos(a) * r,
        sin(a) * r,
        0.56 + rand() * 0.69,
        a,
        0xffffff,
        true,
      )
    }
    for (let i = 0; i < 3; i++) {
      const x = rand() * 1.14 - 0.57,
        z = rand() * 1.1 - 0.55
      const shade = pick([0xffdb72, 0xfffcdb, 0xd4c0ff])
      for (let j = 0; j < 4; j++)
        cyl(
          x + 0.085 * sin(j * 2.4),
          y + 0.052,
          z + 0.085 * cos(j * 2.4),
          0.022,
          0.028,
          shade,
          4,
          0.034,
        )
    }
  }
  for (let i = 0; i < density; i++) {
    const a =
      PI + (i - density * 0.5 + 0.5) * (kind ? 0.82 : 0.61) + rand() * 0.21
    const r = 0.62 + 0.13 * rand(),
      h = forest ? 0.68 + rand() * 0.62 : 0.35 + rand() * 0.32
    const x = sin(a) * r,
      z = cos(a) * r
    const name = mount
      ? 'Meleze'
      : kind
        ? pick(['Cypres', 'Prunier'])
        : pick(['Erable', 'Hetre', 'Meleze', 'Meleze', 'PinMaritime', 'Hetre'])
    const scale = h * (name === 'Meleze' ? 1.04 : 1.28)
    shadow(x, z, scale * 0.32)
    prop(
      'Bois35' + name,
      x,
      z,
      scale,
      rand() * tau,
      name === 'Erable' ? 0xffad5b : name === 'Meleze' ? 0x68b4b7 : 0xffffff,
      i === 2 || i === 4,
    )
  }
  // A second, stable distribution leaves the original terrain seed intact.
  if (!kind && !mount) {
    const variant = c.id % 5
    if (forest) {
      prop(
        c.id % 2 ? 'Tronc35' : 'Souche35',
        0.37,
        0.37,
        1.05,
        -0.4,
        0xffffff,
        true,
      )
      prop('Bruyere35', -0.31, 0.42, 1.6, 0.6, 0xffffff, true)
    } else if (c.land === 'marsh') {
      prop('Massette37', 0.45, -0.22, 1.65, 0)
      prop('Massette37', -0.38, 0.34, 1.24, 0.52, 0xffffff, true)
    } else {
      const theta = c.id * 2.39996,
        tint = [0xfffbea, 0xffcb21, 0xff5265, 0xa690ff, 0x689bff][variant]
      prop(
        'Bouquet0',
        0.57 * cos(theta),
        0.57 * sin(theta),
        1.5,
        theta,
        tint,
        true,
      )
      prop(
        'Bouquet0',
        0.69 * cos(theta + 0.29),
        0.69 * sin(theta + 0.29),
        1.05,
        0.8,
        tint,
        true,
      )
      if (!c.land && c.id % 7 !== 0 && variant === 0) {
        prop('Mouton', -0.47, -0.15, 0.137, 2.4)
        prop('Mouton', 0.41, 0.35, 0.11, -1.7, 0xffffff, true)
        prop('Mouton', 0.56, -0.1, 0.089, 0.42, 0xffffff, true)
      } else if (!c.land && variant === 1 && c.id % 3 === 0) {
        prop('Ruche37', 0.5, -0.06, 1.25, -0.6)
        prop('Bouquet0', 0.46, 0.25, 1.6, 0.3, 0xffcb21, true)
      }
    }
  }
  if (!kind) return build()
  const roof = pick([0x99392a, 0x29667d, 0x963029])
  function flag(x, z, h, col) {
    cyl(x, h, z, 0.012, 0.39, edge, 5)
    anim = 1
    tri(
      [x, h + 0.39, z],
      [x, h + 0.23, z],
      [x + 0.28, h + 0.24, z + 0.02],
      col,
      1.35,
    )
    anim = 0
    gem(x, h + 0.4, z, 0.03, gold)
  }
  function gem(x, v, z, r, col) {
    cyl(x, v - r, z, r, r, col, 5, r * 0.95)
    cyl(x, v, z, r, r, col, 5, 0)
  }
  function glow(x, v, z, w = 0.055, h = 0.088) {
    box(x, v, z, w + 0.023, h + 0.024, 0.022, soot)
    box(x, v + 0.011, z + 0.013, w, h, 0.014, ember)
  }
  function tower(x, z, r, h, cap = true) {
    shadow(x, z, r * 1.35)
    cyl(x, y, z, r * 1.25, h * 0.25, edge, 8, r)
    cyl(x, y + h * 0.24, z, r, h * 0.76, stone)
    cyl(x, y + h, z, r * 1.23, 0.068, edge)
    cyl(x, y + h + 0.064, z, r * 1.15, 0.048, stone)
    for (let i = 0; i < 5; i++) {
      const a = (tau * i) / 5
      box(
        x + sin(a) * r,
        y + h + 0.11,
        z + cos(a) * r,
        0.078,
        0.093,
        0.078,
        stone,
      )
    }
    glow(x, y + h * 0.61, z + r * 0.975, 0.042, h * 0.19)
    if (cap) {
      cyl(x, y + h + 0.11, z, r * 1.43, r * 2.7, roof, 8, 0.014)
      gem(x, y + h + 0.12 + r * 2.7, z, 0.033, gold)
    }
  }
  const z = -0.21
  if (kind === 'village' || kind === 'mill') {
    const hamlet = kind === 'village'
    shadow(-0.31, -0.18, 0.49)
    shadow(0.28, -0.12, 0.43)
    prop(
      hamlet ? 'Colombages' : 'Pecheur',
      -0.39,
      -0.27,
      hamlet ? 2.16 : 1.5,
      0.32,
    )
    prop(
      hamlet ? 'Auberge' : 'Chalet-03',
      0.34,
      -0.22,
      hamlet ? 1.94 : 1.42,
      -0.31,
    )
    prop('Haie', -0.55, 0.29, 0.88, 0.25)
    for (let j = 0; j < 5; j++)
      box(
        0.045 * sin(j),
        y + 0.003,
        0.2 + 0.118 * j,
        0.22,
        0.022,
        0.105,
        0xc0ad81,
      )

    if (kind === 'mill') {
      prop('Moulin', 0, -0.39, 1.81, 0)
      prop('Ailes', 0, -0.021, 1.53, 0)
      props.at(-1).y = y + 0.92
    } else {
      prop(
        c.site.key === 'home' ? 'Puits' : 'Fontaine',
        0.337,
        0.335,
        1.17,
        -0.37,
      )
      prop('Jardin', -0.307, 0.29, 1.15, 0.4, 0xffffff, true)
      tower(-0.04, -0.49, 0.203, 0.93)
      box(-0.43, y + 0.53, -0.32, 0.104, 0.43, 0.105, 0x775345)
      box(-0.43, y + 0.96, -0.32, 0.135, 0.042, 0.132, 0x553b32)
      for (const side of [-1, 1]) {
        for (let j = 0; j < 6; j++) {
          box(
            side * 0.723,
            y,
            0.075 + 0.087 * j,
            0.043,
            0.15 + 0.04 * (j % 2),
            0.06,
            0x956744,
          )
        }
        box(0.72 * side, y + 0.086, 0.31, 0.05, 0.043, 0.54, 0x6d4932)
        box(0.592 * side, y, 0.39, 0.2, 0.17, 0.22, 0x77412c)
        for (let j = 0; j < 5; j++)
          box(
            0.592 * side + (j - 2) * 0.05,
            y + 0.32,
            0.39,
            0.05,
            0.031,
            0.29,
            j % 2 ? 0xf9dfaa : 0x9d2622,
          )
        for (const a of [-1, 1])
          cyl(0.592 * side + 0.09 * a, y, 0.48, 0.012, 0.33, 0x60432d, 5)
      }
      flag(0.39, -0.08, y + 0.64, 0xfb7029)
    }
  } else if (kind === 'fort' || kind === 'tower') {
    if (kind === 'fort') {
      box(0, y, z, 0.97, 0.56, 0.52, stone)
      box(0, y, z + 0.28, 0.23, 0.369, 0.09, soot)
      box(0, y + 0.524, z, 0.95, 0.056, 0.54, edge)
      tower(-0.433, 0.035, 0.15, 0.602)
      tower(0.433, 0.035, 0.15, 0.602)
      tower(-0.29, -0.478, 0.144, 0.92)
      tower(0.29, -0.478, 0.144, 0.92)
    }
    if (kind === 'fort') tower(0, z, 0.23, 1.05, true)
    else {
      prop('Tour', 0, z, 1.78, 0)
      prop('Ruines', 0.37, 0.22, 0.85, -0.46)
      box(0, y, 0.131, 0.15, 0.289, 0.052, soot)
      box(0, y + 0.26, 0.156, 0.185, 0.05, 0.083, gold)
      shadow(0, z, 0.43)
    }
    flag(
      0,
      z,
      y + (kind === 'fort' ? 1.8 : 1.13),
      cleared ? 0x44fff8 : 0xff352e,
    )
  } else if (kind === 'chest') {
    shadow(0, z, 0.43)
    box(0, y, z, 0.615, 0.277, 0.386, 0x522334)
    for (let j of [-1, 1]) box(j * 0.23, y, z, 0.068, 0.296, 0.414, gold)
    for (let k of [0, 0.24]) box(0, y + k, z, 0.638, 0.035, 0.418, gold)
    if (!cleared) {
      box(0, y + 0.28, z, 0.658, 0.165, 0.421, 0xb05024, 0.91, 0.7)
      for (let j of [-1, 1])
        box(j * 0.23, y + 0.28, z, 0.072, 0.178, 0.43, gold, 1, 0.71)
      gem(0, y + 0.264, z + 0.21, 0.082, ember)
    } else box(0, y + 0.27, z - 0.183, 0.625, 0.36, 0.065, edge)
  } else if (kind === 'shrine') {
    shadow(0, z, 0.55)
    for (let i = 0; i < 3; i++)
      cyl(
        0,
        y + i * 0.088,
        z,
        0.451 - i * 0.082,
        0.089,
        i === 1 ? gold : stone,
        8,
      )
    const m = cleared ? 0x3e6476 : 0x5dfff8
    cyl(0, y + 0.34, z, 0.025, 0.27, m, 6, 0.193)
    cyl(0, y + 0.61, z, 0.193, 0.31, m, 6, 0.014)
  } else if (kind === 'camp') {
    prop('Charrette36', 0.35, 0.4, 1.26, -0.1)
    prop('Botte36', -0.38, 0.37, 1.25, 0.4, 0xffffff, true)
    for (let j of [-1, 1])
      box(j * 0.31, y, -0.24, 0.42, 0.49, 0.59, 0xa54a28, 0.01, 1)
    for (let j = 0; j < 7; j++)
      rock(0.169 * cos(j), y, 0.149 * sin(j), 0.073, 0.089, edge)
    for (let j = 0; j < 4; j++)
      cyl(
        0.054 * sin(j * 3),
        y,
        0.05 * cos(j),
        0.088,
        0.21 + rand() * 0.16,
        j % 2 ? ember : 0xff5418,
        5,
        0,
      )
  } else if (kind === 'ruin') {
    prop('Menhir37', -0.59, -0.14, 0.85, 0.3)
    prop('Ruines', 0.29, 0.17, 0.98, -0.31)
    for (let i of [-1, 1]) {
      cyl(0.265 * i, y, z, 0.139, 0.733, stone, 7, 0.099)
      cyl(0.265 * i, y + 0.713, z, 0.157, 0.075, edge, 6)
    }
    box(0, y + 0.786, z, 0.838, 0.16, 0.31, stone)
    gem(0, y + 0.866, z + 0.172, 0.069, cleared ? edge : gold)
    rock(-0.38, y, 0.15, 0.18, 0.247, edge)
  } else if (kind === 'cave') {
    prop('Grotte37', 0, -0.17, 1.1, 0)
    prop('Bruyere35', -0.53, 0.31, 1.34, 0.3)
    glow(0.22, y + 0.18, 0.16)
  } else {
    rock(0, y, -0.21, 0.704, 0.85, 0x65555d)
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4
      rock(
        0.46 * sin(a),
        y + 0.08 + rand() * 0.21,
        -0.21 + 0.28 * cos(a),
        0.11 + rand() * 0.15,
        0.22 + rand() * 0.35,
        pick([0x786961, 0x544e57, 0x635952]),
      )
    }
    for (const dir of [-1, 1])
      box(dir * 0.106, y, 0.51, 0.025, 0.042, 0.56, edge)
    for (let j = 0; j < 5; j++)
      box(0, y + 0.009, 0.3 + j * 0.102, 0.295, 0.026, 0.045, 0x966b4c)
    box(0, y, 0.225, 0.365, 0.41, 0.162, 0x261726)
    for (let j of [-1, 1]) {
      rock(j * 0.379, y, 0.137, 0.261, 0.58, 0x806959)
      box(j * 0.21, y, 0.311, 0.072, 0.452, 0.057, edge)
    }
    box(0, y + 0.42, 0.311, 0.613, 0.078, 0.08, kind === 'mine' ? gold : stone)
    glow(0.227, y + 0.29, 0.35)
  }
  return build()
}

export function paint72(time) {
  return new T.ShaderMaterial({
    uniforms: {
      clock: time,
      sun: { value: new T.Vector3(1, 1, 1) },
      mist: { value: 0 },
      planning: { value: 0 },
    },
    side: T.DoubleSide,
    vertexColors: true,
    vertexShader: `
  uniform float clock;
  attribute float motion;
  varying vec3 pigment;varying vec3 land;
  void main(){
   vec3 p=position;
   float t=clock;
   float ripple=sin(p.x*11.+p.z*6.+t*2.)*cos(p.z*17.+t*.73);
   pigment=color;land=vec3(p.xz,motion);
   if(motion>4.5){}else if(motion>3.5){p.y+=.038*sin(t*6.+p.x*24.);pigment*=1.24+.24*sin(t*7.+p.x*7.); }else if(motion>2.5){
    float cloud=sin(p.x*3.+t*.66)*cos(p.z*4.-t*.31);
    p.y+=cloud*.012;
    pigment+=vec3(.014,.013,.024)*cloud;
   }else if(motion>1.5){
    p.y+=ripple*.014;
    pigment+=vec3(.11,.29,.26)*pow(max(0.,ripple),6.);
   }else if(motion>.5){
    p.x+=.014*p.y*sin(3.*p.x+p.z+t*2.);
   }
   float shade=sin(p.x*.96+p.z*.718+t*.13)*sin(p.x*.53-p.z*1.36+t*.22);
   pigment*=vec3(1.,.992,1.)+shade*.125;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   float d=length(gl_Position.xy);
   pigment=mix(pigment,vec3(.017,.01,.036),smoothstep(.46,1.52,d)*.67);
   pigment*=vec3(1.,.992,.974)+vec3(.09,.07,.02)*sin(.7*p.z+.25*p.x+t*.14);
  }`,
    fragmentShader: `
  uniform float clock;
  uniform vec3 sun; uniform float mist;uniform float planning;
  float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float noise74(vec2 p){
   vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
  }
  varying vec3 pigment;varying vec3 land;
  void main(){
   vec2 uv=land.xy;
   vec3 col=pigment;
   if(land.z>4.5){
     float field=.55*noise74(uv*3.)+.31*noise74(uv*10.)+.14*noise74(uv*38.);
     col*=.40+field*.98;
     col+=vec3(.042,.073,.021)*noise74(uv*76.);
     col*=.91+.14*noise74(uv*12.+.27*vec2(clock,0.));
     col+=vec3(.082,.045,.009)*smoothstep(.48,.81,field);
   }else if(land.z>2.5&&land.z<3.5){
     vec2 q=uv*.86+vec2(clock*.042,clock*.015);
     float n=noise74(q)*.6+noise74(q*2.5)*.24+noise74(q*5.2)*.12+noise74(q*13.)*.04;
     col=mix(vec3(.006,.005,.021),vec3(.102,.103,.188),n*n);
     col+=vec3(.06,.046,.09)*smoothstep(.44,.9,n+noise74(uv*.38-clock*.012)*.26);
   }else if(land.z>1.5&&land.z<2.5){
     vec2 stream=vec2(uv.x-.43*uv.y,uv.y-clock*.36);
     float tide=noise74(stream*3.);
     float ripple=noise74(stream*vec2(15.,3.)+tide*3.);
     float glint=noise74(uv*vec2(6.,44.)+tide*4.+clock*.47);
     col=mix(vec3(.006,.078,.147),vec3(.03,.46,.43),.48*tide+.38*ripple);
     col+=vec3(.12,.27,.25)*smoothstep(.71,.95,ripple)+vec3(.64,.87,.94)*smoothstep(.78,.97,glint);
   }
   if(land.z<2.5||land.z>3.5){
     if(land.z>4.5&&planning>.5){
       vec2 size=vec2(1.7320508,3.);
       vec2 a=mod(uv+size*.5,size)-size*.5,b=mod(uv,size)-size*.5;
       vec2 v=abs(dot(a,a)<dot(b,b)?a:b);
       float edge=max(v.x,dot(v,vec2(.5,.8660254)));
       col+=vec3(.14,.115,.049)*smoothstep(.821,.85,edge);
     }
     col*=sun;
     if(mist>0.)col=mix(col,vec3(.62,.67,.76),mist*noise74(uv*.72+vec2(clock*.14,clock*.04)));
   }
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`,
  })
}
