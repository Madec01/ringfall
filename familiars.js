// Alternate anatomies use the same six-joint miniature rig as the humanoids.
// The two claws occupy the arm pivots, a jaw or carapace the cloak pivot.
export function familiar({
  role,
  chest,
  node,
  bar,
  line,
  ell,
  loft,
  facet,
  jewel,
}) {
  const iron = 0x332935,
    brass = 0xa96532,
    light = 0xf3cb85,
    ebony = 0x100b1e,
    bone = 0xffebc3
  const sides = [-1, 1]
  const joint = (n, p, rot) => {
    const a = node(chest, p, rot)
    a.joint = n
    return a
  }
  const iris = (parent, x, y, z, r, color) => {
    ell(parent, ebony, [x, y, z], r * 1.25, r * 1.03, r * 0.52)
    ell(
      parent,
      color,
      [x, y, z + r * 0.28],
      r,
      r * 0.81,
      r * 0.49,
      undefined,
      12,
      1,
    )
    jewel(parent, ebony, [x, y, z + r * 0.78], r * 0.25, r * 0.78, r * 0.11)
    jewel(
      parent,
      bone,
      [x - r * 0.33, y + r * 0.25, z + r * 0.77],
      r * 0.14,
      r * 0.15,
      r * 0.08,
      1,
    )
  }
  if (role === 'Mimique') {
    const oak = 0x743121,
      gold = 0xc08436,
      gum = 0x811a34
    const lid = joint(2, [0, 1.12, -0.42], [-0.81, 0, 0])
    const lower = joint(5, [0, 0.82, 0])
    // Flared iron-bound casket, open from the top. Each band follows the lid's arch.
    for (const [part, z0, y, dir] of [
      [lower, 0, 0.24, -1],
      [lid, 0.42, 0, 1],
    ]) {
      loft(
        part,
        oak,
        [
          [y, 0.78, 0.49, z0],
          [y + dir * 0.28, 0.77, 0.48, z0],
          [y + dir * 0.45, 0.67, 0.4, z0],
          [y + dir * 0.51, 0.51, 0.29, z0],
          [y + dir * 0.51, 0, 0, z0],
        ],
        8,
      )
      ell(part, 0x390e21, [0, y, z0], 0.778, 0.106, 0.477)
      ell(part, ebony, [0, y - dir * 0.025, z0], 0.69, 0.105, 0.42)
      for (const x of [-0.54, 0, 0.54]) {
        const strip = [
          [x, y, z0 + 0.39],
          [x, y + dir * 0.26, z0 + 0.39],
          [x, y + dir * 0.47, z0 + 0.21],
          [x, y + dir * 0.51, z0 - 0.19],
          [x, y + dir * 0.25, z0 - 0.41],
          [x, y, z0 - 0.41],
        ]
        line(part, iron, strip, 0.077)
        for (const p of strip.slice(1, -1))
          ell(part, light, p, 0.087, 0.08, 0.08, undefined, 7)
      }
      for (const zz of [-0.45, 0.45]) {
        bar(part, gold, [-0.645, y, z0 + zz], [0.645, y, z0 + zz], 0.068)
        bar(
          part,
          brass,
          [-0.718, y + dir * 0.25, z0 + zz],
          [0.718, y + dir * 0.25, z0 + zz],
          0.031,
        )
      }
      for (let k = -5; k <= 5; k++) {
        const x = k * 0.115,
          z = z0 + 0.41 - x * x * 0.21
        const len = 0.21 + 0.065 * (k & 1) + (Math.abs(k) === 4 ? 0.15 : 0)
        bar(
          part,
          bone,
          [x, y, z],
          [x * 0.94, y - dir * len, z + 0.051],
          0.073,
          0.003,
          6,
        )
      }
      for (const s of sides) {
        line(
          part,
          light,
          [
            [s * 0.6, y, z0 + 0.45],
            [s * 0.78, y, z0 + 0.19],
            [s * 0.78, y, z0 - 0.19],
            [s * 0.6, y, z0 - 0.45],
          ],
          0.057,
        )
        for (const z of [-0.2, 0.02, 0.22])
          bar(
            part,
            bone,
            [s * 0.7, y, z0 + z],
            [s * 0.62, y - dir * 0.22, z0 + z],
            0.082,
            0,
          )
      }
    }
    ell(chest, 0x440820, [0, 1.24, -0.24], 0.63, 0.412, 0.322)
    const tongue = [
      [0, 1.21, -0.19],
      [0.04, 1.32, 0.37],
      [0.12, 1.265, 0.71],
      [0.26, 0.84, 0.891],
      [0.52, 0.748, 0.964],
      [0.686, 0.95, 1.08],
    ]
    for (let k = 1; k < tongue.length; k++)
      bar(
        chest,
        k < 3 ? gum : 0xd83052,
        tongue[k - 1],
        tongue[k],
        0.215 - k * 0.028,
        k === 5 ? 0 : 0.19 - k * 0.028,
        10,
      )
    for (const s of sides) {
      const limb = joint(s === 1 ? 3 : 4, [s * 0.57, 1.19, -0.12])
      bar(limb, iron, [0, 0, 0], [s * 0.54, 0.167, 0.006], 0.14, 0.097)
      bar(
        limb,
        gold,
        [s * 0.54, 0.167, 0.006],
        [s * 0.41, -0.36, 0.27],
        0.11,
        0.056,
      )
      for (let k = -1; k <= 1; k++) {
        const start = [s * 0.41, k * 0.08 - 0.36, 0.27],
          tip = [s * (0.55 + k * 0.11), k * 0.045 - 0.4, 0.51]
        bar(limb, light, start, tip, 0.074, 0.05)
        bar(limb, bone, tip, [s * (0.47 + k * 0.12), -0.35, 0.66], 0.05, 0)
      }
      for (const z of [-0.27, 0.125]) {
        const knee = [s * 0.74, 0.475, z],
          pad = [s * 0.44, 0.119, z + 0.1]
        bar(chest, iron, [s * 0.378, 0.66, z], knee, 0.112, 0.14)
        bar(chest, gold, knee, pad, 0.11, 0.056)
        ell(chest, brass, pad, 0.146, 0.11, 0.165)
      }
    }
    jewel(lid, light, [0, 0.245, 0.91], 0.322, 0.36, 0.076)
    iris(lid, 0, 0.239, 1.016, 0.237, 0xffac20)
    return
  }
  const shell = 0x20434b,
    green = 0x73c98b,
    flesh = 0x671844,
    acid = 0xbdff36
  const head = joint(2, [0, 1.49, 0.18], [-0.59, 0, 0])
  const back = joint(5, [0, 1.44, -0.13])
  for (let k = 0; k < 6; k++) {
    const r = 0.21 + Math.sin(k * 0.59) * 0.17
    const y = 0.42 + k * 0.193
    ell(chest, flesh, [0, y, -0.089], r, 0.208, r * 0.94)
    ell(
      chest,
      k & 1 ? shell : 0x305a59,
      [0, y + 0.021, -0.11],
      r * 1.07,
      0.15,
      r * 1.08,
    )
    jewel(chest, acid, [0, y, 0.975 * r - 0.067], 0.055, 0.083, 0.051, 1)
  }
  for (const s of sides) {
    // Doubled, faceted elytra with a sickle-shaped arm beyond each.
    for (let k = 0; k < 2; k++) {
      const x = 0.91 - k * 0.28
      const pts = [
        [s * 0.09, 0.03, -0.12],
        [s * x, 0.74 + k * 0.29, -0.45],
        [s * (x + 0.035), 0.09, -0.41],
        [s * 0.36, -0.62, -0.23],
      ]
      facet(back, k ? 0x487860 : shell, pts, [s * 0.48, 0.18, -0.086])
      line(back, green, pts.slice(0, 3), 0.028)
      for (let j = 1; j <= 3; j++)
        bar(
          back,
          acid,
          [s * (0.35 + 0.105 * j), 0.18 + 0.1 * j, -0.23],
          [s * (0.36 + 0.105 * j), 0.26 + 0.1 * j, -0.23],
          0.021,
          0.001,
          5,
          1,
        )
    }
    for (let k = 0; k < 3; k++) {
      const c = [s * 0.27, 0.54 + 0.21 * k, 0.018],
        a = [s * (0.63 + 0.166 * k), 0.62 + k * 0.19, 0.28 * (k - 1)],
        b = [s * (0.58 + 0.16 * k), 0.1 + 0.113 * k, 0.51 * (k - 1)]
      bar(chest, green, c, a, 0.051, 0.094)
      bar(chest, shell, a, b, 0.124, 0.02)
      bar(chest, bone, b, [s * 0.48, 0, 0.39 * (k - 1)], 0.04, 0)
    }
    const arm = joint(s === 1 ? 3 : 4, [s * 0.318, 1.348, 0.141])
    const elbow = [s * 0.69, 0.32, 0.11],
      claw = [s * 0.546, -0.194, 0.519]
    bar(arm, shell, [0, 0, 0], elbow, 0.101, 0.196)
    bar(arm, green, elbow, claw, 0.172, 0.095)
    facet(
      arm,
      bone,
      [
        claw,
        [s * 0.43, 0.136, 0.66],
        [s * 0.04, 0.314, 0.75],
        [s * 0.306, 0.079, 0.735],
      ],
      [s * 0.322, 0.022, 0.78],
    )
    for (let k = 0; k < 3; k++)
      bar(
        arm,
        acid,
        [s * 0.4, 0.116 - k * 0.095, 0.631],
        [s * 0.191, 0.14 - k * 0.1, 0.69],
        0.033,
        0,
        6,
        1,
      )
    const feeler = [
      [s * 0.144, 0.18, -0.08],
      [s * 0.25, 0.56, -0.1],
      [s * 0.4, 0.82, 0.16],
      [s * 0.48, 0.86, 0.27],
    ]
    line(head, green, feeler, 0.025)
    jewel(head, acid, feeler[3], 0.038, 0.052, 0.04, 1)
    bar(
      head,
      bone,
      [s * 0.212, -0.113, 0.21],
      [s * 0.029, -0.452, 0.312],
      0.094,
      0,
    )
  }
  ell(head, shell, [0, 0, 0], 0.41, 0.347, 0.314)
  iris(head, 0, 0, 0.264, 0.198, acid)
}
