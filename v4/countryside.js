// Cent Saisons 2, src/main.js @ 8f01250. MIT, Feux de Brume contributors 2026.
// See assets/cent-saisons.txt. Reuse the procedural shapes with Ringfall's batches.
import * as T from 'three'
const { cos, sin, PI, sqrt } = Math
export function countryside(model, rnd, timber35, oak) {
  function shape37(
    put,
    col,
    x,
    y,
    z,
    w,
    h,
    d,
    yaw = 0,
    tilt = 0,
    detail = false,
  ) {
    const g = detail
      ? new T.DodecahedronGeometry(1)
      : new T.IcosahedronGeometry(1)
    g.scale(w, h, d)
    put(g, col, x, y, z, 0, yaw, tilt)
  }
  const flowerColours = ['fffbea', 'ffcb21', 'ff5265', 'a690ff', '689bff']
  for (let [n, color] of flowerColours.entries()) {
    model('Bouquet' + n, (b, c, r, put) => {
      for (let j = 0; j < 5; j++) {
        let a = 2.4 * j,
          l = 0.047 * sqrt(j),
          x = l * cos(a),
          z = l * sin(a),
          h = 0.046 + 0.036 * rnd(j, n + 70)
        c('568f3e', h * 0.43, 0.0036, 0.005, h, 3, x, z)
        let flower = new T.CylinderGeometry(0.029, 0.013, 0.024, 6)
        put(
          flower,
          j === 4 && n !== 0 ? 'fff3d4' : color,
          x,
          h,
          z,
          0.28 * cos(a),
          a,
          0.25 * sin(a),
        )
        if (j < 3)
          c(
            n === 1 ? 'ec8d27' : 'ffcf46',
            h + 0.014,
            0.011,
            0.014,
            0.009,
            5,
            x,
            z,
          )
      }
    })
  }
  model('Souche35', (box, cyl, roof, put) => {
    cyl('62412d', 0.079, 0.062, 0.083, 0.15, 8)
    cyl('cf9252', 0.156, 0.057, 0.058, 0.008, 8)
    cyl('ac6b38', 0.161, 0.031, 0.031, 0.004, 7)
    for (let j = 0; j < 5; j++)
      timber35(
        put,
        [0, 0.081, 0],
        [0.122 * cos(j * 2.4), 0.012, 0.122 * sin(j * 2.4)],
        0.032,
        0.012,
      )
  })
  model('Tronc35', (box, cyl, roof, put) => {
    timber35(
      put,
      [-0.264, 0.062, 0],
      [0.265, 0.058, 0],
      0.062,
      0.047,
      '674134',
      8,
    )
    for (let j of [-1, 1])
      put(
        new T.CylinderGeometry(0.047 - j * 0.007, 0.047 - j * 0.007, 0.009, 8),
        'e5b775',
        0.264 * j,
        0.059,
        0,
        0,
        0,
        1.571,
      )
    for (let j = 0; j < 4; j++) {
      const g = new T.IcosahedronGeometry(1)
      g.scale(0.073, 0.021, 0.047)
      put(g, '7a9c3d', 0.088 * j - 0.19, 0.113, 0.011 * sin(j * 3))
    }
    timber35(put, [0.048, 0.079, 0], [0.102, 0.177, -0.06], 0.025, 0.013)
  })
  model('Bruyere35', (box, cyl, roof, put) => {
    for (let j = 0; j < 7; j++) {
      let g = new T.OctahedronGeometry(1)
      g.scale(0.026, 0.07 + 0.026 * cos(j), 0.029)
      put(
        g,
        j % 3 === 1 ? '825084' : j % 3 ? 'b46694' : '657b39',
        0.064 * cos(j * 2.4),
        0.073,
        0.058 * sin(j * 2.4),
        0.25,
        j * 2.4,
      )
    }
  })
  model('Cagette36', (b, c, r, put) => {
    b('ae7040', 0, 0.038, 0, 0.142, 0.066, 0.094)
    for (const s of [-1, 1])
      for (let i = 0; i < 2; i++)
        b('e1a755', 0, 0.032 + i * 0.038, s * 0.05, 0.15, 0.018, 0.01)
    for (let i = 0; i < 7; i++)
      put(
        new T.IcosahedronGeometry(0.022, 0),
        i % 2 ? '794878' : '96587a',
        0.046 * cos(i * 2.4),
        0.077,
        0.024 * sin(i * 2.4),
      )
  })
  model('Botte36', (b, c, r, put) => {
    put(
      new T.CylinderGeometry(0.087, 0.087, 0.134, 12),
      'dba348',
      0,
      0.089,
      0,
      0,
      0,
      PI / 2,
    )
    for (let s of [-1, 1])
      put(
        new T.CylinderGeometry(0.089, 0.089, 0.009, 12),
        '986b2e',
        s * 0.036,
        0.089,
        0,
        0,
        0,
        PI / 2,
      )
  })
  model('Charrette36', (b, c, roof, put) => {
    for (let i = 0; i < 5; i++)
      b(
        i % 2 ? '986137' : 'c68746',
        0,
        0.092,
        0.043 * (i - 2),
        0.296,
        0.023,
        0.04,
      )
    for (let j of [-1, 1]) {
      b('66452d', 0.085, 0.068, 0.071 * j, 0.59, 0.018, 0.018)
      for (let i = 0; i < 2; i++)
        b('ba8048', 0, 0.115 + i * 0.037, 0.108 * j, 0.298, 0.03, 0.013)
      for (let x of [-0.126, 0.126])
        b('76452b', x, 0.138, 0.108 * j, 0.012, 0.104, 0.018)
      let z = 0.128 * j
      put(new T.TorusGeometry(0.077, 0.012, 4, 11), '493325', -0.026, 0.078, z)
      for (let i = 0; i < 4; i++)
        b('9e6637', -0.026, 0.078, z, 0.152, 0.012, 0.014, i * 0.7854)
      put(
        new T.CylinderGeometry(0.02, 0.02, 0.042, 6),
        'dea76b',
        -0.026,
        0.078,
        z,
        PI / 2,
      )
      b('755032', 0.139, 0.053, 0.073 * j, 0.021, 0.095, 0.019)
    }
    for (let i = 0; i < 3; i++) {
      const g = new T.IcosahedronGeometry(1)
      g.scale(0.054, 0.073, 0.065)
      put(
        g,
        i % 2 ? 'ebc37a' : 'e0aa5d',
        -0.084 + i * 0.088,
        0.147,
        0.029 * sin(i * 3.8),
      )
      c(
        '8c5a37',
        0.209,
        0.011,
        0.014,
        0.018,
        6,
        -0.084 + i * 0.088,
        0.029 * sin(i * 3.8),
      )
    }
  })

  model('Jardin', (b, c, r, put) => {
    b('704427', 0, 0.002, 0, 0.25, 0.033, 0.165)
    for (let s of [-1, 1]) {
      b('926038', 0, 0.015, s * 0.081, 0.264, 0.039, 0.01)
      b('bc8452', s * 0.127, 0.015, 0, 0.01, 0.039, 0.164)
    }
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) {
        const x = (i - 2) * 0.049,
          z = (j - 1) * 0.05
        if (i === 2) {
          b('855333', x, 0.067, z, 0.005, 0.112, 0.006)
          shape37(put, '728638', x, 0.071, z, 0.023, 0.042, 0.026, j)
        }
        for (let k = 0; k < 3; k++) {
          let a = k * 2.09
          shape37(
            put,
            i === 2
              ? 'dc4629'
              : ['87a341', '9fb23e', '598640', '8abb47'][(i + j) & 3],
            x + 0.012 * cos(a),
            i === 2 ? 0.077 : 0.035,
            z + 0.012 * sin(a),
            0.012,
            0.013 + 0.01 * rnd(i, j),
            0.016,
            a,
            0.32,
          )
        }
      }
  })
  model('Banc310', (b, c, r, put) => {
    for (let s of [-1, 1]) {
      b('5c3a2a', s * 0.076, 0.024, 0.021, 0.015, 0.069, 0.014)
      b('5c3a2a', s * 0.076, 0.051, -0.02, 0.015, 0.125, 0.014)
      b('ad6d39', 0, 0.056, 0.005 + s * 0.016, 0.219, 0.009, 0.029)
      b('9c643f', 0, 0.093 + s * 0.013, -0.016, 0.218, 0.019, 0.009)
    }
    for (let s of [-1, 1]) {
      c('b45832', 0.033, 0.037, 0.026, 0.067, 7, 0.145 * s, 0)
      c('d08750', 0.063, 0.041, 0.039, 0.015, 7, 0.145 * s, 0)
      for (let i = 0; i < 7; i++) {
        let x = 0.145 * s + 0.025 * cos(i * 2.4),
          z = 0.025 * sin(i * 2.4)
        shape37(
          put,
          i % 2 ? '71963c' : '638136',
          x,
          0.083,
          z,
          0.024,
          0.031,
          0.023,
          i,
        )
        if (i % 2)
          shape37(
            put,
            s === 1 ? 'ffa432' : 'f3a998',
            x,
            0.11,
            z,
            0.016,
            0.018,
            0.016,
          )
      }
    }
  })
  model('Tonneaux310', (b, c, r, put) => {
    for (let j = 0; j < 2; j++) {
      const x = (j - 0.5) * 0.084,
        h = j ? 0.111 : 0.084
      c('955934', h * 0.23, 0.041, 0.033, 0.56 * h, 10, x, 0)
      c('b3733b', h * 0.75, 0.034, 0.041, 0.5 * h, 10, x, 0)
      for (let v of [0.18, 0.81])
        c('544943', v * h, 0.04, 0.04, 0.009, 10, x, 0)
      c('cb9255', h, 0.03, 0.03, 0.005, 10, x, 0)
    }
  })
  model('Puits', (b, c, r, put) => {
    c('7a6752', 0.04, 0.102, 0.107, 0.116, 12)
    c('31454b', 0.101, 0.077, 0.077, 0.009)
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6
      b(
        j % 2 ? 'dec69e' : 'c8ac89',
        0.093 * sin(a),
        0.105,
        0.093 * cos(a),
        0.048,
        0.025,
        0.033,
        0,
        a,
      )
    }
    for (let k of [-1, 1]) b(oak, k * 0.076, 0.157, 0, 0.016, 0.201, 0.02)
    put(
      new T.CylinderGeometry(0.015, 0.015, 0.213, 8),
      'a0663f',
      0,
      0.188,
      0,
      0,
      0,
      PI / 2,
    )
    b('dbbd82', 0, 0.146, 0.014, 0.006, 0.087, 0.006)
    r('9c4931', 0, 0.24, 0, 0.213, 0.171)
  })
  model('Fontaine', (b, c, r, put) => {
    c('8c8376', 0.018, 0.186, 0.201, 0.052, 16)
    c('aa9a81', 0.049, 0.168, 0.17, 0.052, 16)
    c('3c979b', 0.079, 0.152, 0.152, 0.014, 32)
    for (let j = 0; j < 16; j++) {
      const a = (j * PI) / 8
      b(
        ['e3ccb1', 'd3bd9e', 'c6b294'][j % 3],
        0.168 * sin(a),
        0.081,
        0.168 * cos(a),
        0.063,
        0.041,
        0.039,
        0,
        a,
      )
    }
    for (let [y, top, bot, h] of [
      [0.103, 0.051, 0.07, 0.029],
      [0.151, 0.03, 0.044, 0.08],
      [0.201, 0.048, 0.03, 0.036],
      [0.236, 0.091, 0.032, 0.046],
      [0.264, 0.096, 0.092, 0.017],
      [0.29, 0.018, 0.036, 0.047],
    ])
      c('d4c3a3', y, top, bot, h, 12)
    c('3994a8', 0.275, 0.088, 0.088, 0.008, 20)
    shape37(put, 'ba9346', 0, 0.319, 0, 0.027, 0.039, 0.027)
  })
  model('Massette37', (b, c, r, put) => {
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4,
        x = 0.07 * cos(a),
        z = 0.075 * sin(a),
        h = 0.14 + 0.095 * rnd(j, 64)
      const g = new T.OctahedronGeometry(1)
      g.scale(0.011, h * 0.62, 0.018)
      put(g, j % 2 ? '879e31' : '54752b', x, h * 0.5, z, 0, -a, -0.27)
      if (j % 3 === 0) {
        c('779044', h * 0.62, 0.004, 0.006, h * 1.28, 4, x, z)
        c('8c4928', h * 1.24, 0.012, 0.013, 0.067, 5, x, z)
      }
    }
  })
  model('Nenuphar37', (b, c, r, put) => {
    for (let j = 0; j < 5; j++) {
      let a = j * 2.4,
        d = j === 0 ? 0 : 0.067
      const g = new T.CylinderGeometry(
        0.038 + 0.014 * rnd(j, 55),
        0.038,
        0.004,
        8,
        1,
        false,
        0.36,
        5.75,
      )
      put(
        g,
        j % 2 ? '699e4f' : '538843',
        d * cos(a),
        0.004 + 0.001 * j,
        d * sin(a),
        0,
        a,
      )
    }
    for (let j = 0; j < 7; j++)
      shape37(
        put,
        j % 2 ? 'fff1eb' : 'ffbbcd',
        0.019 * cos(j * 2.4),
        0.021,
        0.019 * sin(j * 2.4),
        0.02,
        0.022,
        0.011,
        -j * 2.4,
        -0.54,
      )
    c('ffb84c', 0.037, 0.012, 0.012, 0.014, 6)
  })
  model('Menhir37', (b, c, r, put) => {
    const g = new T.DodecahedronGeometry(1)
    g.scale(0.157, 0.402, 0.138)
    put(g, '878679', 0, 0.272, 0, 0.03, 0.49, 0.09)
    shape37(put, 'a2a27b', -0.028, 0.598, 0, 0.086, 0.062, 0.088)
    shape37(put, '666a4a', -0.063, 0.062, 0.095, 0.154, 0.087, 0.11)
  })
  model('Ruche37', (b, c, r, put) => {
    for (let s of [-1, 1]) b('76452a', s * 0.06, 0.047, 0, 0.022, 0.105, 0.106)
    for (let i = 0; i < 3; i++)
      b(
        i === 1 ? 'f8cd51' : 'd8a047',
        0,
        0.116 + i * 0.054,
        0,
        0.182,
        0.049,
        0.142,
      )
    b('463324', 0, 0.116, 0.073, 0.064, 0.017, 0.007)
    b('e9b86c', 0, 0.102, 0.091, 0.143, 0.014, 0.065)
    for (let s of [-1, 1])
      b('466c72', 0.052 * s, 0.295, 0, 0.131, 0.026, 0.197, -s * 0.44)
  })
  model('Grotte37', (b, c, r, put) => {
    b('302b27', 0, 0.029, 0, 0.83, 0.056, 0.68)
    shape37(put, '211f22', 0, 0.172, -0.119, 0.379, 0.319, 0.192, 0, 0, true)
    shape37(put, '13191e', 0, 0.135, 0.003, 0.302, 0.276, 0.106)
    for (let i = 0; i < 10; i++) {
      const a = (i / 9) * PI,
        x = 0.393 * cos(a),
        y = 0.06 + 0.435 * sin(a)
      const col = ['77766f', '8c897e', 'a39985', '6c6d63'][i % 4]
      shape37(put, col, x, y, 0.129, 0.175, 0.151, 0.25, i, 0.4 - a, true)
      shape37(put, '5f6157', x, y, -0.132, 0.19, 0.183, 0.19, i, a)
      if (i > 2 && i < 7)
        shape37(put, '819038', x, y + 0.127, 0.106, 0.151, 0.064, 0.169, i)
    }
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++)
        shape37(
          put,
          j % 2 ? '888477' : '63675b',
          s * (0.485 + 0.091 * j),
          0.116,
          0.121 - 0.104 * j,
          0.194,
          0.295 - j * 0.044,
          0.234,
          j,
          0.24 * s,
        )
    for (let i = 0; i < 5; i++)
      shape37(
        put,
        'aa9782',
        0.389 * cos(i * 4.2),
        0.049,
        0.366 + 0.065 * sin(i),
        0.053,
        0.033,
        0.037,
        i,
      )
  })

  // Adapted from spawn() in the same source. Bake each animal into a single
  // coloured mesh, in the local coordinates used for head motion.
  for (const sheep of [true, false]) {
    model(sheep ? 'Mouton' : 'Canard', (b, c, r, put) => {
      const y = sheep ? 0.97 : 0.32
      const part = (x, h, z, w, t, d, color) => {
        const g = new T.IcosahedronGeometry(1, 0)
        g.scale(w, t, d)
        put(g, color, x, h, z)
      }
      const head = (x, h, z, ...a) =>
        part(x + 0.84, h + y + (sheep ? 0.36 : 0.61), z, ...a)
      part(0, y, 0, 1, 0.62, 0.61, sheep ? 'fff8dc' : 'd6c6a9')
      head(0, 0, 0, 0.57, 0.55, 0.55, sheep ? '574439' : '145647')
      if (sheep) {
        for (let i = 0; i < 6; i++)
          part(
            0.62 * cos(2.4 * i),
            y + 0.235,
            0.322 * sin(i * 2.4),
            0.52,
            0.53,
            0.446,
            i % 2 ? 'f5ecd0' : 'fff9e6',
          )
        head(0.36, -0.17, 0, 0.314, 0.28, 0.35, '4a3c36')
      } else head(0.57, -0.09, 0, 0.39, 0.12, 0.19, 'ffab2d')
      for (const sign of [-1, 1]) {
        head(0.34, 0.09, sign * 0.406, 0.096, 0.105, 0.094, '171316')
        if (sheep) {
          head(-0.08, 0.24, 0.46 * sign, 0.14, 0.12, 0.258, '473331')
          for (const x of [-0.56, 0.56])
            part(x, y * 0.51, sign * 0.31, 0.149, y * 0.55, 0.148, '392b27')
        } else part(-0.12, y, 0.52 * sign, 0.55, 0.36, 0.16, '715445')
      }
    })
  }
}
