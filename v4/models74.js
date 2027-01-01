// Adapted from Madec01/cent-saisons-2 @ 8f01250, src/main.js (MIT).
// Copyright (c) 2026 Feux de Brume contributors. See assets/cent-saisons.txt.
import { countryside } from './countryside.js'
import * as T from 'three'
const { cos, sin, floor, min, max, PI } = Math
let library
export function models74() {
  if (library) return library
  const palette = new Map(),
    lib = {},
    widths310 = {},
    shutterPaint311 = {}
  function rgb(h) {
    if (!palette.has(h)) palette.set(h, new T.Color('#' + h))
    return palette.get(h)
  }
  function geometry(P, C, terrain = false) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3))
    g.computeVertexNormals()
    return g
  }
  function rnd(i, j = 0) {
    let t = Math.imul(i, 374761393) ^ Math.imul(j, 668265263)
    t = Math.imul(t ^ (t >>> 13), 1274126177)
    return ((t ^ (t >>> 16)) >>> 0) / 4294967296
  }
  const slate = '344858',
    oak = '70422c',
    ivory = 'ffdfaa',
    brick = 'ad4030',
    glass = '243d45',
    honey = 'ffb935'
  function model(name, fn, imported = false) {
    if (
      !imported &&
      ![
        'Moulin',
        'Ailes',
        'Tour',
        'Ruines',
        'Bois35Erable',
        'Bois35Hetre',
        'Bois35Meleze',
        'Bois35PinMaritime',
        'Bois35Prunier',
        'Bois35Cypres',
        'Haie',
        'Fougere',
        'Champignon',
        'Colombages',
        'Pecheur',
        'Auberge',
        'Chalet-03',
      ].includes(name)
    )
      return
    let P = [],
      C = []
    function put(g, h, x, y, z, rx = 0, ry = 0, rz = 0) {
      if (g.index) g = g.toNonIndexed()
      g.rotateX(rx)
      g.rotateY(ry)
      g.rotateZ(rz)
      g.translate(x, y, z)
      let color = rgb(h)
      P.push(...g.attributes.position.array)
      for (let i = 0; i < g.attributes.position.count; i++)
        C.push(color.r, color.g, color.b)
      g.dispose()
    }
    const box = (h, x, y, z, w, l, d, r = 0, a = 0) =>
      put(new T.BoxGeometry(w, l, d), h, x, y, z, 0, a, r)
    const cyl = (h, y, r, b, l, n = 12, x = 0, z = 0) =>
      put(new T.CylinderGeometry(r, b, l, n), h, x, y, z)
    function roof(h, x, y, z, w, d) {
      for (let sign of [-1, 1])
        box(
          h,
          x + sign * w * 0.25,
          y + w * 0.16,
          z,
          w * 0.64,
          0.025,
          d,
          -sign * 0.59,
        )
      for (let j = 0; j < 6; j++)
        box(
          ivory,
          x,
          y + w * 0.026 * j * 2,
          z,
          w * (0.8 - 0.152 * j),
          w * 0.06,
          d - 0.032,
        )
    }
    fn(box, cyl, roof, put)
    lib[name] = geometry(P, C)
  }
  const timber = '573525',
    thatch = 'b68140',
    chalk = 'e9c891',
    stoneTint = '99816c'
  let homes = [],
    wheels = []
  const flues = {}
  model('Haie', (box, cyl, roof, put) => {
    for (let j = 0; j < 3; j++) {
      const g = new T.IcosahedronGeometry(0.079 + j * 0.012, 0)
      g.scale(1.13, 0.91 + 0.19 * j, 0.94)
      put(
        g,
        ['43632d', '719431', '558436'][j],
        0.068 * (j - 1),
        0.057 + 0.013 * j,
        0.028 * sin(j * 4),
        0.2,
        j,
        0.3,
      )
    }
  })
  model('Fougere', (box, cyl, roof, put) => {
    for (let i = 0; i < 7; i++) {
      const a = i * 2.39
      let g = new T.OctahedronGeometry(1)
      g.scale(0.018, 0.012, 0.08)
      put(
        g,
        i % 2 ? '77a636' : 'a6be55',
        0.045 * sin(a),
        0.039,
        0.045 * cos(a),
        -0.46 - 0.22 * sin(i),
        a,
      )
    }
  })
  model('Champignon', (box, cyl, roof, put) => {
    for (let i = 0; i < 3; i++) {
      let h = 0.042 + 0.011 * i,
        x = 0.04 * (i - 1),
        z = 0.031 * sin(i * 3.8)
      cyl('ffe4bc', h / 2, 0.01, 0.015, h, 5, x, z)
      cyl(
        i === 0 ? 'ec9027' : 'cb4225',
        h,
        0.009,
        0.029 + 0.005 * i,
        0.031,
        7,
        x,
        z,
      )
    }
  })
  // Silhouettes par milieu. Même tronc et même ancrage pendant les quatre saisons.
  // Hauteur, rayon, forme, printemps (ombre et soleil), été, automne.
  const woods35 = {
    Erable: [0.64, 0.211, 'fan', '8cba42', 'c2d960', '58863c', 'd82f1b'],
    Hetre: [0.74, 0.224, 'dome', '598e3b', '9bb84e', '366c3a', 'ad6936'],
    Chataignier: [0.68, 0.255, 'fork', '749737', 'c0c955', '4a712f', 'dc881b'],
    Aulne: [0.57, 0.156, 'fork', '497e40', '83b454', '286150', '799046'],
    Meleze: [0.87, 0.171, 'spire', '83b54b', 'bed950', '568d4b', 'eeb336'],
    PinMaritime: [0.67, 0.24, 'table', '255749', '588452', '315e46', '365d42'],
    Cypres: [0.84, 0.084, 'spire', '285444', '467a42', '295a3e', '3a623c'],
    Olivier: [0.44, 0.202, 'fork', '698564', 'a3b381', '788e66', '8a935d'],
    Noyer: [0.64, 0.248, 'dome', '5e8a34', 'a0c550', '43782f', 'ac8626'],
    Prunier: [0.48, 0.174, 'fan', 'e6bac4', 'fff4ea', '6a9939', 'd77127'],
    Poirier: [0.56, 0.158, 'dome', 'e6e9a4', 'fff9e0', '86ab36', 'cf7b24'],
    Ancetre: [0.96, 0.52, 'fork', '4d7832', '9bb039', '47722d', 'b4511e'],
  }
  const evergreen35 = /Cedre|PinMaritime|Cypres|Olivier|Bambou/
  const larch35 = []
  function timber35(put, a, b, ra, rb, color = '654632', n = 5) {
    let start = new T.Vector3(...a),
      end = new T.Vector3(...b)
    const log = new T.CylinderGeometry(
      rb,
      ra,
      start.distanceTo(end),
      n,
      1,
      true,
    )
    log.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        end.clone().sub(start).normalize(),
      ),
    )
    start.lerp(end, 0.5)
    put(log, color, start.x, start.y, start.z)
  }
  for (const [type, [h, r, kind, dark, pale]] of Object.entries(woods35))
    for (const far of [false]) {
      const name = 'Bois35' + type + (far ? '#far' : ''),
        pine = kind === 'table',
        giant = type === 'Ancetre',
        lean = pine ? 0.137 : type === 'Olivier' ? 0.07 : 0.021
      model(name, (box, cyl, roof, put) => {
        const limb = (a, b, u, v) =>
          timber35(put, a, b, u, v, '654632', far ? 4 : 6)
        const base = giant
          ? 0.094
          : type === 'Olivier'
            ? 0.046
            : r * 0.095 + 0.009
        let fork = h * (pine ? 0.624 : giant ? 0.345 : 0.39)
        limb(
          [0, -0.013, 0],
          [lean * 0.75, fork * 0.62, 0],
          base * 1.23,
          base * 0.83,
        )
        limb(
          [lean * 0.75, fork * 0.62, 0],
          [lean, fork, 0.01],
          base * 0.86,
          base * 0.71,
        )
        if (giant || type === 'Olivier')
          for (let j = 0; j < 6; j++) {
            let a = 2.4 * j
            limb(
              [0, 0.146, 0],
              [base * 2.35 * cos(a), 0.019, base * 2.35 * sin(a)],
              base * 0.65,
              base * 0.21,
            )
          }
        if (kind === 'spire') {
          limb([lean, fork, 0.01], [0, h, 0], 0.017, 0.003)
          if (type === 'Meleze') {
            for (let i = 0; i < (far ? 6 : 15); i++) {
              let a = i * 2.4,
                f = i / (far ? 6 : 15),
                y = h * (0.34 + 0.57 * f),
                w = (1 - f * 0.67) * r
              limb(
                [lean * (1 - f), y, 0],
                [w * cos(a), y + 0.025, w * sin(a)],
                0.008,
                0.002,
              )
            }
            for (let j = 0; j < 5; j++) {
              let f = j / 5,
                w = r * (1 - 0.82 * f),
                y = h * (0.36 + 0.134 * j)
              const cap = new T.ConeGeometry(
                w,
                0.23 - 0.033 * f,
                far ? 5 : 8,
                1,
              )
              cap.rotateY(j * 2.4)
              put(
                cap,
                j % 2 ? pale : dark,
                0.016 * (1 - f),
                y + 0.049,
                0,
                0.068 * sin(j),
                0,
                0.085 * cos(j),
              )
            }
          } else
            for (let i = 0; i < 4; i++) {
              let g = new T.IcosahedronGeometry(1),
                w = r * (1 - i * 0.167)
              g.scale(w, 0.175, w * 0.92)
              put(
                g,
                i % 2 ? dark : pale,
                lean * (1 - i * 0.33),
                h * (0.355 + 0.159 * i),
                0,
              )
            }
          return
        }
        const n = giant ? 11 : far ? 5 : 7
        for (let i = 0; i < n; i++) {
          let a = 2.4 * i + (giant ? 0.37 : 0.11),
            f = i / (n - 1),
            d = r * (i === n - 1 ? 0 : 0.55 + 0.21 * sin(i * 3.48))
          let x = lean + d * cos(a),
            z = d * sin(a)
          let y =
            h *
            ((pine ? 0.875 : 0.625) +
              (pine ? 0.05 : 0.1) * sin(2.07 * i) +
              f * (pine ? 0.042 : kind === 'dome' ? 0.246 : 0.144))
          let w = r * (0.54 + 0.12 * cos(i * 3.7)),
            ry = pine
              ? w * 0.48
              : kind === 'dome'
                ? h * 0.218
                : w * (kind === 'fan' ? 1.04 : 0.82)
          if (!far || giant || pine) {
            let elbow = [
              lean + (x - lean) * 0.73,
              fork + (y - fork) * 0.43,
              z * 0.39,
            ]
            limb([lean, fork, 0.01], elbow, base * 0.59, base * 0.36)
            limb(elbow, [x, y, z], base * 0.38, base * 0.11)
          } else if (i === 0)
            limb([lean, fork, 0.01], [lean, y + 0.049, 0], base * 0.77, 0.009)
          let g = far
            ? new T.IcosahedronGeometry(1)
            : new T.DodecahedronGeometry(1)
          g.scale(w, ry, w * (0.78 + 0.22 * sin(i)))
          put(
            g,
            i % 3 === 0 || i === n - 1 ? pale : dark,
            x,
            y,
            z,
            0.14 * sin(i),
            a,
            0.16 * cos(i),
          )
          if (!far && giant) {
            const small = new T.IcosahedronGeometry(1)
            small.scale(w * 0.73, ry * 0.76, w * 0.82)
            put(small, i % 2 ? dark : pale, x * 1.29, y - 0.06, z * 1.29)
          }
        }
      })
      if (type === 'Meleze') {
        const pos = lib[name].attributes.position
        larch35.push({ name, pos, base: pos.array.slice() })
      }
    }
  function atelier310(n, b, c, put, w, h, pitch, tiles) {
    const idx = [
      'Longere',
      'Colombages',
      'Pecheur',
      'Alpage',
      'Brique',
      'Chalet-01',
      'Chalet-02',
      'Chalet-03',
      'Auberge',
      'Hydro',
    ].indexOf(n)
    const blue = [
      '678358',
      '556a75',
      '338489',
      '568079',
      '76a298',
      '67523d',
      '8c4e33',
      '4c7782',
      '486d62',
      '985132',
    ][idx]
    shutterPaint311[n] = blue
    const pale = 'ffebbc',
      coal = '37291e',
      oak = '805334',
      light = 'cb9660',
      height = h + w * pitch * 0.5
    // Assise enterrée, moellons et marches offrant un seuil au niveau du chemin.
    b('756351', 0, 0.012, 0, w + 0.011, 0.115, 0.229)
    for (let s of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        b(
          ['b7a283', 'a89178', 'd4be98', '968675'][(j + idx) % 4],
          s * (w * 0.5 + 0.007),
          0.066 - (j % 2) * 0.012,
          (j - 1.5) * 0.056,
          0.012,
          0.034,
          0.054,
        )
      }
      for (let x of [-0.29, 0.29]) {
        let u = x * w
        b(pale, u, 0.102, s * 0.132, 0.065, 0.008, 0.02)
        b('392b22', u, 0.138, s * 0.132, 0.034, 0.004, 0.004)
        if (s < 0) b(blue, u - x * 0.113, 0.138, s * 0.129, 0.018, 0.056, 0.009)
        if (s < 0) b(blue, u + x * 0.115, 0.138, s * 0.129, 0.018, 0.056, 0.009)
      }
      if (h > 0.218) {
        b('f8d69c', 0, 0.207, s * 0.129, 0.136, 0.01, 0.024)
        for (let x of [-0.034, 0.034])
          b('603928', x, 0.239, s * 0.131, 0.005, 0.046, 0.006)
      }
      // Bardage et colombages sur les côtés.
      for (let z of [-0.1, 0.1])
        b(
          timber,
          s * (w * 0.5 + 0.002),
          (h + 0.083) * 0.5,
          z,
          0.014,
          h - 0.078,
          0.017,
        )
      if (h > 0.216) {
        b(timber, s * (w * 0.5 + 0.002), 0.19, 0, 0.016, 0.017, 0.222)
        b(timber, s * (w * 0.5 + 0.002), h - 0.015, 0, 0.015, 0.017, 0.222)
        b(blue, s * (w * 0.5 + 0.008), 0.229, -0.027, 0.012, 0.061, 0.085)
        b('f2b363', s * (w * 0.5 + 0.015), 0.227, -0.026, 0.006, 0.039, 0.037)
        b(oak, s * (w * 0.5 + 0.02), 0.227, -0.026, 0.004, 0.04, 0.004)
      }
    }
    b('bda587', 0, 0.035, 0.149, 0.108, 0.042, 0.062)
    b('907e68', 0, 0.018, 0.187, 0.134, 0.034, 0.036)
    b(coal, 0, 0.116, 0.13, 0.076, 0.133, 0.019)
    for (let j = -1; j < 2; j++)
      b(
        j === 0 ? '92603a' : 'a66a3f',
        j * 0.018,
        0.113,
        0.141,
        0.017,
        0.116,
        0.009,
      )
    for (let y of [0.071, 0.145]) b('61412d', 0, y, 0.147, 0.055, 0.009, 0.006)
    b('ecc078', 0.019, 0.103, 0.151, 0.009, 0.011, 0.008)
    b(pale, 0, 0.176, 0.14, 0.093, 0.013, 0.024)
    for (let i = 0; i < 8; i++) {
      const t = (i - 3.5) * 0.041
      b(tiles[i % 3], 0, height + 0.035 + 0.002 * sin(i), t, 0.043, 0.018, 0.04)
    }
    const shade = tiles[1]
    // Lucarne orientée vers le versant opposé à la cheminée.
    if ([1, 4, 5, 6, 8].includes(idx)) {
      let x = -w * 0.33,
        y = h + w * pitch * 0.213
      b('ead4aa', x + 0.019, y, 0.028, 0.097, 0.077, 0.081)
      b(timber, x - 0.031, y, 0.028, 0.012, 0.067, 0.067)
      b('f7b252', x - 0.039, y, 0.028, 0.006, 0.045, 0.044)
      b(timber, x - 0.043, y, 0.028, 0.005, 0.049, 0.006)
      for (let s of [-1, 1])
        put(
          new T.BoxGeometry(0.128, 0.016, 0.073),
          shade,
          x + 0.017,
          y + 0.051,
          0.028 + s * 0.028,
          s * 0.61,
          0,
          0,
        )
    }
    if (n === 'Pecheur' || n === 'Chalet-03' || n === 'Longere') {
      for (let s of [-1, 1]) b(oak, s * 0.077, 0.105, 0.165, 0.009, 0.147, 0.01)
      put(
        new T.BoxGeometry(0.191, 0.013, 0.084),
        tiles[1],
        0,
        0.187,
        0.154,
        0.29,
        0,
        0,
      )
    }
    if (n === 'Auberge' || n === 'Alpage') {
      b(light, 0, 0.236, 0.205, w + 0.047, 0.01, 0.018)
      for (let s of [-1, 1])
        b(oak, s * (w * 0.5 + 0.007), 0.111, 0.196, 0.016, 0.191, 0.016)
    }
    if (n === 'Auberge') {
      // Chope et mousse peintes sur l'enseigne.
      b('39685b', -0.134, 0.149, 0.259, 0.074, 0.071, 0.008)
      b('ffb335', -0.137, 0.146, 0.265, 0.032, 0.039, 0.006)
      b('ffefc2', -0.137, 0.168, 0.266, 0.039, 0.01, 0.007)
      put(
        new T.TorusGeometry(0.012, 0.003, 4, 8),
        'ffe6ac',
        -0.121,
        0.148,
        0.266,
      )
      b(oak, 0.15, 0.197, 0.224, 0.015, 0.016, 0.17)
      b('513b2b', 0.15, 0.151, 0.269, 0.032, 0.063, 0.029)
      b('ffd267', 0.15, 0.153, 0.269, 0.038, 0.041, 0.035)
    }
    // Le bois est empilé derrière la maison, à l'abri sous le débord de toit.
    if (idx % 3 !== 2) {
      for (let j = 0; j < 7; j++) {
        const x = ((j % 4) - 1.5 + (j > 3 ? 0.5 : 0)) * 0.033,
          y = 0.042 + 0.028 * floor(j / 4)
        put(
          new T.CylinderGeometry(0.016, 0.016, 0.052, 6),
          j % 2 ? '986435' : '714129',
          x,
          y,
          -0.149,
          PI / 2,
        )
        put(
          new T.CylinderGeometry(0.012, 0.012, 0.005, 6),
          'dbac70',
          x,
          y,
          -0.177,
          PI / 2,
        )
      }
    }
  }
  function cottage(n, wall, tiles, w, h, pitch) {
    widths310[n] = w
    flues[n] = [w * 0.26, h + w * pitch * 0.6175 + 0.032, -0.062]
    model(n, (b, c, r, put) => {
      const z = 0.109,
        rise = w * pitch * 0.5,
        len = Math.hypot(w * 0.5, rise),
        a = Math.atan(pitch)
      atelier310(n, b, c, put, w, h, pitch, tiles)
      b(stoneTint, 0, 0.048, 0, w + 0.01, 0.099, 0.228)
      b(wall, 0, (h + 0.075) / 2, 0, w, h - 0.075, 0.216)
      for (let s of [-1, 1]) {
        let shape = new T.Shape()
        shape.moveTo(-w / 2, 0)
        shape.lineTo(w / 2, 0)
        shape.lineTo(0, rise)
        shape.closePath()
        put(new T.ShapeGeometry(shape), wall, 0, h, s * z)
        for (let k of [-1, 1]) {
          b(
            timber,
            k * (w / 2 - 0.009),
            (h + 0.07) / 2,
            s * z,
            0.018,
            h - 0.063,
            0.014,
          )
          b(
            timber,
            (k * w) / 4,
            h + rise * 0.5,
            s * (z + 0.009),
            len,
            0.014,
            0.017,
            -k * a,
          )
        }
        b(timber, 0, h, s * (z + 0.006), w, 0.017, 0.017)
        b(timber, 0, h + rise * 0.48, s * (z + 0.011), 0.016, rise, 0.013)
        for (let j = 0; j < 5; j++)
          b(
            j % 2 ? 'b4997c' : '887464',
            (j - 2) * w * 0.19,
            0.055 + (j % 2) * 0.012,
            s * 0.116,
            w * 0.168,
            0.026,
            0.008,
          )
        for (let k of [-1, 1]) {
          let x = k * w * 0.29
          b(timber, x, 0.137, s * 0.117, 0.047, 0.061, 0.012)
          b('f7b252', x, 0.138, s * 0.125, 0.032, 0.044, 0.006)
          b(timber, x, 0.138, s * 0.13, 0.005, 0.046, 0.006)
          if (s < 0 || n === 'Hydro')
            b(
              n === 'Pecheur' ? '4a7768' : '75432e',
              x + k * 0.034,
              0.137,
              s * 0.122,
              0.019,
              0.058,
              0.009,
            )
        }
        if (s === -1) {
          b(timber, 0, 0.135, -0.117, 0.051, 0.056, 0.012)
          b('f7b252', 0, 0.135, -0.126, 0.034, 0.039, 0.006)
          b(timber, 0, 0.135, -0.13, 0.005, 0.046, 0.006)
        }
        b('6b4028', s * w * 0.5, 0.135, 0.017, 0.016, 0.063, 0.052)
        b('f2b363', s * (w * 0.5 + 0.009), 0.135, 0.018, 0.006, 0.042, 0.032)
        if (h > 0.218) {
          b(timber, 0, 0.19, s * 0.116, w, 0.017, 0.018)
          for (let k of [-1, 1]) {
            b(
              timber,
              k * w * 0.31,
              0.239,
              s * 0.116,
              0.012,
              0.123,
              0.012,
              k * 0.74,
            )
            b(timber, k * 0.034, 0.236, s * 0.116, 0.044, 0.056, 0.013)
            b('edaa58', k * 0.034, 0.236, s * 0.125, 0.03, 0.042, 0.005)
          }
        }
        let e = len + 0.047
        b(
          timber,
          s * e * 0.5 * cos(a),
          h + rise - e * 0.5 * sin(a),
          0,
          e + 0.013,
          0.018,
          0.298,
          -s * a,
        )
        for (let j = 0; j < 6; j++) {
          let t = ((j + 0.5) / 6) * e
          for (let q = 0; q < 7; q++) {
            let start = max(0, (q - (j % 2) * 0.5) / 6),
              end = min(1, (q + 1 - (j % 2) * 0.5) / 6)
            if (start >= end) continue
            const shade =
              tiles[(q * 7 + j + floor(rnd(q, j) * 4)) % tiles.length]
            b(
              shade,
              s * (t * cos(a) + 0.008),
              h + rise - t * sin(a) + 0.012 + 0.002 * rnd(q, j + 37),
              0.308 * ((start + end) * 0.5 - 0.5),
              e / 6 + 0.005,
              0.022,
              0.308 * (end - start) - 0.001,
              -s * a,
            )
          }
        }
      }
      b(tiles[0], 0, h + rise + 0.016, 0, 0.04, 0.034, 0.318)
      b(
        '84503a',
        w * 0.26,
        h + rise * 0.79,
        -0.062,
        0.043,
        rise * 0.89 + 0.048,
        0.052,
      )
      b(
        '643d30',
        w * 0.26,
        h + rise * 1.235 + 0.021,
        -0.062,
        0.055,
        0.023,
        0.063,
      )
      if (n === 'Alpage' || n === 'Auberge') {
        b(timber, 0, 0.181, 0.158, w + 0.036, 0.018, 0.103)
        b('875134', 0, 0.228, 0.199, w + 0.03, 0.016, 0.013)
        for (let j = -4; j <= 4; j++)
          b(timber, j * w * 0.12, 0.201, 0.198, 0.011, 0.048, 0.012)
      }
      if (n === 'Auberge') {
        b(timber, -0.134, 0.197, 0.193, 0.018, 0.018, 0.168)
        b('5c3122', -0.134, 0.149, 0.246, 0.086, 0.084, 0.013)
        b(honey, -0.134, 0.149, 0.255, 0.045, 0.045, 0.008, 0.78)
      }
    })
  }
  const clay = ['af4c31', 'ce6841', 'c15737'],
    shingle = ['714831', 'a76941', '8f5a37'],
    strawRoof = ['d19b54', 'e5b46b', 'cca453'],
    grey = ['485867', '6b7c88', '5a6975']
  cottage('Longere', 'dbc89e', strawRoof, 0.34, 0.18, 0.82)
  cottage('Colombages', 'f2d7a1', clay, 0.248, 0.29, 1.08)
  cottage('Pecheur', 'dbcfab', grey, 0.225, 0.181, 1.17)
  cottage('Alpage', 'a4673f', shingle, 0.26, 0.282, 0.77)
  cottage('Brique', 'c58459', grey, 0.244, 0.234, 0.94)
  cottage('Chalet-01', chalk, clay, 0.252, 0.183, 1)
  cottage('Chalet-02', 'd8ba8d', shingle, 0.265, 0.255, 1.03)
  cottage('Chalet-03', 'e5c290', strawRoof, 0.215, 0.178, 1.2)
  cottage('Auberge', 'f2d6a4', clay, 0.286, 0.28, 1.03)

  model('Tour', (b, c) => {
    c(stoneTint, 0.276, 0.161, 0.205, 0.59, 8)
    c('736957', 0.56, 0.189, 0.185, 0.054, 8)
    for (let j = 0; j < 8; j++) {
      let a = (j * PI) / 4
      b(
        'b8a588',
        0.158 * sin(a),
        0.624,
        0.158 * cos(a),
        0.068,
        0.091,
        0.065,
        0,
        a,
      )
      b(glass, 0.178 * sin(a), 0.414, 0.178 * cos(a), 0.032, 0.094, 0.018, 0, a)
    }
  })
  model('Ruines', (b) => {
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < [5, 4, 1, 1, 3, 2][j]; i++)
        b(
          (i + j) % 2 ? '8d8571' : 'aa9a7c',
          j * 0.071 - 0.18,
          i * 0.063 + 0.025,
          0,
          0.069,
          0.061,
          0.095,
        )
    for (let j = 0; j < 5; j++)
      b('847965', -0.17, 0.04, j * 0.067, 0.087, 0.124, 0.063)
  })
  model('Moulin', (b, c) => {
    c('efc88e', 0.27, 0.138, 0.222, 0.56)
    c('80462e', 0.54, 0.173, 0.173, 0.066)
    c(brick, 0.664, 0.012, 0.215, 0.21)
    b(oak, 0, 0.102, 0.213, 0.082, 0.177, 0.024)
    b(glass, 0.073, 0.333, 0.16, 0.042, 0.059, 0.02)
  })
  model('Ailes', (b, c) => {
    for (let j = 0; j < 4; j++) {
      let a = 0.56 + (j * PI) / 2
      b(oak, 0.21 * cos(a), 0.21 * sin(a), 0, 0.446, 0.024, 0.021, a)
      b(
        'fff3c8',
        0.294 * cos(a) - 0.043 * sin(a),
        0.294 * sin(a) + 0.043 * cos(a),
        0.006,
        0.279,
        0.079,
        0.014,
        a,
      )
      for (let i = 0; i < 4; i++) {
        let d = 0.17 + i * 0.085
        b(
          'ad7848',
          d * cos(a) - 0.04 * sin(a),
          d * sin(a) + 0.04 * cos(a),
          0.018,
          0.009,
          0.091,
          0.012,
          a,
        )
      }
    }
    b(oak, 0, 0, 0.01, 0.082, 0.082, 0.095)
  })
  countryside((name, fn) => model(name, fn, true), rnd, timber35, oak)
  return (library = lib)
}
