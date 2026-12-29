// Painted miniatures. The facing axis is +Z, the pivot is the underside of the coin.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const iron = 0x455577,
  steel = 0x9caec6,
  silver = 0xd4e8f4,
  ebony = 0x16121f,
  gold = 0xf5b64a,
  brass = 0x996028,
  light = 0xffe399,
  blue = 0x184cd3,
  navy = 0x132858,
  red = 0xc52526,
  wine = 0x621731,
  hide = 0x613426,
  skin = 0x71ae43,
  mint = 0x96cb54,
  pine = 0x335025,
  bone = 0xffe6bf,
  tooth = 0xfff4da,
  ivory = 0xc6a67d
const signs = [0x4cdfff, 0xff5338, 0xa4eb42]
const V = (p) => new T.Vector3(...p)
const cache = []
export function figure(i) {
  if (cache[i]) return cache[i].clone()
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
  const body = node(pieces, [0, 0.23, 0.33], [-0.37, 0, 0])
  const head = node(body, [0, 1.43, 0], [-0.49, 0, 0])
  for (const s of sides) {
    const leg = node(body, [s * 0.25, 0, s * 0.105], [-0.05, s * 0.2, s * 0.17])
    ell(
      leg,
      i === 1 ? ivory : i ? hide : iron,
      [0, 0.104, 0.053],
      0.164,
      0.106,
      0.236,
    )
    bar(
      leg,
      [iron, ivory, pine][i],
      [0, 0.12, 0],
      [0, 0.55, 0],
      i === 1 ? 0.06 : 0.12,
      i === 1 ? 0.062 : 0.16,
    )
    if (!i) {
      ell(leg, steel, [0, 0.089, 0.133], 0.158, 0.095, 0.196)
      ell(leg, silver, [0, 0.11, 0.154], 0.154, 0.083, 0.132)
    }
    if (i !== 1) {
      cyl(leg, i === 0 ? steel : hide, [0, 0.255, 0], 0.135, 0.16, 0.19)
      cyl(leg, brass, [0, 0.346, 0], 0.164, 0.168, 0.04)
      ell(leg, i === 0 ? silver : brass, [0, 0.365, 0.096], 0.124, 0.116, 0.095)
    } else {
      ell(leg, bone, [0, 0.33, 0], 0.102, 0.095, 0.105)
      for (let d = -1; d <= 1; d++)
        ell(leg, bone, [d * 0.083, 0.076, 0.228], 0.045, 0.049, 0.097)
    }
  }
  // Pleated cloak and scarf
  if (i < 2) {
    const cloth = node(body, [0, 1.19, -0.165], [0.15, 0, -0.07])
    for (let k = -3; k <= 3; k++) {
      const hem = (t) => [
        t * 0.225,
        -1.03 + (i ? 0.16 * Math.sin(5 * t) : 0.022 * t * t),
        -0.35 + 0.02 * t * t,
      ]
      const a = hem(k - 0.5),
        b = hem(k + 0.5)
      const mid = hem(k)
      mid[2] += 0.11
      facet(
        cloth,
        i ? (k % 2 ? red : wine) : k % 2 ? blue : navy,
        [[k * 0.08, 0, 0], a, mid, b, [(k + 1) * 0.08, 0, 0]],
        [k * 0.165, -0.55, 0.02],
      )
      if (!i) line(cloth, gold, [a, mid, b], 0.025)
    }
  }
  if (i === 1) {
    bar(body, ivory, [0, 0.47, 0], [0, 1.29, 0], 0.085)
    for (let k = 0; k < 4; k++) {
      arc(
        body,
        k === 0 ? ivory : bone,
        0.23 + k * 0.027,
        0.75 + 0.098 * k,
        0.043,
        -1.9,
        1.9,
        -0.055,
        10,
      )
    }
    bar(body, bone, [0, 0.82, 0.22], [0, 1.09, 0.22], 0.05, 0.08)
  } else {
    cyl(body, i ? hide : navy, [0, 0.52, 0], 0.39, 0.27, 0.325, 10)
    ell(body, i ? skin : steel, [0, 0.87, 0], 0.36, 0.452, 0.292)
    if (!i) {
      for (const s of sides) {
        facet(
          body,
          silver,
          [
            [0, 0.75, 0.32],
            [s * 0.31, 0.91, 0.199],
            [s * 0.33, 1.11, 0.132],
            [0, 1.12, 0.286],
          ],
          [s * 0.18, 0.985, 0.35],
        )
        line(
          body,
          gold,
          [
            [s * 0.34, 1.05, 0.178],
            [0, 0.74, 0.34],
          ],
          0.029,
        )
      }
    } else {
      bar(body, hide, [-0.29, 0.68, 0.193], [0.307, 1.18, 0.189], 0.088)
      bar(body, hide, [-0.16, 0.77, 0.245], [0.21, 1.06, 0.244], 0.088)
    }
  }
  cyl(body, hide, [0, 0.639, 0], 0.337, 0.326, 0.124)
  jewel(body, gold, [0, 0.64, 0.34], 0.122, 0.088, 0.05)
  jewel(body, signs[i], [0, 0.646, 0.385], 0.052, 0.044, 0.031, 1)
  for (let k = 0; k < 3; k++)
    ell(
      body,
      [blue, red, wine][i],
      [0, 1.12 + k * 0.062, 0],
      0.424 - 0.023 * k,
      0.096,
      0.37 - 0.023 * k,
      [0, 0, 0.1 * (k - 1)],
    )
  // Broken tails of the revenant's scarf
  if (i === 1) {
    facet(
      body,
      red,
      [
        [-0.2, 1.17, -0.22],
        [-1.04, 1.43, -0.27],
        [-0.85, 1.16, -0.25],
        [-1.23, 0.99, -0.181],
        [-0.36, 1.035, -0.145],
      ],
      [-0.71, 1.17, -0.099],
    )
  }
  for (const s of sides) {
    const hand =
      s === (i === 1 ? 1 : -1)
        ? [s * (i === 2 ? 0.729 : 0.652), 0.98, 0.488]
        : [s * 0.55, 0.85, 0.395]
    const elbow = [s * 0.54, 0.76, 0.127]
    bar(
      body,
      [iron, bone, skin][i],
      [s * 0.295, 1.09, 0],
      elbow,
      i === 1 ? 0.067 : 0.143,
    )
    bar(
      body,
      [steel, ivory, skin][i],
      elbow,
      hand,
      i === 1 ? 0.059 : 0.139,
      i === 1 ? 0.065 : 0.125,
    )
    const shoulder = node(body, [s * 0.42, 1.075, 0.026], [0, 0, -s * 0.34])
    if (i === 0 || i === 2 || s === 1) {
      ell(shoulder, i === 0 ? steel : iron, [0, 0.01, 0], 0.251, 0.211, 0.23)
      cyl(shoulder, i === 0 ? gold : brass, [0, -0.045, 0], 0.25, 0.25, 0.06)
      if (i)
        for (let k = -1; k <= 1; k++)
          bar(
            shoulder,
            ivory,
            [k * 0.122, 0.12, 0],
            [k * 0.18, 0.316, 0],
            0.058,
            0,
          )
      else ell(shoulder, silver, [0, 0.085, 0], 0.218, 0.16, 0.21)
    }
    ell(body, i === 1 ? ivory : i ? skin : iron, hand, 0.16, 0.163, 0.138)
    if (s === (i === 1 ? 1 : -1)) {
      const handle = node(body, hand, [
        -0.325,
        0.02,
        -s * (i === 1 ? 0.312 : i === 2 ? 0.451 : 0.205),
      ])
      const length = [1.49, 1.39, 0.9][i]
      const width = i === 1 ? 0.17 : 0.119
      bar(handle, hide, [0, -0.31, 0], [0, 0.25, 0], 0.059)
      jewel(handle, gold, [0, -0.303, 0], 0.099, 0.123, 0.099)
      for (let k = -1; k <= 1; k++)
        ell(
          handle,
          [steel, bone, mint][i],
          [0, k * 0.072, 0.095],
          0.131,
          0.039,
          0.08,
        )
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
        [width, length - 0.3, 0],
        [width, 0.44, 0],
      ]
      facet(handle, i === 1 ? steel : silver, blade, [0, 0.46, 0.085])
      line(handle, i === 1 ? gold : tooth, blade.slice(0, 4), 0.012)
      line(
        handle,
        [blue, wine, brass][i],
        [
          [0, 0.462, 0.093],
          [tip[0] * 0.78, length - 0.22, 0.026],
        ],
        0.017,
      )
      jewel(handle, gold, [0, 0.262, 0.074], 0.114, 0.136, 0.07)
      jewel(handle, signs[i], [0, 0.26, 0.139], 0.054, 0.085, 0.043, 1)
    } else if (!i) {
      const shield = node(body, [0.58, 0.816, 0.558], [-0.6, 0.182, -0.159])
      const kite = [
        [0, 0.54, 0],
        [-0.397, 0.38, 0],
        [-0.34, -0.14, 0],
        [0, -0.555, 0],
        [0.34, -0.14, 0],
        [0.397, 0.38, 0],
      ]
      facet(shield, blue, kite, [0, 0.062, 0.141])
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
      jewel(shield, light, [0, 0.026, 0.136], 0.091, 0.39, 0.058)
      jewel(shield, gold, [0, 0.093, 0.149], 0.274, 0.082, 0.043)
      jewel(shield, signs[i], [0, 0.09, 0.191], 0.064, 0.091, 0.032, 1)
    } else if (i === 2) {
      const shield = node(body, [0.613, 0.807, 0.604], [-0.635, 0.234, -0.175])
      for (const [c, r, z] of [
        [iron, 0.536, 0.01],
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
      bar(shield, silver, [0, 0, 0.18], [0, 0, 0.47], 0.117, 0)
    } else {
      for (let k = -1; k <= 2; k++)
        bar(
          body,
          bone,
          [-0.585 + k * 0.063, 0.864, 0.45],
          [-0.637 + k * 0.076, 0.95, 0.616],
          0.037,
          0.028,
        )
    }
  }
  if (i === 0) {
    // Fluted greathelm with a sweeping sapphire crest
    ell(head, steel, [0, 0.15, 0], 0.489, 0.489, 0.432, undefined, 20)
    ell(head, ebony, [0, 0.044, 0.154], 0.473, 0.293, 0.34)
    for (const s of sides) {
      const visor = [
        [0, 0.025, 0.56],
        [s * 0.414, 0.101, 0.342],
        [s * 0.419, -0.147, 0.312],
        [0, -0.331, 0.385],
      ]
      facet(head, silver, visor, [s * 0.22, -0.091, 0.496])
      for (let k = 1; k <= 3; k++) {
        const x = k * 0.082
        bar(
          head,
          navy,
          [s * x, -0.018, 0.599 - x * 0.419],
          [s * x, -0.213 + (0.121 * k) / 3, 0.523 - x * 0.225],
          0.016,
        )
      }
      line(head, gold, [visor[1], visor[0], visor[3], visor[2]], 0.022)
      bar(
        head,
        signs[i],
        [s * 0.063, 0.081, 0.491],
        [s * 0.312, 0.142, 0.413],
        0.023,
        0.014,
        7,
        1,
      )
      line(
        head,
        gold,
        [
          [0, 0.121, 0.517],
          [s * 0.391, 0.22, 0.333],
          [s * 0.479, 0.205, 0],
        ],
        0.04,
      )
      bar(head, brass, [s * 0.422, 0.119, 0], [s * 0.503, 0.119, 0], 0.129)
      bar(head, gold, [s * 0.485, 0.119, 0], [s * 0.537, 0.119, 0], 0.077)
      bar(
        head,
        light,
        [s * 0.456, 0.11, -0.04],
        [s * 0.648, 0.481, -0.221],
        0.089,
        0.01,
      )
    }
    line(
      head,
      gold,
      [
        [0, 0.068, 0.518],
        [0, 0.36, 0.404],
        [0, 0.536, 0.283],
        [0, 0.648, 0],
        [0, 0.522, -0.291],
      ],
      0.049,
    )
    jewel(head, gold, [0, 0.253, 0.441], 0.11, 0.146, 0.1)
    jewel(head, signs[i], [0, 0.253, 0.521], 0.053, 0.091, 0.045, 1)
    cyl(head, brass, [0, 0.646, 0], 0.106, 0.084, 0.173)
    for (let k = 0; k < 4; k++) {
      const n = node(head, [0, 0.665, -k * 0.063], [0, -0.1 * k, 0.1 * k])
      const offset = k * 0.058
      const peak = [0.138, 0.244 - offset, -0.108]
      bar(n, k % 2 ? navy : blue, [0, 0, 0], peak, 0.083, 0.167)
      const sweep = [0.448 + k * 0.031, 0.184 - offset * 1.14, -0.262]
      const tint = [0x6399ff, 0x275cff, blue, navy][k]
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
  } else if (i === 1) {
    // Oversized bone mask, hollow eye sockets and jagged teeth
    ell(head, bone, [0, 0.199, 0], 0.529, 0.468, 0.435, undefined, 18)
    ell(head, ivory, [0, -0.089, 0.05], 0.358, 0.296, 0.335)
    ell(head, ebony, [0, -0.22, 0.327], 0.292, 0.117, 0.103)
    for (const s of sides) {
      ell(head, bone, [0.344 * s, -0.056, 0.26], 0.152, 0.113, 0.113)
      ell(head, ebony, [s * 0.223, 0.112, 0.365], 0.181, 0.162, 0.126, [
        0,
        0,
        0.33 * s,
      ])
      ell(head, 0xa91621, [s * 0.223, 0.094, 0.479], 0.072, 0.081, 0.029)
      ell(
        head,
        0xff733c,
        [s * 0.223, 0.094, 0.496],
        0.043,
        0.051,
        0.023,
        undefined,
        9,
        1,
      )
      ell(head, bone, [s * 0.354, 0.31, 0.324], 0.102, 0.088, 0.085)
      bar(
        head,
        bone,
        [s * 0.018, 0.19, 0.429],
        [s * 0.38, 0.321, 0.32],
        0.057,
        0.091,
      )
      bar(
        head,
        ebony,
        [s * 0.043, -0.119, 0.418],
        [0, 0.016, 0.445],
        0.046,
        0.012,
      )
      for (let k = 0; k < 3; k++) {
        const p = [s * (0.043 + k * 0.081), -0.178, 0.421 - 0.013 * k * k]
        bar(head, tooth, p, [p[0], -0.24 + k * 0.013, p[2]], 0.046, 0.032)
        bar(
          head,
          bone,
          [p[0], -0.329, p[2] - 0.048],
          [p[0], -0.266, p[2] - 0.011],
          0.049,
          0.032,
        )
      }
    }
    line(
      head,
      hide,
      [
        [-0.219, 0.564, 0.224],
        [-0.109, 0.492, 0.339],
        [-0.163, 0.438, 0.364],
        [-0.089, 0.373, 0.404],
      ],
      0.016,
    )
    line(
      head,
      hide,
      [
        [-0.109, 0.492, 0.339],
        [-0.044, 0.48, 0.357],
      ],
      0.011,
    )
  } else {
    // Goblin with leaf ears, gold hoop, tusks and leather skullcap
    ell(head, skin, [0, 0.141, 0], 0.531, 0.461, 0.421, undefined, 18)
    ell(head, skin, [0, -0.112, 0.181], 0.373, 0.254, 0.277)
    ell(head, mint, [0, -0.22, 0.252], 0.321, 0.152, 0.193)
    ell(head, hide, [0, 0.404, -0.028], 0.484, 0.258, 0.361)
    arc(head, brass, 0.459, 0.401, 0.047, -1.69, 1.69, -0.076)
    for (const s of sides) {
      const tip = [s * 0.937, 0.524, -0.063]
      const ear = [
        [s * 0.353, 0.241, 0],
        tip,
        [s * 0.683, -0.023, 0],
        [s * 0.349, -0.116, 0],
      ]
      facet(head, skin, ear, [s * 0.562, 0.121, 0.196])
      facet(
        head,
        0xb86038,
        [
          [s * 0.484, 0.19, 0.207],
          [s * 0.847, 0.431, 0.016],
          [s * 0.601, 0.006, 0.136],
        ],
        [s * 0.601, 0.141, 0.161],
      )
      line(head, mint, [ear[0], tip, ear[2]], 0.029)
      ell(head, skin, [s * 0.411, 0.301, 0.288], 0.114, 0.088, 0.093)
      ell(head, pine, [s * 0.221, 0.103, 0.337], 0.19, 0.134, 0.102, [
        0,
        0,
        s * 0.394,
      ])
      ell(
        head,
        0xffd034,
        [s * 0.221, 0.102, 0.382],
        0.148,
        0.091,
        0.08,
        [0, 0, s * 0.394],
        10,
        1,
      )
      ell(head, ebony, [s * 0.197, 0.095, 0.46], 0.028, 0.061, 0.022)
      bar(
        head,
        skin,
        [s * 0.018, 0.136, 0.452],
        [s * 0.434, 0.309, 0.282],
        0.073,
        0.089,
      )
      line(
        head,
        ebony,
        [
          [0, -0.189, 0.476],
          [s * 0.226, -0.151, 0.425],
          [s * 0.305, -0.129, 0.348],
        ],
        0.022,
      )
      bar(
        head,
        tooth,
        [s * 0.222, -0.21, 0.426],
        [s * 0.273, -0.044, 0.499],
        0.06,
        0.002,
      )
    }
    ell(head, mint, [0, 0.006, 0.452], 0.133, 0.118, 0.165)
    for (const s of sides)
      ell(head, pine, [s * 0.086, -0.041, 0.567], 0.026, 0.018, 0.028)
    put(
      head,
      new T.TorusGeometry(0.098, 0.024, 6, 12),
      [-0.631, -0.068, 0.058],
      gold,
    )
    jewel(head, brass, [0, 0.423, 0.361], 0.123, 0.143, 0.073)
    jewel(head, light, [0, 0.423, 0.431], 0.068, 0.085, 0.029)
    for (let k = -2; k <= 2; k++)
      jewel(
        head,
        gold,
        [k * 0.162, 0.41, 0.388 - k * k * 0.034],
        0.04,
        0.049,
        0.026,
      )
  }

  // Bake vertex colours, tiny paint variation and a contact gradient.
  pieces.updateMatrixWorld(true)
  const batches = [[], []]
  pieces.traverse((obj) => {
    if (!obj.geo) return
    const g = obj.geo.index ? obj.geo.toNonIndexed() : obj.geo
    g.deleteAttribute('uv')
    g.applyMatrix4(obj.matrixWorld)
    const p = g.attributes.position
    const cols = []
    const c = new T.Color(obj.paint)
    for (let k = 0; k < p.count; k++) {
      const v = obj.layer
        ? 1
        : Math.min(1.09, 0.77 + 0.15 * p.getY(k) + 0.11 * p.getZ(k)) *
          (0.97 + 0.04 * Math.cos(p.getX(k) * 71 + p.getY(k) * 156))
      cols.push(c.r * v, c.g * v, c.b * v)
    }
    g.setAttribute('color', new T.Float32BufferAttribute(cols, 3))
    batches[obj.layer].push(g)
  })
  const result = new T.Group()
  batches.forEach((batch, j) => {
    const g = mergeGeometries(batch)
    const attrs = { vertexColors: true, side: T.DoubleSide }
    const mesh = new T.Mesh(
      g,
      j
        ? new T.MeshBasicMaterial(attrs)
        : new T.MeshStandardMaterial({
            ...attrs,
            metalness: 0.18,
            roughness: 0.56,
          }),
    )
    mesh.castShadow = !j
    mesh.receiveShadow = !j
    result.add(mesh)
  })
  cache[i] = result
  return result.clone()
}
