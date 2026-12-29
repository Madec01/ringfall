import { familiar } from './familiars.js'
// Painted miniatures. The facing axis is +Z, the pivot is the underside of the coin.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const V = (p) => new T.Vector3(...p)
// Cloth (light and shade), soul, crest.
export const dyes = [
  [0x1b468b, 0x132858, 0x4cdfff, 0x6399ff],
  [0xba2439, 0x5c001e, 0xff9754, 0xff4b63],
  [0x008260, 0x064238, 0x9cffbb, 0x34d992],
  [0x8f48cd, 0x3b184e, 0xf998ff, 0xcf8cff],
  [0x282134, 0x160e24, 0xffeb94, 0x777083],
  [0xffedd1, 0x975945, 0xffcd72, 0xfffbeb],
]
export const faces = [
  0xf4c9a1, 0xb37753, 0x633932, 0xd8916a, 0xc39bb4, 0x6f98b6,
]
export const locks = [
  0x382433, 0xb04423, 0xf3b34c, 0xeeeeff, 0x1b1523, 0x3b788d,
]
// Each realm changes both the silhouettes and pigments of its inhabitants.
const realms = [
  [0xe9d2a4, 0x69763f, 0x93202e, 0xff5338, 0xa4eb42],
  [0xb34b2c, 0xc85b29, 0x4b242d, 0xffb42d, 0xffb42d],
  [0x8cc9af, 0x1c918a, 0x286784, 0x75ffe5, 0x75ffe5],
  [0x9cd3ff, 0x6491d5, 0x4b6cb9, 0xbbfaff, 0xbbfaff],
  [0xc0a4f9, 0x9062af, 0x9c43bc, 0xff9ffc, 0xff9ffc],
  [0xf5bd5e, 0xbe8644, 0x553633, 0xffda65, 0xffda65],
]
export function figure(i, look = {}, realm = 0, boss = false, role = '') {
  const calling = i ? 0 : look?.heroClass || 0
  const rogue = calling === 1,
    alchemist = calling === 2,
    engineer = calling === 3,
    cursed = calling === 4
  const necro = role === 'Nécromancien',
    colossus = role === 'Colosse',
    revenant = role === 'Squelette'
  const vesper = role.startsWith('Vesper'),
    bront = role.startsWith('Bront')
  const ghost = vesper || role === 'Spectre',
    construct = role === 'Automate' || role === 'Horloger',
    golem = bront || role === 'Golem' || colossus,
    vampire = role === 'Vampire',
    mage = role === 'Mage'
  const drowned = role.startsWith('Nérée'),
    winter = bront || role.startsWith('Ymir'),
    reaper = role.startsWith('Morne')
  const nox = role.startsWith('Nox'),
    forge = role.startsWith('Vulcain'),
    orion = role.startsWith('Orion'),
    janus = orion || role.startsWith('Janus')
  const archer = role === 'Archer',
    assassin = role === 'Assassin' || rogue,
    guard = role === 'Gardien'
  const second = role.endsWith('II')
  const knight = !i
  const mantle = nox || assassin || archer || mage || ghost || reaper || necro
  const furnace = forge || guard || construct || golem
  boss = !!boss && i === 1
  look = i ? {} : look || {}
  const dye = dyes[look.dye] || dyes[[0, 4, 2, 5, 3][calling]] || dyes[0]
  const world = realms[realm] || realms[0]
  const plate = [
    [0x8397b3, 0xb3cad7],
    [0x8e4b23, 0xe69951],
    [0x254150, 0x4c697d],
    [0xe7b444, 0xffdf88],
  ][look.armor] || [0x8397b3, 0xb3cad7]
  const signs = [dye[2], world[3], world[4]]
  if (calling) signs[0] = [0, 0x68ffcf, 0xabff43, 0xff8829, 0xec6fe6][calling]
  if (role === 'Horloger') signs[i] = 0xffc64b
  if (necro) signs[i] = 0x70ff88
  if (colossus) signs[i] = 0xff8c24
  if (archer) signs[i] = 0xcef775
  if (assassin) signs[i] = 0x44f7e9
  if (vampire) signs[i] = 0xff1543
  if (reaper) signs[i] = 0x72ffbc
  if (nox) signs[i] = second ? 0x9cebff : 0xf9a8ff
  if (orion) signs[i] = second ? 0x7feeff : 0xec8bff
  if (forge) signs[i] = second ? 0xff691c : 0xffd23c
  if (vesper) signs[i] = second ? 0xff94d3 : 0x9b85ff
  if (bront) signs[i] = second ? 0xa9d0ff : 0x90fff5
  const iron = 0x374458,
    steel = plate[0],
    silver = plate[1],
    ebony = 0x16121f,
    gold = 0xd3a359,
    brass = 0x996028,
    light = 0xffe399,
    blue = dye[0],
    navy = dye[1],
    red = archer
      ? 0x426541
      : necro
        ? 0x431869
        : nox
          ? 0x8838db
          : furnace
            ? 0xc42219
            : world[2],
    wine = archer
      ? 0x193827
      : necro
        ? 0x281638
        : nox
          ? 0x320a58
          : furnace
            ? 0x611115
            : realm && i
              ? world[2]
              : 0x4c1021,
    hide = 0x47291e,
    skin = archer ? 0x745943 : world[1],
    mint = realm && i ? world[1] : 0x919957,
    pine = 0x335025,
    bone = construct
      ? 0xad7852
      : golem
        ? 0x787585
        : vampire
          ? 0x9b869c
          : world[0],
    tooth = 0xfff4da,
    ivory = 0xc6a67d
  const pieces = new T.Group()
  const sides = [-1, 1]
  function node(parent, p, rot = [0, 0, 0]) {
    const n = new T.Group()
    n.position.set(...p)
    n.rotation.set(...rot)
    parent.add(n)
    return n
  }
  function put(n, g, p, c, rot = [0, 0, 0], material = 0) {
    const a = node(n, p, rot)
    a.geo = g
    a.paint = c
    a.layer = material
    return a
  }
  const ell = (n, c, p, x, y, z, rot, segs = 12, m = 0) =>
    put(
      n,
      new T.SphereGeometry(1, segs, Math.max(5, (segs * 0.65) | 0)).scale(
        x,
        y,
        z,
      ),
      p,
      c,
      rot,
      m,
    )
  const cyl = (n, c, p, r, t, h, s = 16, rot, m) =>
    put(n, new T.CylinderGeometry(t, r, h, s), p, c, rot, m)
  function bar(n, c, a, b, r, t = r, s = 8, m) {
    const dir = V(b).sub(V(a))
    const part = cyl(
      n,
      c,
      V(a).lerp(V(b), 0.5).toArray(),
      r,
      t,
      dir.length(),
      s,
      undefined,
      m,
    )
    part.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize())
    return part
  }
  function line(n, c, pts, r, m) {
    for (let k = 1; k < pts.length; k++)
      bar(n, c, pts[k - 1], pts[k], r, r, 6, m)
  }
  // Faceted metal, cloth and leather panels built around a raised point.
  function facet(n, c, pts, hub, m) {
    const xyz = []
    pts.forEach((v, j) => xyz.push(...v, ...pts[(j + 1) % pts.length], ...hub))
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.computeVertexNormals()
    put(n, g, [0, 0, 0], c, undefined, m)
  }
  function jewel(n, c, p, w, h, d, m) {
    put(n, new T.OctahedronGeometry(1).scale(w, h, d), p, c, undefined, m)
  }
  function arc(n, c, r, y, depth, start, end, z = 0, s = 16) {
    let a = []
    for (let j = 0; j <= s; j++) {
      const u = start + ((end - start) * j) / s
      a.push([Math.sin(u) * r, y, z + Math.cos(u) * r])
    }
    line(n, c, a, depth)
  }

  // Gilt coin and inlaid alignment marks
  const rim = node(pieces, [0, 0, 0])
  cyl(rim, ebony, [0, 0.06, 0], 0.83, 0.83, 0.12, 40)
  cyl(rim, brass, [0, 0.117, 0], 0.83, 0.78, 0.08, 40)
  cyl(rim, ebony, [0, 0.158, 0], 0.758, 0.744, 0.04, 40)
  cyl(rim, iron, [0, 0.18, 0], 0.691, 0.66, 0.025, 40)
  cyl(rim, ebony, [0, 0.2, 0], 0.655, 0.66, 0.02, 40)
  for (const [r, y, t, c, m] of [
    [0.806, 0.08, 0.012, gold, 0],
    [0.75, 0.163, 0.016, gold, 0],
    [0.698, 0.182, 0.014, signs[i], 1],
  ]) {
    put(
      rim,
      new T.TorusGeometry(r, t, 5, 40),
      [0, y, 0],
      c,
      [Math.PI / 2, 0, 0],
      m,
    )
  }
  for (let j = 0; j < 12; j++) {
    const u = (j * Math.PI) / 6
    jewel(
      rim,
      j % 3 ? brass : light,
      [Math.sin(u) * 0.72, 0.19, Math.cos(u) * 0.72],
      0.041,
      0.026,
      0.041,
    )
  }
  if (look.plinth === 1) {
    cyl(rim, steel, [0, 0.057, 0], 0.87, 0.87, 0.096, 8)
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4
      const n = node(
        rim,
        [0.778 * Math.sin(a), 0.145, 0.778 * Math.cos(a)],
        [0, a, 0],
      )
      jewel(n, signs[0], [0, 0.02, 0], 0.096, 0.063, 0.098, 1)
      for (const d of sides)
        jewel(n, gold, [d * 0.122, 0, 0], 0.047, 0.035, 0.045)
    }
  } else if (look.plinth === 2 || boss) {
    for (let k = 0; k < 18; k++) {
      const a = (k * Math.PI) / 9
      const n = node(
        rim,
        [0.824 * Math.sin(a), 0.098, 0.824 * Math.cos(a)],
        [0, a, 0],
      )
      cyl(n, gold, [0, 0, 0], 0.126, 0.126, 0.115, 5)
      cyl(n, brass, [0, 0.06, 0], 0.082, 0.079, 0.021, 5)
      cyl(n, signs[i], [0, 0.071, 0], 0.038, 0.038, 0.012, 6, undefined, 1)
    }
  }
  // Rings of elliptic profiles. Alter the leading seam to hammer a ridge into the metal.
  function loft(n, c, rows, count = 12, ridge = 0) {
    const xyz = []
    let last
    for (const [y, x, z, dz = 0, dx = 0] of rows) {
      const row = Array.from({ length: count }, (_, j) => {
        const a = (j * 2 * Math.PI) / count
        return [
          dx + Math.sin(a) * x,
          y,
          dz + Math.cos(a) * z + (!j ? ridge : 0),
        ]
      })
      if (last)
        for (let k = 0; k < count; k++) {
          const j = (k + 1) % count
          xyz.push(
            ...last[k],
            ...last[j],
            ...row[k],
            ...row[k],
            ...last[j],
            ...row[j],
          )
        }
      last = row
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.computeVertexNormals()
    return put(n, g, [0, 0, 0], c)
  }
  const shade = i === 1 ? 0x382630 : i === 2 ? 0x3e322e : 0x1d273b
  const patina =
    reaper || rogue
      ? 0x262537
      : cursed
        ? 0x4c365d
        : vesper
          ? 0x462e68
          : alchemist
            ? 0x316058
            : winter
              ? 0x4c8eb7
              : drowned
                ? 0x136b77
                : construct || engineer
                  ? 0xb06831
                  : golem
                    ? 0x62575f
                    : nox
                      ? 0x332454
                      : furnace
                        ? 0x4a3540
                        : janus
                          ? realm === 3
                            ? 0x628aba
                            : 0x936337
                          : i === 1
                            ? 0x81503c
                            : i === 2
                              ? 0x786054
                              : steel
  const edge = i === 1 ? 0xd19968 : i === 2 ? 0xb78b4b : silver
  // Narrow gilded hour marks and matte paving on the coin.
  for (let k = 0; k < 24; k++) {
    const a = (2 * Math.PI * k) / 24
    const n = node(
      rim,
      [Math.sin(a) * 0.654, 0.213, Math.cos(a) * 0.654],
      [0, a, 0],
    )
    jewel(
      n,
      k % 3 ? brass : light,
      [0, 0, 0],
      0.014,
      0.008,
      k % 3 ? 0.031 : 0.057,
    )
    if (k % 2 === 0)
      bar(n, shade, [-0.14, 0, -0.116], [0.14, 0.005, -0.103], 0.016, 0.009, 5)
  }
  const body = node(pieces, [0, 0.228, 0.31], [-0.48, 0, 0])
  if (i === 2) body.scale.set(1, archer ? 1 : 0.87, 1)
  if (furnace) body.scale.x = 1.09
  if (knight) body.scale.x = 1.06
  const chest = node(
    body,
    [0, 0, 0],
    [
      i === 2 ? 0.165 : 0.012,
      i === 1 ? 0.125 : -0.07,
      i === 1 ? 0.1 : i === 2 ? -0.08 : -0.02,
    ],
  )
  chest.joint = 1
  const head = node(
    chest,
    [0, 1.926, i === 2 ? 0.235 : 0.069],
    [-0.49, i === 1 ? -0.22 : 0.1, i === 1 ? -0.19 : 0.02],
  )
  head.scale.set(i === 2 ? 0.595 : 0.47, i === 2 ? 0.645 : 0.53, 0.52)
  if (golem || winter) body.scale.set(1.13, 0.96, 1.08)
  if (role === 'Mimique' || role === 'Parasite') {
    familiar({ role, chest, node, bar, line, ell, loft, facet, jewel })
    body.rotation.x = -0.36
    return bind()
  }
  if (rogue || vampire) body.rotation.z = 0.105
  if (archer) head.scale.multiplyScalar(0.715)
  else if (i === 1 || !i) head.scale.multiplyScalar(0.87)
  if (colossus) body.scale.set(1.19, 1.015, 1.15)
  if (assassin) body.rotation.z = -0.19
  if (necro) body.rotation.z = -0.049
  // Seven-head proportions for the human guard. Keep the heavy golem and
  // smaller goblin on the same seat footprint as the other miniatures.
  body.scale.y *= golem ? 1.05 : 1.115
  body.scale.x *= golem || guard ? 1 : assassin ? 0.84 : 0.91
  body.scale.z *= 0.94
  head.scale.multiplyScalar(i === 2 ? 0.76 : mantle ? 0.77 : 0.81)
  head.position.y -= mantle ? 0.03 : 0.042
  if (knight) {
    chest.rotation.y = [-0.16, 0.31, -0.23, 0.12, -0.12][calling]
    chest.rotation.x = [0.02, 0.22, -0.04, 0.085, 0.044][calling]
    head.rotation.y = -chest.rotation.y
    head.rotation.x -= chest.rotation.x * 0.52
    body.rotation.z = rogue ? -0.084 : cursed ? 0.047 : 0
  }
  head.joint = 2
  // Feet turned out with separate sabatons, ankle wraps, knee plates and cuisses.
  for (const s of sides) {
    const leg = node(
      body,
      [
        s * (assassin ? 0.354 : 0.266),
        0.014 - s * (i === 1 ? -0.046 : 0.051),
        s * (i === 1 ? -0.125 : 0.108) - 0.196,
      ],
      [-0.04, s * 0.25, s * 0.144],
    )
    const leather = i ? hide : iron
    // Keep soles flush with the coin even when the spine leans forward.
    const ankle = leg.localToWorld(V([0, 0.158, 0]))
    const foot = node(pieces, [ankle.x, 0.193, ankle.z], [0, s * 0.25, 0])
    foot.scale.setScalar(golem ? 1.12 : 0.91)
    ell(foot, ebony, [0, 0.004, 0.075], 0.196, 0.008, 0.265)
    loft(
      foot,
      shade,
      [
        [0, 0.163, 0.232, 0.085],
        [0.06, 0.163, 0.237, 0.085],
        [0.136, 0.129, 0.19, 0.04],
        [0.18, 0.098, 0.103],
      ],
      10,
    )
    for (let k = 0; k < 3; k++) {
      const boot = node(
        foot,
        [0, 0.074 + 0.031 * k, 0.25 - 0.091 * k],
        [-0.26, 0, 0],
      )
      ell(
        boot,
        i && !golem && !guard ? leather : patina,
        [0, 0, 0],
        0.133 + 0.01 * k,
        0.066,
        0.094,
      )
      bar(
        boot,
        i ? brass : edge,
        [-0.105, 0.046, 0.023],
        [0.105, 0.046, 0.023],
        0.01,
      )
    }
    loft(
      leg,
      i === 1 ? bone : leather,
      [
        [0.09, 0.086, 0.088],
        [0.27, 0.079, 0.086],
        [0.41, 0.107, 0.116, 0.054],
        [0.54, 0.101, 0.1, 0.132],
      ],
      10,
    )
    bar(
      leg,
      i === 1 ? ivory : hide,
      [0, 0.51, 0.132],
      [-s * 0.03, 0.97, 0],
      i === 1 ? 0.055 : 0.097,
      i === 1 ? 0.081 : 0.139,
    )
    if (i === 1) {
      ell(leg, bone, [0, 0.532, 0.132], 0.092, 0.078, 0.094)
      bar(
        leg,
        ivory,
        [0.062 * s, 0.196, 0.03],
        [0.083 * s, 0.5, 0.136],
        0.025,
        0.032,
      )
    }
    if (golem || guard || construct) {
      bar(leg, iron, [0, 0.453, 0.129], [-s * 0.03, 0.976, 0], 0.139, 0.164, 8)
      loft(
        leg,
        patina,
        [
          [0.085, 0.113, 0.132],
          [0.432, 0.157, 0.15, 0.067],
          [0.525, 0.116, 0.14, 0.088],
        ],
        9,
        0.029,
      )
      for (const k of [0.26, 0.36, 0.69, 0.79])
        cyl(leg, k > 0.6 ? patina : brass, [0, k, 0.086], 0.162, 0.17, 0.047, 9)
      jewel(leg, signs[i], [0, 0.526, 0.341], 0.063, 0.134, 0.046, 1)
    }
    if (i !== 1 || s === 1 || golem || guard || construct || boss) {
      loft(
        leg,
        patina,
        [
          [0.16, 0.104, 0.104],
          [0.33, 0.115, 0.118, 0.049],
          [0.439, 0.131, 0.13, 0.076],
        ],
        10,
        0.026,
      )
      for (const y of [0.22, 0.416])
        bar(
          leg,
          brass,
          [0, y, 0.27 * (y - 0.15)],
          [0, y + 0.035, 0.27 * (y - 0.15)],
          0.132,
          0.135,
          10,
        )
      jewel(leg, shade, [0, 0.539, 0.19], 0.155, 0.185, 0.126)
      jewel(leg, patina, [0, 0.55, 0.225], 0.137, 0.145, 0.116)
      line(
        leg,
        edge,
        [
          [-0.12, 0.576, 0.241],
          [0, 0.49, 0.331],
          [0.12, 0.576, 0.241],
        ],
        0.013,
      )
    }
  }
  // Split and folded textile with a scalloped, wind-swept hem.
  if ((i < 2 || archer) && look.cape !== 1) {
    const cloak = node(
      chest,
      [0, 1.59, -0.094],
      [0.06, 0, look.cape === 3 ? 0.28 : 0.06],
    )
    cloak.joint = 5
    const scale =
      nox || janus
        ? 1.68
        : knight && look.cape === 2
          ? 1.52
          : look.cape === 2
            ? 1.31
            : 1
    const point = (k, t) => {
      const torn = i || look.cape === 3
      return [
        k * (0.28 + 0.49 * t * scale) +
          t * t * (i ? -0.34 : rogue ? 0.55 : -0.28),
        -t *
          (1.565 -
            0.17 * k * k -
            (torn
              ? 0.16 * (Math.sin(k * 25) + 0.38 * Math.cos(k * 50))
              : 0.035 * Math.cos(k * 18))),
        -0.075 -
          0.37 * Math.sin(t * 2) +
          t * t * (0.16 * k * k - 0.23) +
          (0.038 + 0.084 * t) * Math.sin(17 * k + 0.4 * t),
      ]
    }
    for (let j = 0; j < 20; j++) {
      const k = j * 0.1 - 1
      for (let t = 0; t < 0.99; t += 0.25) {
        const a = point(k, t),
          b = point(k + 0.1, t),
          c = point(k + 0.1, t + 0.25),
          d = point(k, t + 0.25)
        facet(
          cloak,
          i ? (j % 4 === 0 ? red : wine) : j % 4 < 2 ? navy : blue,
          [a, b, c, d],
          point(k + 0.05, t + 0.125),
        )
        if (!i && (j === 0 || j === 19 || (look.cape === 2 && j % 5 === 0)))
          line(cloak, brass, j === 19 ? [b, c] : [a, d], 0.011)
        if (t === 0.75 && !i && look.cape !== 3)
          line(cloak, gold, [d, c], 0.013)
      }
    }
  }
  // The travelling suit carries real instruments on the buff leather belts.
  if (engineer || alchemist) {
    for (const d of sides) {
      const kit = node(chest, [0.25 * d, 1.42, -0.309], [0.12, 0, -0.284 * d])
      const r = engineer ? 0.129 : 0.087
      cyl(kit, engineer ? iron : 0x193b38, [0, 0.07, 0], r, r, 0.858, 10)
      for (const h of [-0.22, 0.12, 0.43])
        cyl(kit, brass, [0, h, 0], r + 0.013, r + 0.013, 0.058, 10)
      if (engineer) {
        cyl(kit, brass, [0, 0.51, 0], 0.116, 0.136, 0.057, 10)
        cyl(kit, ebony, [0, 0.54, 0], 0.076, 0.102, 0.01, 10)
        for (let l = 0; l < 3; l++)
          cyl(
            kit,
            gold,
            [0, 0.238 + 0.055 * l, 0],
            r + 0.011,
            r + 0.011,
            0.019,
            10,
          )
      } else {
        ell(kit, signs[i], [0, 0.487, 0], 0.085, 0.098, 0.085, undefined, 8, 1)
        cyl(kit, brass, [0, 0.567, 0], 0.054, 0.059, 0.051, 8)
      }
    }
  }
  if (knight || archer || necro || vampire || guard) {
    for (const d of sides) {
      // A folded long coat with contrasting lining and a narrow gilt border.
      const cloth = i ? wine : navy
      const l = [d * 0.151, 0.88, 0.191],
        r = [d * 0.31, 0.913, 0.012]
      const b = [d * (rogue ? 0.78 : 0.57), rogue ? 0.52 : 0.23, -0.296]
      const a = [d * 0.36, 0.29, 0.094]
      facet(chest, cloth, [l, r, b, a], [d * 0.41, 0.608, 0.169])
      facet(
        chest,
        i ? red : blue,
        [r, b, [d * 0.317, 0.32, -0.298]],
        [d * 0.488, 0.538, -0.144],
      )
      line(chest, brass, [l, a, b], 0.012)
    }
  }
  // Spine, pelvis, belt and layered, articulated tassets.
  if (i === 1) {
    bar(chest, ivory, [0, 0.85, 0], [0, 1.91, 0.039], 0.068)
    for (let k = 0; k < 6; k++) {
      const r = 0.231 + Math.sin(k * 0.5) * 0.069
      const ribs = []
      for (let j = -6; j <= 6; j++) {
        const a = j * 0.34
        ribs.push([
          Math.sin(a) * r,
          1.131 + 0.078 * k + 0.039 * Math.cos(a * 2),
          Math.cos(a) * r * 0.78,
        ])
      }
      line(chest, k === 0 ? ivory : bone, ribs, 0.025)
    }
    bar(chest, bone, [0, 1.27, 0.211], [0, 1.55, 0.222], 0.027, 0.073)
    bar(chest, ivory, [-0.35, 1.565, 0], [0.35, 1.565, 0], 0.071, 0.041)
  } else {
    loft(
      chest,
      i ? skin : shade,
      [
        [0.785, 0.274, 0.199],
        [1.11, 0.215, 0.176],
        [1.39, 0.328, 0.209],
        [1.53, 0.357, 0.236],
        [1.66, 0.102, 0.136],
        [1.91, 0.093, 0.132],
      ],
      12,
    )
  }
  loft(chest, i ? hide : navy, [
    [0.65, 0.366, 0.276],
    [0.805, 0.338, 0.246],
    [1.024, 0.23, 0.186],
  ])
  for (const s of sides) {
    for (let k = 0; k < 3; k++) {
      const tasset = node(
        chest,
        [s * (0.203 + 0.032 * k), 0.936 - k * 0.09, 0.158],
        [0.09, 0.57 * s, -0.21 * s],
      )
      const end = [0, -0.139, 0.048]
      facet(
        tasset,
        k === 1 ? shade : patina,
        [
          [-0.132, 0.055, 0],
          [0.131, 0.055, 0],
          [0.139, -0.086, 0],
          end,
          [-0.14, -0.086, 0],
        ],
        [0, -0.023, 0.095],
      )
      line(tasset, edge, [[-0.14, -0.086, 0], end, [0.139, -0.086, 0]], 0.01)
    }
    if (!i) {
      const q = node(
        chest,
        [0.064 * s, 1.01, 0.219],
        [0.079, 0.145 * s, -0.095 * s],
      )
      facet(
        q,
        blue,
        [
          [0, 0, 0],
          [s * 0.106, 0, 0],
          [s * 0.144, -0.499, 0.045],
          [0.017 * s, -0.672, 0.023],
          [-s * 0.026, -0.175, 0.016],
        ],
        [0.071 * s, -0.232, 0.119],
      )
      line(
        q,
        brass,
        [
          [s * 0.113, -0.41, 0.066],
          [0.027 * s, -0.574, 0.052],
          [-s * 0.006, -0.459, 0.034],
        ],
        0.011,
      )
    }
  }
  for (const [y, c, h, r] of [
    [0.93, brass, 0.028, 0.295],
    [0.985, hide, 0.095, 0.291],
    [1.044, brass, 0.019, 0.282],
  ])
    loft(chest, c, [
      [y - h / 2, r, r * 0.79],
      [y + h / 2, r, r * 0.79],
    ])
  jewel(chest, gold, [0, 0.98, 0.249], 0.097, 0.087, 0.033)
  jewel(chest, ebony, [0, 0.98, 0.27], 0.055, 0.052, 0.025)
  if (knight || boss || guard) {
    const chain = Array.from({ length: 11 }, (_, n) => [
      0.03 * n,
      1.012 - 0.123 * Math.sin(n * 0.307),
      0.283 - 0.009 * n,
    ])
    for (const [j, p] of chain.entries())
      put(
        chest,
        new T.TorusGeometry(0.026, 0.009, 4, 7),
        p,
        j % 2 ? gold : brass,
        [0, j % 2 ? 0.94 : 0, 0],
      )
    for (let n = 0; n < 3; n++) {
      const tool = node(
        chest,
        [-0.148 - n * 0.081, 0.958, 0.278 - n * 0.068],
        [0, -0.39, -0.19 * n],
      )
      if (alchemist) {
        cyl(tool, gold, [0, 0.012, 0], 0.041, 0.044, 0.039, 6)
        cyl(
          tool,
          [0xca4f18, 0x68b952, 0x418fa3][n],
          [0, -0.08, 0],
          0.046,
          0.046,
          0.143,
          7,
        )
        cyl(tool, hide, [0, -0.046, 0], 0.052, 0.052, 0.037, 7)
      } else {
        bar(tool, hide, [0, -0.104, 0], [0, 0.043, 0], 0.052)
        cyl(tool, gold, [0, -0.009, 0], 0.058, 0.058, 0.037, 7)
        if (rogue) jewel(tool, silver, [0, 0.095, 0], 0.051, 0.107, 0.026)
      }
    }
  }
  if (i !== 1) {
    for (let k = 0; k < 3; k++) {
      const y = 1.074 + 0.092 * k,
        r = 0.255 + 0.017 * k
      loft(
        chest,
        k === 1 ? shade : patina,
        [
          [y - 0.044, r, 0.195],
          [y + 0.044, r + 0.012, 0.208],
        ],
        12,
        0.023,
      )
      loft(
        chest,
        brass,
        [
          [y - 0.045, r + 0.009, 0.205],
          [y - 0.022, r + 0.009, 0.205],
        ],
        12,
        0.024,
      )
    }
    loft(
      chest,
      patina,
      [
        [1.237, 0.282, 0.187],
        [1.399, 0.366, 0.254],
        [1.562, 0.361, 0.226],
        [1.654, 0.146, 0.138],
      ],
      14,
      0.036,
    )
    for (const s of sides) {
      line(
        chest,
        edge,
        [
          [0, 1.23, 0.233],
          [s * 0.185, 1.382, 0.246],
          [s * 0.326, 1.53, 0.124],
        ],
        0.016,
      )
      for (let k = 0; k < 3; k++) {
        const a = [s * 0.047, 1.372 + k * 0.05, 0.302]
        bar(
          chest,
          k % 2 ? edge : gold,
          a,
          [s * (0.193 + 0.036 * k), 1.468 + 0.05 * k, 0.212],
          0.024,
          0.004,
        )
      }
    }
  }
  if (i) {
    const strap = [
      [-0.294, 1.022, 0.127],
      [-0.147, 1.184, 0.243],
      [0.056, 1.351, 0.295],
      [0.272, 1.608, 0.172],
    ]
    line(chest, hide, strap, 0.059)
    for (let j = 1; j < 3; j++)
      jewel(
        chest,
        brass,
        [strap[j][0], strap[j][1], strap[j][2] + 0.057],
        0.048,
        0.043,
        0.018,
      )
  }
  for (let k = 0; k < 3; k++)
    ell(
      chest,
      [blue, red, wine][i],
      [0, 1.58 + 0.048 * k, 0],
      0.329 - 0.047 * k,
      0.063,
      0.245 - 0.017 * k,
      [0.076, 0, 0.2 * (k - 1)],
    )
  jewel(chest, gold, [0, 1.506, 0.267], 0.079, 0.139, 0.04)
  jewel(chest, signs[i], [0, 1.508, 0.316], 0.038, 0.081, 0.017, 1)
  for (const s of sides) {
    const armed = s === (i === 1 ? 1 : -1)
    const arm = node(chest, [0, 0, 0])
    arm.joint = armed ? 3 : 4
    const hand = armed
      ? [s * 0.66, i === 2 ? 1.18 : 1.291, 0.508]
      : [s * 0.516, i === 1 ? 1.119 : 1.132, 0.473]
    if (armed && knight) {
      hand[1] += [-0.09, -0.21, 0.08, -0.14, 0.06][calling]
      hand[2] += rogue ? 0.17 : 0
    } else if (!armed && (alchemist || cursed)) {
      hand[1] += 0.265
      hand[0] += 0.128
    }
    const elbow = [s * 0.532, 1.124, 0.109]
    const top = [s * 0.351, 1.516, 0]
    bar(
      arm,
      [shade, bone, skin][i],
      top,
      elbow,
      i === 1 ? 0.049 : 0.117,
      i === 1 ? 0.038 : 0.098,
    )
    bar(
      arm,
      [iron, ivory, skin][i],
      elbow,
      hand,
      i === 1 ? 0.043 : 0.102,
      i === 1 ? 0.041 : 0.08,
    )
    if (i === 1) {
      bar(arm, bone, [elbow[0] - 0.063, elbow[1], elbow[2]], hand, 0.027, 0.022)
      ell(arm, ivory, elbow, 0.067, 0.067, 0.06)
    }
    if (i !== 1 || armed || boss || golem || construct) {
      const lerp = (t) => V(elbow).lerp(V(hand), t).toArray()
      bar(arm, patina, lerp(0.13), lerp(0.86), 0.128, 0.089, 9)
      for (let k = 0; k < 3; k++)
        bar(
          arm,
          k === 1 ? shade : brass,
          lerp(0.15 + k * 0.311),
          lerp(0.226 + k * 0.311),
          0.14 - 0.019 * k,
          0.133 - 0.019 * k,
          9,
        )
      const shoulder = node(arm, [s * 0.401, 1.539, 0], [0, 0, -s * 0.379])
      for (let k = 0; k < 3; k++) {
        const r = 0.209 - k * 0.016,
          y = -0.097 * k
        loft(
          shoulder,
          k === 1 ? shade : patina,
          [
            [y, r, r * 1.14],
            [y + 0.108, r * 0.79, r * 0.89],
            [y + 0.18, 0.042, 0.062],
            [y + 0.184, 0, 0],
          ],
          10,
        )
        loft(
          shoulder,
          k ? brass : gold,
          [
            [y, r + 0.006, r * 1.14 + 0.006],
            [y + 0.029, r + 0.006, r * 1.14 + 0.006],
          ],
          10,
        )
      }
      if (knight || boss || construct || golem)
        shoulder.scale.setScalar(
          furnace ? 1.36 : engineer ? 1.26 : rogue || alchemist ? 0.83 : 1.04,
        )
      if (engineer || cursed || vampire || archer || guard) {
        const badge = node(shoulder, [0, 0.041, 0.211], [-0.28, 0, 0])
        put(badge, new T.TorusGeometry(0.089, 0.017, 5, 12), [0, 0, 0], gold)
        jewel(badge, ebony, [0, 0, 0], 0.092, 0.103, 0.029)
        jewel(badge, signs[i], [0, 0, 0.033], 0.034, 0.063, 0.022, 1)
      }
      if (winter || golem) {
        for (let l = 0; l < 3; l++) {
          const spike = node(
            shoulder,
            [s * (l - 0.8) * 0.119, 0.12, 0],
            [0.1 * l, 0, s * (0.42 - l * 0.4)],
          )
          jewel(
            spike,
            winter ? 0x83dbff : 0x988590,
            [0, 0.15, 0],
            0.111,
            0.34 - l * 0.061,
            0.12,
          )
          jewel(spike, signs[i], [0, 0.145, 0.096], 0.026, 0.156, 0.016, 1)
        }
      }
      if ((knight && !calling) || janus) {
        // Three overlapping, folded vanes pinned to each pauldron.
        for (let j = 0; j < 3; j++) {
          const root = [s * 0.04, 0.09 - j * 0.077, 0.162],
            tip = [s * (0.3 + 0.059 * j), 0.49 - 0.118 * j, -0.063]
          facet(
            shoulder,
            j === 0 ? gold : j === 1 ? edge : patina,
            [
              root,
              tip,
              [tip[0] - 0.028 * s, tip[1] - 0.186, 0.068],
              [s * 0.134, -j * 0.061, 0.161],
            ],
            [s * (0.184 + 0.039 * j), 0.23 - j * 0.112, 0.186],
          )
          bar(shoulder, light, root, tip, 0.019, 0.002)
        }
        jewel(
          shoulder,
          signs[i],
          [s * 0.051, 0.063, 0.223],
          0.041,
          0.084,
          0.032,
          1,
        )
      }
      for (let k = -1; k <= 1; k++) {
        const p = [0.087 * k, 0.05, 0.22 - 0.023 * Math.abs(k)]
        jewel(shoulder, edge, p, 0.024, 0.024, 0.025)
        if (i || look.armor >= 2)
          bar(
            shoulder,
            i ? ivory : gold,
            [0.108 * k, 0.124, 0],
            [0.174 * k + s * 0.05, 0.251 + (k === s ? 0.106 : 0), -0.037],
            0.055,
            0,
          )
      }
    }
    ell(arm, i === 1 ? ivory : i ? skin : iron, hand, 0.105, 0.122, 0.11)
    if (s === (i === 1 ? 1 : -1)) {
      const handle = node(arm, hand, [
        i === 1 ? 0.17 : i === 2 ? -0.15 : 0.1,
        0.02,
        -s * (i === 1 ? 0.834 : i === 2 ? 0.699 : 0.579),
      ])
      if (knight) handle.rotation.z = [0.35, 1.58, 0.14, 0.58, 0.298][calling]
      if (knight) handle.rotation.x = [0.09, -0.38, 0.08, 0.23, 0.11][calling]
      if ((bront || vesper) && second) handle.rotation.z = -0.28
      const length = [1.39, 1.302, 1.06][i]
      const width = i === 1 ? 0.1 : knight ? 0.106 : 0.077
      bar(handle, hide, [0, -0.31, 0], [0, 0.25, 0], 0.059)
      jewel(handle, gold, [0, -0.303, 0], 0.099, 0.123, 0.099)
      for (let k = -1; k <= 1; k++)
        ell(
          handle,
          [steel, bone, mint][i],
          [0, k * 0.072, 0.095],
          0.091,
          0.032,
          0.042,
        )
      const weapon =
        alchemist || mage || ghost || (bront && second)
          ? 3
          : engineer || winter || golem || construct
            ? 1
            : drowned
              ? 2
              : look.weapon ||
                (i && realm === 1
                  ? 1
                  : i && realm === 2
                    ? 2
                    : i && realm === 4
                      ? 3
                      : 0)
      if (necro) {
        handle.rotation.z = -0.292
        bar(handle, ebony, [0, -1.03, 0], [0, 1.145, 0], 0.065)
        for (let l = 0; l < 5; l++)
          cyl(handle, brass, [0, l * 0.2 + 0.18, 0], 0.078, 0.078, 0.062)
        for (const d of sides) {
          const crook = [
            [0, 0.794, 0],
            [d * 0.3, 1.035, -0.028],
            [d * 0.357, 1.27, 0],
            [d * 0.318, 1.352, 0],
          ]
          line(handle, ivory, crook, 0.061)
          bar(handle, tooth, crook[3], [d * 0.194, 1.445, 0], 0.067, 0)
        }
        jewel(handle, signs[i], [0, 1.165, 0.03], 0.196, 0.274, 0.196, 1)
      } else if (reaper || cursed) {
        bar(handle, ebony, [0, -0.52, 0], [0, 1.03, 0], 0.057)
        for (let j = 0; j < 7; j++) {
          const at = (k, dr) => [
            0.31 - (0.99 + dr) * Math.sin(k * 0.237),
            -0.016 + (0.99 + dr) * Math.cos(k * 0.237),
            0,
          ]
          const narrow = (k) => 0.21 * (1 - k / 7)
          const a = at(j, narrow(j)),
            b = at(j + 1, narrow(j + 1))
          facet(
            handle,
            j % 2 ? edge : steel,
            [a, b, at(j + 1, 0), at(j, 0)],
            [...at(j + 0.5, 0.06).slice(0, 2), 0.063],
          )
          bar(handle, signs[i], at(j, 0), at(j + 1, 0), 0.025, 0.016, 6, 1)
        }
        jewel(handle, gold, [0, 1, 0.075], 0.148, 0.22, 0.076)
        jewel(handle, signs[i], [0, 1, 0.117], 0.072, 0.154, 0.069, 1)
      } else if (archer) {
        // The entire recurve and string are bound to the weapon hand.
        const bow = node(handle, [-0.16, 0.032, 0.052], [0.23, 0, -0.97])
        bow.scale.x = 1.25
        for (const d of sides) {
          const tip = [0.12, d * 0.952, 0.04]
          const limb = [
            [0, 0, 0],
            [-0.096, d * 0.24, 0],
            [-0.117, d * 0.45, 0.036],
            [0.16, d * 0.84, 0.03],
            tip,
          ]
          line(bow, brass, limb, 0.053)
          line(
            bow,
            light,
            limb.map(([x, y, z]) => [x - 0.032, y, z + 0.03]),
            0.016,
          )
          bar(bow, tooth, tip, [0.465, 0, 0.01], 0.016)
          jewel(
            bow,
            signs[i],
            [-0.116, d * 0.45, 0.084],
            0.058,
            0.136,
            0.027,
            1,
          )
        }
        bar(bow, hide, [0.49, 0, 0.06], [-0.591, 0, 0.06], 0.018)
        facet(
          bow,
          silver,
          [
            [-0.55, 0.074, 0.07],
            [-0.788, 0, 0.07],
            [-0.55, -0.074, 0.07],
          ],
          [-0.622, 0, 0.152],
        )
      } else if (assassin) {
        const edge = [
          [0, 0.18, 0],
          [-0.053, 0.476, 0],
          [0.27, 1.197, 0],
          [0.103, 0.502, 0],
        ]
        facet(handle, silver, edge, [0.02, 0.542, 0.119])
        line(handle, signs[i], edge.slice(0, 3), 0.023, 1)
        bar(handle, gold, [-0.162, 0.184, 0], [0.153, 0.184, 0], 0.042)
      } else if (weapon) {
        const h = i === 2 ? 0.786 : 0.975
        bar(handle, hide, [0, 0.16, 0], [0, h, 0], 0.061)
        for (let k = 0; k < 3; k++)
          cyl(handle, gold, [0, h - 0.305 + k * 0.11, 0], 0.079, 0.079, 0.046)
        if (weapon === 1) {
          const hammer = node(handle, [0, h, 0], [0, 0, Math.PI / 2])
          if (forge || colossus || bront) {
            hammer.scale.setScalar(1.34)
            for (const d of sides) {
              cyl(
                hammer,
                signs[i],
                [0, d * 0.17, 0],
                0.22,
                0.22,
                0.038,
                8,
                undefined,
                1,
              )
              jewel(hammer, iron, [d * 0.192, 0, 0], 0.165, 0.123, 0.119)
            }
          }
          cyl(hammer, steel, [0, 0, 0], 0.208, 0.208, 0.553, 8)
          for (const d of sides) {
            cyl(hammer, gold, [0, d * 0.246, 0], 0.233, 0.233, 0.052, 8)
            cyl(hammer, iron, [0, d * 0.298, 0], 0.193, 0.193, 0.074, 8)
            cyl(
              hammer,
              signs[i],
              [0, d * 0.336, 0],
              0.145,
              0.145,
              0.009,
              8,
              undefined,
              1,
            )
          }
          jewel(hammer, gold, [0, 0, 0.201], 0.177, 0.169, 0.043)
          jewel(hammer, signs[i], [0, 0, 0.242], 0.112, 0.104, 0.042, 1)
        } else if (weapon === 2) {
          for (let k = -1; k <= 1; k++) {
            const p = [k * 0.211, h + 0.112, 0]
            line(
              handle,
              gold,
              [[0, h - 0.12, 0], [k * 0.21, h - 0.041, 0], p],
              0.043,
            )
            jewel(handle, silver, p, 0.075, 0.207, 0.068)
            jewel(handle, signs[i], [p[0], p[1], 0.066], 0.029, 0.113, 0.021, 1)
          }
        } else {
          put(handle, new T.TorusGeometry(0.224, 0.045, 7, 20), [0, h, 0], gold)
          jewel(handle, signs[i], [0, h, 0], 0.125, 0.194, 0.098, 1)
          for (let k = 0; k < 8; k++)
            jewel(
              handle,
              light,
              [Math.cos(k * 0.785) * 0.243, h + Math.sin(k * 0.785) * 0.243, 0],
              0.047,
              0.069,
              0.045,
            )
        }
      } else {
        line(
          handle,
          gold,
          [
            [-0.273, 0.323, 0],
            [-0.202, 0.22, 0],
            [0, 0.254, 0],
            [0.202, 0.22, 0],
            [0.273, 0.323, 0],
          ],
          0.045,
        )
        const tip = [i === 1 ? 0.185 : 0, length, 0]
        const blade = [
          [0, 0.22, 0],
          [-width, 0.39, 0],
          [-width * 0.774, length - 0.31, 0],
          tip,
          ...(i === 1
            ? [
                [0.189, 0.973, 0],
                [0.093, 0.912, 0],
                [0.153, 0.897, 0],
                [0.119, 0.791, 0],
                [0.038, 0.763, 0],
                [0.123, 0.727, 0],
              ]
            : []),
          [width, i === 1 ? 0.691 : length - 0.3, 0],
          [width, 0.44, 0],
        ]
        facet(handle, i === 1 ? steel : silver, blade, [0, 0.46, 0.085])
        if (knight) {
          facet(
            handle,
            light,
            [tip, [width, 0.44, 0], [0, 0.46, 0.085]],
            [0.05, 0.86, 0.036],
          )
          line(
            handle,
            signs[i],
            [
              [0, 0.44, 0.097],
              [0, 1.234, 0.024],
            ],
            0.017,
            1,
          )
          for (const d of sides) {
            const tip = [d * 0.358, 0.514, 0]
            facet(
              handle,
              gold,
              [[d * 0.07, 0.236, 0.009], [d * 0.231, 0.227, -0.03], tip],
              [d * 0.178, 0.299, 0.061],
            )
            bar(handle, light, [d * 0.237, 0.221, 0.018], tip, 0.029, 0.001)
          }
        }
        line(handle, i === 1 ? gold : tooth, blade.slice(0, 4), 0.012)
        line(
          handle,
          [blue, wine, brass][i],
          [
            [0, 0.462, 0.093],
            [tip[0] * 0.78, length - 0.22, 0.026],
          ],
          0.01,
        )
        jewel(handle, gold, [0, 0.262, 0.074], 0.114, 0.136, 0.07)
        jewel(handle, signs[i], [0, 0.26, 0.139], 0.054, 0.085, 0.043, 1)
      }
    } else if (alchemist) {
      const flask = node(arm, hand, [-0.3, 0, -0.1])
      flask.scale.setScalar(0.8)
      for (const h of [-0.146, 0.034])
        cyl(flask, brass, [0, h, 0], 0.254, 0.252, 0.034, 14)
      for (let j = 0; j < 6; j++) {
        const rail = node(flask, [0, 0, 0], [0, (j * Math.PI) / 3, 0])
        line(
          rail,
          gold,
          [
            [0, 0.151, 0.127],
            [0, 0.039, 0.239],
            [0, -0.088, 0.273],
            [0, -0.236, 0.212],
            [0, -0.3, 0.087],
          ],
          0.016,
        )
      }
      ell(flask, 0x0b5b39, [0, -0.07, 0], 0.25, 0.25, 0.25)
      ell(
        flask,
        signs[0],
        [0, -0.11, 0.048],
        0.229,
        0.19,
        0.228,
        undefined,
        12,
        1,
      )
      cyl(flask, brass, [0, 0.143, 0], 0.126, 0.083, 0.194)
      cyl(flask, light, [0, 0.179, 0], 0.129, 0.129, 0.072)
      for (let j = 0; j < 4; j++)
        jewel(
          flask,
          signs[0],
          [0.04 * Math.sin(j), 0.25 + j * 0.135, 0.11],
          0.042,
          0.059,
          0.042,
          1,
        )
    } else if (engineer || construct) {
      const cog = node(arm, hand, [-0.64, 0, 0])
      put(cog, new T.TorusGeometry(0.36, 0.086, 6, 20), [0, 0, 0], brass)
      for (let j = 0; j < 12; j++) {
        const tooth = node(cog, [0, 0, 0], [0, 0, (j * Math.PI) / 6])
        put(tooth, new T.BoxGeometry(0.115, 0.157, 0.157), [0, 0.43, 0], gold)
        if (!(j % 2)) bar(tooth, iron, [0, 0.31, 0], [0, 0, 0.097], 0.057)
      }
      jewel(cog, signs[i], [0, 0, 0.117], 0.173, 0.187, 0.136, 1)
    } else if (!i && !rogue && !cursed && look.shield !== 1) {
      const shield = node(arm, [0.58, 1.148, 0.558], [-0.6, 0.182, -0.159])
      const kite = [
        [0, 0.54, 0],
        [-0.397, 0.38, 0],
        [-0.34, -0.14, 0],
        [0, -0.555, 0],
        [0.34, -0.14, 0],
        [0.397, 0.38, 0],
      ]
      if (look.shield === 2) {
        kite[1][0] = -0.5
        kite[5][0] = 0.5
        kite[0][1] = 0.661
        for (const side of sides)
          for (let k = 0; k < 3; k++)
            bar(
              shield,
              light,
              [0.32 * side, 0.285 - k * 0.115, 0],
              [side * (0.724 - k * 0.058), 0.598 - k * 0.156, -0.077],
              0.086,
              0.002,
            )
      }
      shield.scale.setScalar(0.902)
      facet(shield, navy, kite, [0, 0.062, 0.141])
      line(shield, gold, [...kite, kite[0]], 0.037)
      for (const q of kite)
        ell(shield, light, q, 0.044, 0.044, 0.044, undefined, 7)
      for (const s of sides) {
        line(
          shield,
          light,
          [
            [s * 0.314, 0.33, 0.041],
            [s * 0.28, -0.089, 0.049],
            [0, -0.416, 0.059],
          ],
          0.008,
        )
      }
      for (const d of sides) {
        for (let k = 0; k < 3; k++) {
          const a = [d * (0.285 - 0.059 * k), 0.294, 0.066 + 0.024 * k]
          bar(
            shield,
            k % 2 ? edge : brass,
            a,
            [d * (0.17 - 0.045 * k), 0.143, 0.106 + 0.011 * k],
            0.023,
            0.008,
            5,
          )
          jewel(
            shield,
            gold,
            [d * (0.291 - 0.015 * k), 0.038 - 0.067 * k, 0.08],
            0.018,
            0.021,
            0.017,
          )
        }
        line(
          shield,
          brass,
          [
            [d * 0.382, 0.343, 0.049],
            [0, 0.473, 0.04],
            [0, 0.34, 0.079],
          ],
          0.012,
        )
      }
      put(
        shield,
        new T.TorusGeometry(0.165, 0.013, 5, 20),
        [0, 0.09, 0.145],
        gold,
      )
      jewel(shield, light, [0, 0.026, 0.136], 0.091, 0.39, 0.058)
      jewel(shield, gold, [0, 0.093, 0.149], 0.274, 0.082, 0.043)
      jewel(shield, signs[i], [0, 0.09, 0.191], 0.064, 0.091, 0.032, 1)
    } else if (guard) {
      const wall = node(arm, [-0.577, 1.116, 0.597], [-0.49, -0.148, 0.15])
      const rim = [
        [-0.42, 0.51, 0],
        [0, 0.738, 0],
        [0.42, 0.51, 0],
        [0.377, -0.431, 0],
        [0, -0.797, 0],
        [-0.377, -0.431, 0],
      ]
      facet(wall, iron, rim, [0, 0, 0.167])
      line(wall, gold, [...rim, rim[0]], 0.045)
      for (const d of sides)
        for (let k = 0; k < 3; k++) {
          const a = [0, 0.18 - k * 0.184, 0.173],
            b = [d * 0.344, 0.38 - k * 0.161, 0.053]
          bar(wall, brass, a, b, 0.059, 0.015)
        }
      jewel(wall, light, [0, 0.02, 0.162], 0.103, 0.58, 0.066)
      jewel(wall, signs[i], [0, 0.045, 0.223], 0.057, 0.267, 0.036, 1)
    } else if (
      archer ||
      nox ||
      forge ||
      janus ||
      assassin ||
      cursed ||
      reaper ||
      ghost ||
      mage ||
      drowned ||
      winter
    ) {
      const charm = node(arm, hand, [-0.58, 0, 0.11])
      if (assassin) {
        charm.rotation.set(0.23, -0.16, -2.16)
        bar(charm, hide, [0, -0.116, 0], [0, 0.24, 0], 0.046)
        bar(charm, brass, [-0.159, 0.17, 0], [0.173, 0.17, 0], 0.032)
        const edge = [
          [0, 0.18, 0],
          [-0.082, 0.34, 0],
          [0.156, 0.986, 0],
          [0.061, 0.4, 0],
        ]
        facet(charm, silver, edge, [0, 0.42, 0.084])
        line(charm, signs[i], edge.slice(0, 3), 0.013, 1)
      } else if (archer) {
        bar(charm, hide, [0, -0.224, 0], [0, 0.482, 0], 0.031)
        jewel(charm, silver, [0, 0.57, 0], 0.084, 0.24, 0.051)
      } else {
        put(charm, new T.TorusGeometry(0.23, 0.04, 5, 16), [0, 0.175, 0], gold)
        jewel(charm, signs[i], [0, 0.17, 0.04], 0.119, 0.174, 0.123, 1)
      }
    } else if (i === 2 || !i) {
      const shield = node(arm, [0.613, 1.147, 0.604], [-0.635, 0.234, -0.175])
      shield.scale.setScalar(i === 2 ? 1.09 : 0.94)
      for (let j = 0; j < 12; j++) {
        const a = (j * Math.PI) / 6
        const n = node(
          shield,
          [Math.sin(a) * 0.501, Math.cos(a) * 0.501, 0.037],
          [0, 0, -a],
        )
        cyl(n, j % 2 ? brass : iron, [0, 0.05, 0], 0.066, 0.062, 0.105, 6)
        jewel(n, edge, [0, 0.064, 0.066], 0.025, 0.035, 0.02)
      }
      for (const [c, r, z] of [
        [iron, 0.529, 0.063],
        [brass, 0.506, 0.075],
        [hide, 0.45, 0.098],
        [iron, 0.221, 0.133],
        [gold, 0.159, 0.173],
      ]) {
        bar(shield, c, [0, 0, 0], [0, 0, z], r, r, 18)
      }
      for (let k = 0; k < 12; k++)
        ell(
          shield,
          light,
          [
            Math.sin((k * Math.PI) / 6) * 0.469,
            Math.cos((k * Math.PI) / 6) * 0.469,
            0.079,
          ],
          0.032,
          0.032,
          0.024,
          undefined,
          6,
        )
      for (let k = -2; k <= 2; k++) {
        const d = Math.sqrt(0.2 - (k * 0.167) ** 2)
        bar(shield, ebony, [k * 0.167, d, 0.102], [k * 0.167, -d, 0.102], 0.012)
      }
      put(
        shield,
        new T.TorusGeometry(0.228, 0.029, 5, 18),
        [0, 0, 0.151],
        brass,
      )
      for (let j = 0; j < 12; j++) {
        const a = (j * Math.PI) / 6
        const n = node(
          shield,
          [Math.sin(a) * 0.248, Math.cos(a) * 0.248, 0.144],
          [0, 0, -a],
        )
        cyl(n, brass, [0, 0.016, 0], 0.059, 0.043, 0.097, 6)
        jewel(n, light, [0, 0.029, 0.045], 0.021, 0.029, 0.012)
        if (j % 3 === 0)
          bar(n, iron, [0, 0.048, -0.016], [0, 0.204, -0.016], 0.037, 0.071, 7)
      }
      bar(shield, silver, [0, 0, 0.18], [0, 0, 0.47], 0.117, 0)
    } else {
      for (let k = -1; k <= 2; k++)
        bar(
          arm,
          bone,
          [-0.585 + k * 0.063, 1.146, 0.45],
          [-0.637 + k * 0.076, 1.234, 0.616],
          0.037,
          0.028,
        )
    }
  }
  if (rogue) {
    // The mask sits inside the folded cowl below.
    ell(head, ebony, [0, 0, 0], 0.427, 0.492, 0.427)
  } else if (!i && (look.helm === 1 || look.helm === 3)) {
    const h = locks[look.hairColor] || locks[0],
      f = faces[look.skin] || faces[0]
    ell(head, f, [0, 0.091, 0], 0.462, 0.494, 0.429, undefined, 18)
    ell(head, f, [0, -0.029, 0.082], 0.425, 0.364, 0.377, undefined, 14)
    ell(head, h, [0, 0.246, -0.108], 0.512, 0.442, 0.474)
    for (const d of sides) {
      ell(head, f, [d * 0.447, 0.026, 0.026], 0.104, 0.132, 0.096)
      if (look.face === 1)
        jewel(head, gold, [d * 0.475, -0.088, 0.083], 0.048, 0.095, 0.037)
      ell(head, ebony, [d * 0.189, 0.026, 0.418], 0.092, 0.039, 0.038, [
        0,
        0,
        d * 0.055,
      ])
      ell(head, tooth, [d * 0.19 - 0.015, 0.036, 0.454], 0.015, 0.019, 0.017)
      bar(
        head,
        h,
        [d * 0.071, 0.154, 0.439],
        [d * 0.311, 0.197, 0.34],
        0.036,
        0.022,
      )
      if (look.face === 1)
        bar(
          head,
          ebony,
          [d * 0.19, 0.085, 0.432],
          [d * 0.298, 0.105, 0.372],
          0.025,
          0.005,
        )
      if (look.face === 2) {
        ell(head, h, [d * 0.179, -0.236, 0.29], 0.211, 0.176, 0.145, [
          0,
          0,
          d * 0.405,
        ])
        bar(
          head,
          h,
          [0, -0.099, 0.491],
          [d * 0.222, -0.189, 0.413],
          0.058,
          0.018,
        )
      }
      if (look.face === 3) {
        for (let k = 0; k < 2; k++)
          bar(
            head,
            blue,
            [d * (0.16 + k * 0.071), -0.078, 0.437 - k * 0.037],
            [d * (0.267 + k * 0.046), -0.184, 0.322 - k * 0.032],
            0.024,
            0.01,
          )
      }
      if (look.hair === 1) {
        for (let k = 0; k < 6; k++)
          ell(
            head,
            h,
            [d * (0.422 + 0.037 * (k % 2)), 0.24 - 0.103 * k, 0.174],
            0.097,
            0.116,
            0.094,
          )
        jewel(head, gold, [d * 0.44, -0.283, 0.177], 0.089, 0.112, 0.081)
      } else if (look.hair === 2) {
        ell(head, h, [d * 0.314, 0.009, -0.218], 0.232, 0.663, 0.319, [
          0,
          0,
          d * 0.162,
        ])
      } else if (look.hair === 3) {
        for (let k = 0; k < 6; k++)
          ell(
            head,
            h,
            [
              d * (0.272 + 0.172 * Math.sin(k * 0.72)),
              0.462 - 0.079 * k,
              0.217,
            ],
            0.152,
            0.142,
            0.162,
          )
      } else {
        ell(head, h, [d * 0.404, 0.213, 0.154], 0.085, 0.241, 0.194, [
          0,
          0,
          d * 0.206,
        ])
      }
    }
    for (let k = -2; k <= 2; k++) {
      const n = node(
        head,
        [k * 0.145, 0.451 - k * k * 0.019, 0.253],
        [0, 0, -0.536],
      )
      ell(n, h, [0, 0, 0], 0.158, 0.249, 0.156)
      bar(n, h, [0, -0.064, 0], [0, -0.296, 0.136], 0.14, 0.003)
    }
    if (look.hair === 1) ell(head, h, [0, 0.594, -0.302], 0.296, 0.233, 0.296)
    if (look.face === 2) ell(head, h, [0, -0.316, 0.306], 0.236, 0.182, 0.151)
    line(
      head,
      0x78392e,
      [
        [-0.082, -0.173, 0.442],
        [0.026, -0.18, 0.445],
        [0.089, -0.158, 0.441],
      ],
      0.013,
    )
    bar(head, f, [0, -0.074, 0.496], [0, 0.087, 0.421], 0.056, 0.032)
    ell(head, f, [0, -0.284, 0.221], 0.211, 0.148, 0.172)
  } else if (i === 0) {
    // Beaked sallet. The bevor and the ocular slit are separate chased plates.
    loft(
      head,
      steel,
      [
        [0.132, 0.438, 0.415],
        [0.36, 0.431, 0.41],
        [0.554, 0.258, 0.279],
        [0.706, 0.055, 0.061],
        [0.731, 0, 0],
      ],
      14,
      0.026,
    )
    loft(
      head,
      ebony,
      [
        [-0.41, 0.349, 0.292],
        [0.179, 0.461, 0.454],
      ],
      14,
      0.043,
    )
    for (const s of sides) {
      const visor = [
        [0, -0.021, 0.661],
        [s * 0.426, 0.074, 0.269],
        [s * 0.383, -0.264, 0.114],
        [s * 0.229, -0.406, 0.268],
        [0, -0.519, 0.356],
      ]
      facet(head, steel, visor, [s * 0.196, -0.177, 0.456])
      line(
        head,
        light,
        [visor[1], visor[0], visor[4], visor[3], visor[2]],
        0.019,
      )
      for (let k = 1; k <= 4; k++) {
        const x = k * 0.064
        bar(
          head,
          shade,
          [s * x, -0.046 + 0.023 * k, 0.646 - 0.923 * x],
          [s * x, -0.275 + 0.027 * k, 0.562 - 0.856 * x],
          0.019,
          0.011,
        )
      }
      const brow = [
        [0, 0.055, 0.643],
        [s * 0.351, 0.185, 0.398],
        [s * 0.462, 0.122, 0.127],
        [s * 0.304, 0.382, 0.338],
        [0, 0.58, 0.294],
      ]
      facet(head, silver, brow, [s * 0.153, 0.267, 0.501])
      line(head, gold, brow.slice(0, 3), 0.031)
      bar(
        head,
        signs[i],
        [s * 0.056, 0.04, 0.601],
        [s * 0.351, 0.142, 0.365],
        0.019,
        0.012,
        6,
        1,
      )
      bar(head, brass, [s * 0.413, 0.104, 0], [s * 0.484, 0.104, 0], 0.106)
      for (let k = 0; k < 3; k++) {
        const a = [s * 0.458, 0.074 - k * 0.074, 0.029]
        facet(
          head,
          k === 1 ? silver : gold,
          [
            a,
            [s * 0.515, 0.142 - k * 0.093, 0.079],
            [s * (0.746 - 0.056 * k), 0.579 - 0.166 * k, -0.243],
            [s * 0.453, 0.159 - k * 0.089, -0.119],
          ],
          [s * 0.535, 0.185 - k * 0.095, 0.014],
        )
      }
    }
    line(
      head,
      gold,
      [
        [0, 0.048, 0.639],
        [0, 0.31, 0.492],
        [0, 0.58, 0.317],
        [0, 0.722, 0],
        [0, 0.513, -0.32],
      ],
      0.036,
    )
    jewel(head, gold, [0, 0.318, 0.491], 0.082, 0.139, 0.089)
    jewel(head, signs[i], [0, 0.318, 0.564], 0.036, 0.084, 0.027, 1)
    if (alchemist) {
      // Riveted plague mask and smoked-glass lenses.
      const peak = [0, -0.25, 1.196]
      for (const d of sides) {
        const ridge = [0, 0.24, 0.606],
          side = [d * 0.31, -0.117, 0.476]
        facet(
          head,
          brass,
          [ridge, peak, [0, -0.36, 0.493], side],
          [d * 0.157, -0.073, 0.764],
        )
        line(head, gold, [side, peak, ridge], 0.021)
        for (let l = 0; l < 3; l++)
          ell(
            head,
            ebony,
            [d * (0.175 - l * 0.034), -0.11 - l * 0.021, 0.744 + l * 0.1],
            0.028,
            0.037,
            0.022,
          )
      }
    }
    if (engineer || alchemist) {
      for (const d of sides) {
        put(
          head,
          new T.TorusGeometry(engineer && d === 1 ? 0.158 : 0.115, 0.04, 6, 14),
          [d * 0.218, 0.142, 0.53],
          gold,
        )
        ell(
          head,
          signs[i],
          [d * 0.218, 0.142, 0.505],
          0.099,
          0.099,
          0.081,
          undefined,
          9,
          1,
        )
      }
      if (engineer)
        for (const d of sides) {
          const disc = node(head, [d * 0.438, 0.08, -0.03], [0, 0, Math.PI / 2])
          cyl(disc, brass, [0, 0, 0], 0.18, 0.18, 0.13)
          cyl(disc, steel, [0, -d * 0.068, 0], 0.135, 0.135, 0.022)
        }
    } else if (look.helm === 2 || cursed) {
      for (const d of sides) {
        const a = [d * 0.441, 0.271, 0],
          b = [d * 0.759, 0.409, -0.164],
          c = [d * 0.632, 0.858, -0.256]
        bar(head, brass, a, b, 0.182, 0.117)
        bar(head, light, b, c, 0.123, 0.003)
        ell(head, light, b, 0.115, 0.126, 0.119)
      }
      jewel(head, signs[0], [0, 0.553, 0.284], 0.152, 0.263, 0.164, 1)
    } else {
      cyl(head, brass, [0, 0.646, 0], 0.106, 0.084, 0.173)
      for (let k = 0; k < 4; k++) {
        const n = node(head, [0, 0.665, -k * 0.063], [0, -0.1 * k, 0.1 * k])
        const offset = k * 0.058
        const peak = [0.138, 0.244 - offset, -0.108]
        bar(n, k % 2 ? navy : blue, [0, 0, 0], peak, 0.083, 0.167)
        const sweep = [0.448 + k * 0.031, 0.184 - offset * 1.14, -0.262]
        const tint = [dye[3], dye[0], blue, navy][k]
        bar(n, tint, peak, sweep, 0.167, 0.11)
        bar(
          n,
          tint,
          sweep,
          [0.696 + k * 0.042, 0.003 - offset * 1.33, -0.377],
          0.117,
          0,
        )
        ell(n, tint, peak, 0.172, 0.163, 0.157)
        ell(n, tint, sweep, 0.11, 0.11, 0.109)
      }
    }
  } else if (i === 1) {
    // Weathered skull with tapering jaw, supraorbital ridges and exposed incisors.
    loft(
      head,
      bone,
      [
        [-0.28, 0.193, 0.181, 0.113],
        [-0.086, 0.375, 0.327, 0.055],
        [0.189, 0.447, 0.431],
        [0.394, 0.409, 0.392],
        [0.542, 0.316, 0.311],
        [0.62, 0.159, 0.179],
        [0.638, 0, 0],
      ],
      16,
      0.014,
    )
    loft(
      head,
      ivory,
      [
        [-0.481, 0.121, 0.113, 0.208],
        [-0.454, 0.204, 0.172, 0.181],
        [-0.364, 0.247, 0.189, 0.148],
      ],
      12,
      0.063,
    )
    loft(
      head,
      ebony,
      [
        [-0.381, 0.211, 0.103, 0.293],
        [-0.192, 0.234, 0.109, 0.293],
      ],
      12,
    )
    for (const s of sides) {
      const eye = [
        [0.038 * s, 0.08, 0.459],
        [0.36 * s, 0.208, 0.356],
        [0.385 * s, 0.059, 0.322],
        [0.269 * s, -0.054, 0.369],
        [0.099 * s, -0.068, 0.428],
      ]
      facet(head, ebony, eye, [s * 0.207, 0.014, 0.456])
      line(head, ivory, eye.slice(1, 5), 0.039)
      line(
        head,
        bone,
        [
          [0.024 * s, 0.128, 0.448],
          [0.28 * s, 0.218, 0.397],
          [0.387 * s, 0.204, 0.331],
        ],
        0.062,
      )
      jewel(head, 0x861409, [s * 0.214, 0.049, 0.46], 0.098, 0.07, 0.029)
      jewel(head, world[3], [s * 0.214, 0.062, 0.491], 0.062, 0.037, 0.021, 1)
      jewel(head, bone, [s * 0.332, -0.094, 0.324], 0.109, 0.121, 0.083)
      bar(
        head,
        ivory,
        [s * 0.321, -0.162, 0.166],
        [s * 0.214, -0.421, 0.149],
        0.055,
        0.046,
      )
      facet(
        head,
        ebony,
        [
          [0, 0.008, 0.481],
          [0.094 * s, -0.149, 0.456],
          [0.034 * s, -0.164, 0.448],
          [-0.008 * s, -0.129, 0.461],
        ],
        [s * 0.037, -0.094, 0.469],
      )
      for (let k = 0; k < 4; k++) {
        const x = s * (0.031 + k * 0.059),
          z = 0.427 - 0.008 * k * k
        bar(
          head,
          tooth,
          [x, -0.179 + 0.007 * k, 0.97 * z],
          [x, -0.302 + 0.009 * k, z],
          0.037,
          0.024,
          5,
        )
        bar(
          head,
          k === 2 ? ivory : bone,
          [x, -0.403 + 0.011 * k, 0.96 * z],
          [x, -0.321 + 0.008 * k, z],
          0.034,
          0.024,
          5,
        )
      }
    }
    line(
      head,
      hide,
      [
        [-0.208, 0.55, 0.239],
        [-0.114, 0.473, 0.353],
        [-0.185, 0.41, 0.352],
        [-0.102, 0.282, 0.426],
      ],
      0.012,
    )
    line(
      head,
      brass,
      [
        [-0.114, 0.473, 0.353],
        [-0.036, 0.442, 0.398],
      ],
      0.009,
    )
  } else {
    loft(
      head,
      skin,
      [
        [-0.416, 0.132, 0.136, 0.208],
        [-0.323, 0.266, 0.196, 0.183],
        [-0.161, 0.292, 0.219, 0.189],
        [0.012, 0.394, 0.337, 0.067],
        [0.303, 0.442, 0.392],
        [0.446, 0.284, 0.319],
        [0.533, 0, 0],
      ],
      14,
      0.023,
    )
    loft(
      head,
      iron,
      [
        [0.199, 0.483, 0.427],
        [0.351, 0.467, 0.404],
        [0.505, 0.341, 0.314],
        [0.621, 0.175, 0.172],
        [0.709, 0, 0],
      ],
      10,
      0.031,
    )
    loft(
      head,
      brass,
      [
        [0.204, 0.501, 0.45],
        [0.264, 0.49, 0.438],
      ],
      10,
      0.033,
    )
    bar(head, brass, [0, 0.624, 0], [0.048, 0.901, -0.12], 0.123, 0.002)
    for (const s of sides) {
      const tip = [s * 0.897, 0.466, -0.218]
      const ear = [
        [s * 0.353, 0.186, 0],
        tip,
        [s * 0.583, -0.07, 0],
        [s * 0.36, -0.152, 0],
      ]
      facet(head, skin, ear, [s * 0.548, 0.079, 0.157])
      facet(
        head,
        0x714037,
        [
          [s * 0.466, 0.145, 0.131],
          [s * 0.801, 0.349, -0.091],
          [s * 0.524, -0.05, 0.113],
        ],
        [s * 0.578, 0.11, 0.165],
      )
      line(head, mint, [ear[0], tip, ear[2]], 0.024)
      ell(head, ebony, [0.214 * s, 0.047, 0.353], 0.146, 0.079, 0.086, [
        0,
        0,
        s * 0.381,
      ])
      ell(
        head,
        realm ? world[4] : 0xffcb43,
        [0.205 * s, 0.051, 0.419],
        0.077,
        0.032,
        0.029,
        [0, 0, s * 0.371],
        9,
        1,
      )
      bar(
        head,
        pine,
        [0.035 * s, 0.087, 0.443],
        [s * 0.376, 0.228, 0.272],
        0.059,
        0.087,
      )
      facet(
        head,
        mint,
        [
          [s * 0.144, -0.071, 0.422],
          [s * 0.37, 0.044, 0.299],
          [s * 0.243, -0.182, 0.313],
        ],
        [s * 0.267, -0.048, 0.409],
      )
      line(
        head,
        shade,
        [
          [0, -0.231, 0.438],
          [s * 0.193, -0.19, 0.393],
          [s * 0.265, -0.157, 0.319],
        ],
        0.021,
      )
      bar(
        head,
        tooth,
        [s * 0.151, -0.27, 0.407],
        [s * 0.207, -0.129, 0.466],
        0.039,
        0.007,
      )
      bar(
        head,
        brass,
        [s * 0.421, 0.259, 0.057],
        [s * 0.544, -0.224, -0.016],
        0.078,
        0.024,
      )
      for (let k = 1; k <= 3; k++)
        jewel(
          head,
          light,
          [s * k * 0.114, 0.231, 0.49 - 0.013 * k * k],
          0.029,
          0.025,
          0.02,
        )
    }
    loft(
      head,
      mint,
      [
        [-0.158, 0.048, 0.063, 0.521],
        [-0.083, 0.123, 0.114, 0.475],
        [0.061, 0.079, 0.083, 0.423],
        [0.143, 0.047, 0.049, 0.391],
      ],
      8,
      0.021,
    )
    for (const s of sides)
      ell(head, pine, [s * 0.079, -0.119, 0.545], 0.029, 0.019, 0.016)
    put(
      head,
      new T.TorusGeometry(0.074, 0.017, 5, 12),
      [-0.57, -0.082, 0.032],
      gold,
    )
    line(
      head,
      gold,
      [
        [0, 0.201, 0.501],
        [0, 0.488, 0.371],
        [0, 0.628, 0.219],
        [0, 0.65, 0],
      ],
      0.038,
    )
  }
  if (i || rogue) {
    if (mantle) {
      // A folded pointed cowl with a deep recess and a luminous eye slit.
      const cloth = necro
        ? 0x271933
        : archer
          ? 0x243b20
          : reaper
            ? 0x151f26
            : ghost
              ? 0x277274
              : rogue
                ? navy
                : nox
                  ? 0x351354
                  : assassin
                    ? 0x123443
                    : 0x50244e
      const piping = archer
        ? 0x9daa63
        : necro
          ? 0xab9a73
          : nox
            ? 0xb992ef
            : assassin
              ? 0x52d4c3
              : 0xffbf73
      loft(
        head,
        cloth,
        [
          [-0.53, 0.633, 0.424, -0.026],
          [0.08, 0.582, 0.547],
          [0.44, 0.52, 0.52],
          [0.683, 0.338, 0.317, -0.106],
          [0.81, 0.184, 0.198, -0.286],
          [0.976, 0, 0, -0.607],
        ],
        12,
        0.053,
      )
      for (const d of sides) {
        const edge = [
          [0, 0.481, 0.597],
          [d * 0.439, 0.119, 0.496],
          [d * 0.493, -0.306, 0.392],
          [0, -0.571, 0.469],
        ]
        facet(head, ebony, edge, [d * 0.128, 0.02, 0.683])
        line(head, piping, edge.slice(0, 3), 0.038)
        bar(
          head,
          signs[i],
          [d * 0.042, 0.047, 0.69],
          [d * 0.313, 0.138, 0.604],
          0.042,
          0.016,
          7,
          1,
        )
        facet(
          head,
          cloth,
          [
            edge[0],
            [d * 0.43, 0.56, 0.154],
            [d * 0.688, -0.485, 0.19],
            edge[2],
            edge[1],
          ],
          [d * 0.563, 0.17, 0.372],
        )
        facet(
          head,
          piping,
          [edge[3], [d * 0.347, -0.221, 0.554], [0, -0.069, 0.683]],
          [d * 0.074, -0.193, 0.712],
        )
      }
    } else if (realm === 1) {
      for (const d of sides) {
        const b = [d * 0.614, 0.551, -0.021]
        bar(head, iron, [d * 0.384, 0.24, -0.02], b, 0.172, 0.103)
        bar(head, signs[i], b, [d * 0.554, 0.89, -0.12], 0.104, 0.002)
      }
    } else if (realm === 2) {
      for (const d of sides) {
        for (let k = 0; k < 3; k++) {
          const a = [d * 0.369, 0.377 - k * 0.125, 0.021],
            b = [d * 0.751, 0.633 - k * 0.208, -0.176]
          facet(
            head,
            0x116985,
            [a, b, [a[0], a[1] - 0.156, 0]],
            [d * 0.535, 0.375 - k * 0.125, 0.05],
          )
          bar(head, 0x84ecd9, a, b, 0.045, 0.001)
        }
      }
    } else if (realm === 3) {
      for (let k = -2; k <= 2; k++) {
        const x = k * 0.171
        bar(
          head,
          0xbef8ff,
          [x, 0.355, 0.061],
          [x * 1.67, 0.977 - 0.121 * Math.abs(k), -0.105],
          0.134,
          0.002,
          5,
        )
        jewel(head, signs[i], [x, 0.51, 0.248], 0.062, 0.189, 0.041, 1)
      }
    } else if (realm === 4) {
      const hood = node(head, [0, 0.453, -0.084], [0.125, 0.013, -0.081])
      cyl(hood, wine, [0, 0, 0], 0.708, 0.625, 0.08, 14)
      cyl(hood, 0x433161, [0, 0.218, 0], 0.485, 0.041, 0.522, 14)
      cyl(hood, gold, [0, 0.126, 0], 0.42, 0.363, 0.081, 14)
      jewel(hood, signs[i], [0, 0.116, 0.416], 0.117, 0.18, 0.062, 1)
    } else if (realm === 5) {
      for (const d of sides) {
        bar(
          head,
          brass,
          [d * 0.088, 0.082, 0.441],
          [d * 0.329, 0.082, 0.358],
          0.135,
          0.129,
        )
        put(
          head,
          new T.TorusGeometry(0.156, 0.039, 6, 16),
          [d * 0.223, 0.106, 0.47],
          gold,
          [0, d * 0.324, 0],
        )
        ell(head, 0x224558, [d * 0.223, 0.106, 0.485], 0.128, 0.128, 0.066)
        jewel(head, signs[i], [d * 0.223, 0.106, 0.55], 0.067, 0.074, 0.039, 1)
      }
    }
  }
  if (role === 'Horloger') {
    // Une auréole à douze rayons, fixée au dos du mécanisme.
    const clock = node(chest, [0, 1.97, -0.365], [-0.65, 0, 0])
    put(clock, new T.TorusGeometry(0.91, 0.068, 6, 36), [0, 0, 0], brass)
    put(clock, new T.TorusGeometry(0.795, 0.032, 5, 36), [0, 0, 0], gold)
    for (let n = 0; n < 12; n++) {
      const tick = node(clock, [0, 0, 0], [0, 0, (n * Math.PI) / 6])
      bar(tick, brass, [0, 0.64, 0], [0, 1.08, 0], 0.065, 0.104, 6)
      jewel(
        tick,
        n % 3 ? gold : 0x79ffff,
        [0, 1.08, 0.04],
        0.081,
        n % 3 ? 0.13 : 0.214,
        0.065,
        1,
      )
    }
  }
  if (construct || golem) {
    loft(
      chest,
      patina,
      [
        [0.943, 0.337, 0.278],
        [1.468, 0.483, 0.405],
        [1.619, 0.317, 0.32],
      ],
      8,
      0.044,
    )
    jewel(chest, signs[i], [0, 1.336, 0.394], 0.118, 0.191, 0.076, 1)
    loft(
      head,
      patina,
      [
        [-0.38, 0.349, 0.474],
        [0.216, 0.535, 0.536],
        [0.533, 0.41, 0.42],
        [0.677, 0.147, 0.194],
      ],
      8,
      0.062,
    )
    bar(head, ebony, [-0.363, 0.062, 0.5], [0.363, 0.062, 0.5], 0.097)
    bar(
      head,
      signs[i],
      [-0.263, 0.062, 0.591],
      [0.263, 0.062, 0.591],
      0.031,
      0.031,
      6,
      1,
    )
  }
  if (necro || vampire || vesper || (assassin && !rogue)) {
    const cloth = vesper
      ? 0x351b49
      : necro
        ? 0x2d183c
        : vampire
          ? 0x5e102a
          : 0x142232
    loft(
      chest,
      cloth,
      [
        [0.17, 0.54, 0.32, -0.06],
        [0.78, 0.311, 0.257],
        [1.28, 0.25, 0.195],
        [1.637, 0.364, 0.24],
      ],
      12,
      0.053,
    )
    for (const s of sides) {
      const fold = [
        [s * 0.09, 1.56, 0.252],
        [s * 0.14, 0.787, 0.269],
        [s * 0.39, 0.168, 0.294],
      ]
      line(chest, necro ? ivory : assassin ? 0x428285 : 0xb47952, fold, 0.022)
      if (necro)
        for (let k = 0; k < 3; k++) {
          const point = [s * (0.22 + 0.147 * k), 1.56 + 0.087 * k, 0.103]
          bar(
            chest,
            bone,
            point,
            [s * (0.57 + 0.207 * k), 1.09 + 0.1 * k, 0.208],
            0.081,
            0.002,
          )
          bar(
            head,
            ivory,
            [s * 0.452, 0.233, -0.06],
            [s * (0.79 + 0.15 * k), 1.032 - k * 0.283, -0.198],
            0.079,
            0.001,
          )
        }
      if (vampire) {
        facet(
          chest,
          wine,
          [
            [0, 1.38, 0.238],
            [s * 0.645, 2.126, -0.13],
            [s * 0.385, 1.309, 0.04],
          ],
          [s * 0.29, 1.658, 0.269],
        )
        line(
          chest,
          gold,
          [
            [0, 1.38, 0.261],
            [s * 0.282, 1.666, 0.296],
            [s * 0.645, 2.126, -0.13],
          ],
          0.022,
        )
      }
    }
    if (vampire)
      loft(
        head,
        ebony,
        [
          [0.15, 0.473, 0.416, -0.052],
          [0.412, 0.482, 0.455, -0.047],
          [0.65, 0.298, 0.42, -0.19],
          [0.751, 0, 0, -0.469],
        ],
        12,
        0.041,
      )
    if (necro) {
      const book = node(chest, [-0.62, 1.193, 0.544], [-0.83, -0.2, 0.09])
      for (const d of sides) {
        const edge = [
          [0, 0.275, 0],
          [d * 0.308, 0.327, 0.122],
          [d * 0.312, -0.143, 0.106],
          [0, -0.207, 0],
        ]
        facet(book, ivory, edge, [d * 0.15, 0.073, 0.015])
        line(book, gold, edge, 0.035)
        for (let k = 0; k < 4; k++)
          bar(
            book,
            ebony,
            [d * 0.091, k * 0.064 - 0.031, 0.045],
            [d * 0.254, k * 0.064, 0.106],
            0.012,
          )
      }
    }
  }
  if (archer) {
    const quiver = node(chest, [0.38, 1.31, -0.23], [0.13, 0, -0.44])
    cyl(quiver, hide, [0, 0, 0], 0.124, 0.197, 1.021)
    for (const y of [0.48, 0.36, -0.352])
      cyl(quiver, brass, [0, y, 0], 0.205, 0.205, 0.048)
    for (let k = -1; k <= 1; k++) {
      const arrow = node(quiver, [k * 0.091, 0.49, 0], [0, 0, -k * 0.087])
      bar(arrow, ivory, [0, 0, 0], [0, 0.57 + 0.043 * k, 0], 0.022)
      jewel(arrow, 0x9cb748, [0, 0.411 + 0.043 * k, 0], 0.064, 0.164, 0.043)
    }
  }
  if (revenant) {
    const helm = node(head, [0, 0.313, -0.05], [-0.136, 0, 0.146])
    loft(helm, iron, [
      [0, 0.503, 0.479],
      [0.213, 0.511, 0.453],
      [0.415, 0.316, 0.376],
      [0.526, 0, 0],
    ])
    cyl(helm, brass, [0, 0, 0], 0.536, 0.548, 0.083, 12)
    line(
      helm,
      gold,
      [
        [0, 0.028, 0.469],
        [0, 0.313, 0.455],
        [0, 0.542, 0],
        [0, 0.25, -0.46],
      ],
      0.033,
    )
    for (let k = -2; k <= 2; k++)
      bar(
        helm,
        wine,
        [0, 0.323, -0.104 * k],
        [0, 0.83 - 0.111 * k * k, -0.316 * k],
        0.129,
        0.085,
      )
  }
  if (colossus) {
    for (const s of sides) {
      const wall = node(chest, [s * 0.558, 1.449, -0.03], [0, 0, -s * 0.134])
      for (let j = 0; j < 3; j++) {
        const y = 0.21 * j - 0.327
        loft(
          wall,
          iron,
          [
            [y, 0.342, 0.402],
            [y + 0.168, 0.326, 0.403],
            [y + 0.29, 0, 0],
          ],
          8,
        )
        line(
          wall,
          brass,
          [
            [-0.298, y, 0.243],
            [0, y, 0.411],
            [0.301, y, 0.231],
          ],
          0.041,
        )
      }
    }
    jewel(chest, brass, [0, 1.291, 0.454], 0.261, 0.324, 0.086)
    jewel(chest, signs[i], [0, 1.291, 0.52], 0.171, 0.21, 0.076, 1)
  }
  if (mage) {
    cyl(head, wine, [0, 0.5, -0.05], 0.81, 0.754, 0.119)
    cyl(head, 0x312341, [0, 0.923, -0.134], 0.527, 0.043, 1.023)
    jewel(head, signs[i], [0, 0.68, 0.283], 0.094, 0.181, 0.076, 1)
  }
  if (winter || drowned) {
    for (let d of sides) {
      for (let k = 0; k < 4; k++) {
        const q = node(
          head,
          [d * (0.134 + 0.139 * k), 0.25, -0.016],
          [0, 0, -d * (0.02 + 0.32 * k)],
        )
        jewel(
          q,
          winter ? 0x91ccfe : gold,
          [0, 0.244, 0],
          0.158,
          0.684 - 0.064 * k,
          0.234,
        )
        jewel(q, signs[i], [0, 0.289, 0.188], 0.045, 0.313, 0.047, 1)
      }
    }
  }
  if (vampire || cursed || drowned || vesper) {
    for (let d of sides) {
      const pts = [
        [d * 0.212, 1.25, -0.176],
        [d * 0.909, 2.38, -0.382],
        [d * 1.193, 1.356, -0.391],
        [d * 0.86, 1.031, -0.367],
        [d * 0.648, 0.653, -0.272],
      ]
      const membrane = drowned ? 0x188993 : vampire ? 0xa5123b : 0x55217c
      facet(chest, membrane, pts, [d * 0.558, 1.533, -0.326])
      for (let k = 1; k < 5; k++)
        bar(
          chest,
          drowned ? brass : ebony,
          [d * 0.909, 2.38, -0.382],
          pts[k === 1 ? 0 : k],
          0.042,
          0.011,
          5,
        )
      for (let seg = 2; seg < 5; seg++) {
        const p = V(pts[seg]).lerp(V(pts[1]), 0.19).toArray()
        bar(chest, vesper ? gold : iron, p, pts[seg], 0.03, 0.008)
        jewel(chest, cursed ? brass : silver, pts[seg], 0.044, 0.128, 0.039)
      }
      if (vampire)
        bar(
          head,
          tooth,
          [d * 0.174, -0.134, 0.424],
          [d * 0.158, -0.392, 0.467],
          0.053,
          0,
        )
    }
  }
  if ((i && janus) || (!i && look.helm === 3 && !rogue)) {
    const crown = node(head, [0, 0.445, 0.006], [0.129, 0, 0])
    cyl(crown, brass, [0, 0, 0], 0.559, 0.59, 0.11, 12)
    cyl(crown, gold, [0, 0.024, 0], 0.602, 0.609, 0.065, 12)
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6
      const n = node(
        crown,
        [0.566 * Math.sin(a), 0, 0.566 * Math.cos(a)],
        [0, a, 0],
      )
      jewel(n, gold, [0, 0.123, 0], 0.172, k % 2 ? 0.185 : 0.252, 0.091)
      jewel(n, signs[i], [0, 0.128, 0.081], 0.067, 0.106, 0.039, 1)
    }
    if (i && !janus) {
      for (const d of sides)
        for (let k = 0; k < 4; k++) {
          const b = [d * (1.169 - k * 0.056), 2.47 - k * 0.253, -0.497]
          bar(chest, gold, [d * 0.4, 1.4, -0.176], b, 0.165, 0.003, 5)
          jewel(chest, signs[i], b, 0.046, 0.084, 0.052, 1)
        }
    }
  }

  if (reaper) {
    const relic = node(chest, [0, 1.872, -0.312], [-0.36, 0, 0])
    for (const d of sides) {
      line(
        relic,
        ivory,
        [
          [d * 0.283, 0.104, 0],
          [d * 0.631, 0.374, 0],
          [d * 0.786, 0.877, 0],
        ],
        0.064,
      )
      for (let k = 0; k < 3; k++) {
        const n = [d * (0.549 + k * 0.07), 0.321 + k * 0.139, 0]
        bar(relic, ivory, n, [n[0] + d * 0.253, n[1] + 0.183, 0], 0.056, 0.004)
      }
    }
  }
  if (nox || janus) {
    const halo = node(chest, [0, 1.876, -0.335], [-0.42, 0, 0.1])
    if (orion) {
      // Two tilted orbits and the three stars of Orion’s belt.
      halo.rotation.z = second ? -0.64 : 0.64
      for (const d of sides) {
        const orbit = node(halo, [0, 0, 0], [d * 0.86, 0, d * 0.56])
        put(
          orbit,
          new T.TorusGeometry(0.92, 0.032, 5, 36),
          [0, 0, 0],
          d > 0 ? gold : signs[i],
          undefined,
          d > 0 ? 0 : 1,
        )
        for (const n of sides)
          jewel(orbit, signs[i], [n * 0.92, 0, 0], 0.086, 0.16, 0.098, 1)
      }
      for (const n of [-1, 0, 1])
        jewel(
          halo,
          signs[i],
          [0.235 * n, 0.81, 0],
          0.09,
          n ? 0.14 : 0.29,
          0.097,
          1,
        )
    } else if (janus) {
      put(halo, new T.TorusGeometry(0.61, 0.049, 6, 36), [0, 0, 0], gold)
      put(
        halo,
        new T.TorusGeometry(0.526, 0.017, 5, 36),
        [0, 0, 0],
        signs[i],
        undefined,
        1,
      )
      for (let j = 0; j < 16; j++) {
        const n = node(halo, [0, 0, 0], [0, 0, (j * Math.PI) / 8])
        jewel(
          n,
          j % 2 ? edge : gold,
          [0, 0.651, 0],
          0.084,
          j % 4 ? 0.102 : 0.196,
          0.055,
        )
      }
    } else {
      // Crescent shrines point outwards on the two faces.
      halo.rotation.z = second ? -0.51 : 0.51
      for (const d of sides)
        for (let j = 0; j < 11; j++) {
          const at = (k, outer) => {
            const a = k * 0.209
            return [
              d * Math.sin(a) * (outer ? 0.73 : 0.513 + 0.217 * (k / 11) ** 3),
              -Math.cos(a) * (outer ? 0.73 : 0.513 + 0.217 * (k / 11) ** 3),
              0,
            ]
          }
          const a = at(j, true),
            b = at(j + 1, true)
          facet(
            halo,
            second ? 0x658abb : 0x9940c1,
            [a, b, at(j + 1, false), at(j, false)],
            at(j + 0.5, false).map((v, k) => (k === 2 ? 0.101 : v)),
          )
          bar(halo, signs[i], a, b, 0.024, 0.024, 6, 1)
          if (j % 2 === 0) jewel(halo, light, a, 0.056, 0.104, 0.046)
        }
    }
  }
  if (vesper) {
    const dial = node(chest, [0, 1.95, -0.465], [-0.22, 0, 0])
    for (const r of [0.61, 0.706])
      put(dial, new T.TorusGeometry(r, 0.023, 5, 36), [0, 0, 0], gold)
    for (let k = 0; k < 12; k++) {
      const n = node(dial, [0, 0, 0], [0, 0, (k * Math.PI) / 6])
      jewel(
        n,
        k % 3 ? brass : signs[i],
        [0, 0.665, 0],
        0.041,
        k % 3 ? 0.09 : 0.19,
        0.039,
        k % 3 ? 0 : 1,
      )
    }
    for (const n of [second ? -1.03 : 1.03, second ? 0.2 : -0.2])
      jewel(
        node(dial, [0, 0, 0], [0, 0, n]),
        gold,
        [0, 0.42, 0],
        0.05,
        0.58,
        0.06,
      )
  }
  if (bront)
    for (let j = -3; j <= 3; j++) {
      const crystal = node(chest, [j * 0.145, 1.74, -0.295], [0, 0, -0.155 * j])
      jewel(
        crystal,
        j % 2 ? 0x56aac3 : 0x9fd8e9,
        [0, 0.27, 0],
        0.138,
        second ? 0.48 + Math.abs(j) * 0.087 : 0.66 - Math.abs(j) * 0.07,
        0.14,
      )
      jewel(crystal, signs[i], [0, 0.29, 0.106], 0.035, 0.34, 0.031, 1)
    }
  if (boss) {
    const c = bront ? 0x224569 : furnace ? 0x4a3035 : patina
    loft(
      chest,
      c,
      [
        [1.026, 0.251, 0.246],
        [1.362, 0.416, 0.339],
        [1.527, 0.412, 0.322],
        [1.643, 0.166, 0.167],
      ],
      12,
      0.047,
    )
    for (const d of sides) {
      for (let k = 0; k < 3; k++) {
        const a = [0, 1.116 + 0.113 * k, 0.339 + 0.025 * k],
          b = [d * 0.326, 1.269 + 0.103 * k, 0.229]
        bar(
          chest,
          furnace ? signs[i] : gold,
          a,
          b,
          0.039,
          0.014,
          6,
          furnace ? 1 : 0,
        )
      }
      if (forge) {
        const crest = node(
          chest,
          [d * 0.394, 1.537, -0.125],
          [0, 0, -d * 0.674],
        )
        for (let j = 0; j < 3; j++) {
          const fin = node(crest, [d * 0.218 * j, -0.143 * j, 0])
          cyl(fin, iron, [0, 0.33, 0], 0.139, 0.103, 0.681 - 0.144 * j, 7)
          cyl(fin, brass, [0, 0.634 - 0.071 * j, 0], 0.136, 0.128, 0.088, 7)
          cyl(
            fin,
            signs[i],
            [0, 0.675 - 0.071 * j, 0],
            0.087,
            0.078,
            0.045,
            7,
            undefined,
            1,
          )
          jewel(
            fin,
            signs[i],
            [0, 0.714 - 0.071 * j, 0],
            0.069,
            0.186,
            0.064,
            1,
          )
        }
      }
    }
    jewel(chest, gold, [0, 1.364, 0.365], 0.144, 0.228, 0.057)
    jewel(chest, signs[i], [0, 1.364, 0.419], 0.077, 0.163, 0.039, 1)
  }
  return bind()
  function bind() {
    // Parent-relative pivots bind the rigid armour and cloth sections to one skeleton.
    pieces.updateMatrixWorld(true)
    const pivots = [
      [pieces, [0, 0, 0], -1],
      [body, [0, 0.944, 0], 0],
      [chest, [0, 1.71, 0.017], 1],
      [chest, [i === 1 ? 0.36 : -0.36, 1.53, 0], 1],
      [chest, [i === 1 ? -0.36 : 0.36, 1.53, 0], 1],
      [chest, [0, 1.59, -0.094], 1],
    ]
    const bones = pivots.map(() => new T.Bone())
    const points = pivots.map(([n, p]) => n.localToWorld(V(p)))
    pivots.forEach(([, , parent], j) => {
      bones[j].position.copy(points[j])
      if (parent >= 0) {
        bones[parent].add(bones[j])
        bones[j].position.sub(points[parent])
      }
    })
    bones[0].updateMatrixWorld(true)
    const skeleton = new T.Skeleton(bones)
    const batches = [[], []]
    pieces.traverse((obj) => {
      if (!obj.geo) return
      const g = obj.geo.index ? obj.geo.toNonIndexed() : obj.geo
      g.deleteAttribute('uv')
      g.applyMatrix4(obj.matrixWorld)
      const p = g.attributes.position
      let owner = obj
      while (owner.parent && owner.joint == null) owner = owner.parent
      const index = new Uint16Array(p.count * 4)
      const weights = new Float32Array(p.count * 4)
      for (let k = 0; k < p.count; k++) {
        index[4 * k] = owner.joint || 0
        weights[4 * k] = 1
      }
      g.setAttribute('skinIndex', new T.Uint16BufferAttribute(index, 4))
      g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
      const cols = []
      const c = new T.Color(obj.paint)
      const metal = [
        iron,
        steel,
        silver,
        gold,
        brass,
        light,
        patina,
        edge,
      ].includes(obj.paint)
      g.setAttribute(
        'metalPart',
        new T.Float32BufferAttribute(
          new Float32Array(p.count).fill(metal ? 1 : 0),
          1,
        ),
      )
      for (let k = 0; k < p.count; k++) {
        const v = obj.layer
          ? 1
          : Math.min(1.09, 0.55 + 0.22 * p.getY(k) + 0.11 * p.getZ(k)) *
            (0.94 + 0.12 * Math.cos(p.getX(k) * 71 + p.getY(k) * 156))
        cols.push(c.r * v, c.g * v, c.b * v)
      }
      g.setAttribute('color', new T.Float32BufferAttribute(cols, 3))
      batches[obj.layer].push(g)
    })
    const result = new T.Group()
    batches.forEach((batch, j) => {
      const g = mergeGeometries(batch)
      const attrs = { vertexColors: true, side: T.DoubleSide }
      const mesh = new T.SkinnedMesh(
        g,
        j
          ? new T.MeshBasicMaterial(attrs)
          : new T.MeshStandardMaterial({
              ...attrs,
              metalness: 0.26,
              roughness: 0.48,
            }),
      )
      if (!j) {
        mesh.add(bones[0])
        mesh.material.onBeforeCompile = weather
      }
      mesh.bind(skeleton, new T.Matrix4())
      mesh.frustumCulled = false
      mesh.castShadow = !j
      mesh.receiveShadow = !j
      result.add(mesh)
    })
    if ((!i && look.aura) || boss) {
      const aura = boss ? 3 : look.aura
      const auraPieces = []
      const color = [0, 0xffae51, 0x8cecff, signs[i]][aura]
      for (let k = 0; k < 21; k++) {
        const a = k * 2.4,
          r = 0.84 + 0.148 * Math.sin(a * 3),
          size = k % 3 === 0 ? 0.05 : 0.028
        const g = new T.OctahedronGeometry(size)
        g.scale(1, aura === 1 ? 2.4 : 1.33, 1).translate(
          Math.cos(a) * r,
          0.21 + (k % 7) * 0.119,
          Math.sin(a) * r,
        )
        auraPieces.push(g)
      }
      const fx = new T.Mesh(
        mergeGeometries(auraPieces),
        new T.MeshBasicMaterial({ color }),
      )
      fx.name = 'aura'
      fx.userData.type = aura
      result.add(fx)
    }
    result.userData.side = i === 1 ? 1 : -1
    result.userData.role = role
    result.userData.calling = knight ? calling : -1
    return result
  }
}
export function updateFigure(m, t, pose = {}) {
  const {
    victory = 0,
    wind = 0,
    strike = 0,
    block = 0,
    damage = 0,
    death = 0,
    heal = 0,
    arrival = 0,
    weapon = '',
    reduced = false,
    cast = 0,
  } = pose
  const side = m.userData.side
  const [, chest, head, arm, shield, cape] = m.children[0].skeleton.bones
  const breath = reduced ? 0 : Math.sin(2.48 * t + side)
  const bow = weapon === 'Arc',
    heavy = weapon === 'Marteau'
  chest.rotation.set(
    0.024 * breath -
      0.18 * wind +
      0.23 * strike -
      0.24 * damage +
      0.66 * death +
      0.19 * arrival -
      0.14 * heal -
      0.18 * cast,
    side *
      (0.052 * breath +
        0.4 * wind -
        0.38 * strike +
        0.19 * damage -
        0.34 * block),
    side * (0.18 * death - 0.087 * wind),
  )
  head.rotation.set(
    0.023 * breath - 0.26 * damage - 0.23 * heal + 0.17 * arrival,
    -chest.rotation.y * 0.65,
    side * 0.1 * strike,
  )
  arm.rotation.set(
    -0.04 * breath -
      0.57 * wind +
      (heavy ? 1.12 : 0.41) * strike +
      0.14 * damage -
      0.43 * heal +
      0.34 * arrival -
      0.72 * cast,
    side * (0.27 * wind - (bow ? 0.12 : 0.79) * strike - 0.28 * heal),
    side * (0.03 * breath + 0.65 * wind - 0.34 * strike + 0.18 * heal),
  )
  shield.rotation.set(
    0.027 * breath - 0.42 * block - 0.1 * strike - 0.28 * heal - 0.56 * cast,
    -side * (0.13 * wind + 0.31 * block),
    side * 0.16 * block,
  )
  cape.rotation.set(
    0.043 * breath + 0.26 * strike + 0.29 * arrival + 0.31 * cast,
    0.15 * chest.rotation.y,
    -side * (0.051 * breath + 0.25 * wind),
  )

  // Each school has a different rhythm. Blend to the attack animation.
  const stance = m.userData.calling
  const rest = 1 - Math.min(1, strike + wind + cast + block + death + victory)
  const sway = reduced ? 0 : Math.sin(t * 1.72 + stance) * rest
  if (stance === 0) shield.rotation.x -= 0.09 * rest
  else if (stance === 1) {
    chest.rotation.y += 0.069 * sway
    arm.rotation.z += 0.08 * sway
    shield.rotation.y -= 0.12 * sway
  } else if (stance === 2) {
    shield.rotation.x += 0.137 * sway
    head.rotation.y += 0.162 * sway
  } else if (stance === 3) {
    arm.rotation.x += 0.18 * rest
    shield.rotation.z += 0.106 * sway
  } else if (stance === 4) {
    chest.rotation.z += 0.052 * sway
    shield.rotation.x -= 0.147 * sway
    cape.rotation.y += 0.127 * sway
  }
  const role = m.userData.role
  chest.rotation.x -= 0.22 * victory
  head.rotation.x -= 0.14 * victory
  arm.rotation.z += side * 1.14 * victory
  arm.rotation.x -= 0.62 * victory
  if (role === 'Mimique') {
    head.rotation.x +=
      0.107 * breath + 0.55 * strike - 0.37 * wind - 0.36 * victory
    cape.rotation.x -= 0.07 * breath
  } else if (role === 'Parasite') {
    arm.rotation.z += 0.122 * breath
    shield.rotation.z -= 0.122 * breath
    cape.rotation.x += 0.105 * breath
  }
  const fx = m.getObjectByName('aura')
  if (!fx) return
  fx.rotation.y = t * (fx.userData.type === 2 ? -0.69 : 1)
  fx.position.y = 0.104 + 0.091 * Math.sin(t * 2)
  fx.scale.y = 1.11 + 0.259 * Math.cos(t * 2)
}
export function disposeFigure(m) {
  m.children[0].skeleton?.dispose()
  m.traverse((o) => {
    o.geometry?.dispose()
    o.material?.dispose()
  })
}

// Hammer marks remain in bind space. Metals catch a sharper edge light than cloth.
function weather(shader) {
  shader.vertexShader =
    'attribute float metalPart; varying vec4 pigment;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    pigment = vec4(position,metalPart);
  `,
    )
  shader.fragmentShader =
    'varying vec4 pigment;\n' +
    shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    vec3 grain = fract(floor(pigment.xyz*172.)*vec3(.1031,.1030,.0973));
    grain += dot(grain,grain.yxz+33.33);
    float detail = 1.-smoothstep(.012,.065,length(fwidth(pigment.xyz)));
    float fleck = mix(.5, fract((grain.x+grain.y)*grain.z),detail);
    float wear = smoothstep(.91,1.,fleck) * pigment.w;
    // A broad brushed scumble under the finer hammer marks.
    float brushstroke = sin(dot(pigment.xyz,vec3(39.,63.,14.))) * cos(pigment.y*25.);
    diffuseColor.rgb *= .87+fleck*.21+.095*brushstroke*detail;
    diffuseColor.rgb += wear*vec3(.08,.065,.044);
  `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
    // Ivory edge paint catches light at grazing angles, especially at board scale.
    float brush = pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),2.7);
    vec3 reflected=reflect(-normalize(vViewPosition),normal);
    float sheen=smoothstep(.72,1.,dot(reflected,normalize(vec3(-.26,.62,.75))));
    float bounce=smoothstep(.65,1.,dot(reflected,normalize(vec3(.74,-.31,.6))));
    outgoingLight += pigment.w * diffuseColor.rgb * (sheen*vec3(1.35,1.22,1.04)+bounce*vec3(.18,.28,.46));
    outgoingLight += vec3(.42,.49,.59)*brush*(.065+.52*pigment.w);
    #include <opaque_fragment>
  `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `
    #include <roughnessmap_fragment>
    roughnessFactor = mix(.76,.42,pigment.w)+.12*fleck;
  `,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `
    #include <metalnessmap_fragment>
    metalnessFactor = pigment.w*.36;
  `,
      )
}
