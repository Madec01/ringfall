import { fusion } from './fusion94.js'
import { tagName } from './techniques.js'
import { astrolabe } from './astrolabe.js'
import { emblem } from './emblems.js'
import { affinityBonus } from './magic.js'
import { orrery } from './orrery.js'
import { windowAtlas } from './cards.js'
import * as T from 'three'
import {
  body,
  mechanism,
  paint,
  flat,
  trim,
  disc,
  sector,
  gradient,
} from '../wheel.js'
import { cards, effective } from './engine.js'

const step = Math.PI / 4,
  outer = 4.5,
  inner = 1.69
const shades = {
  attack: '#451f16',
  guard: '#122e49',
  heal: '#10372d',
  move: '#391f4c',
  skip: '#2a253a',
}
function borders(c) {
  const gold = gradient(c.createLinearGradient(-5, -4, 5, 4), [
    '#61371e',
    '#ffe29b',
    '#96603c',
    '#f7d79a',
    '#583020',
    '#de9d5a',
  ])
  c.lineJoin = 'round'
  // Darken glass around the perimeter and leave a glint inside each bevel.
  c.fillStyle = gradient(c.createRadialGradient(0, 0, inner, 0, 0, outer), [
    '#180d20aa',
    '#180d2000',
    '#180d2000',
    '#180d2000',
    '#180d2035',
  ])
  c.fillRect(-outer, -outer, 2 * outer, 2 * outer)
  for (let i = 0; i < 8; i++) {
    sector(c, inner + 0.06, outer - 0.09, 0.376)
    c.strokeStyle = '#120b0b'
    c.lineWidth = 0.11
    c.stroke()
    c.strokeStyle = gold
    c.lineWidth = 0.048
    c.stroke()
    sector(c, inner + 0.128, outer - 0.157, 0.35)
    c.strokeStyle = '#ffdda47c'
    c.lineWidth = 0.013
    c.stroke()
    // Clipped corners in darkened brass. Ivory lines catch the outside light.
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      c.beginPath()
      c.moveTo(1.59, -4.04)
      c.lineTo(1.31, -3.39)
      c.lineTo(1.245, -3.85)
      c.lineTo(0.855, -4.219)
      c.closePath()
      c.fillStyle = gold
      c.fill()
      c.strokeStyle = '#422119'
      c.lineWidth = 0.027
      c.stroke()
      disc(c, 1.386, -3.92, 0.109, '#4e331f')
      disc(c, 1.363, -3.938, 0.076, '#f5cb89')
      disc(c, 1.38, -3.918, 0.051, '#193d45')
      c.restore()
    }
    c.rotate(step / 2)
    for (let r of [2.05, 3.98, 4.35]) {
      disc(c, 0, -r, 0.092, '#1c0c14')
      disc(c, 0, -r, 0.069, gold)
      disc(c, -0.016, -r - 0.021, 0.026, '#fff2c2')
    }
    c.rotate(step / 2)
  }
  trim(c, inner, 0.125)
  trim(c, outer - 0.012, 0.079)
}
// Eight upright action plaques are typeset together on a single texture.
// Their numbers and their illustrations travel around the bronze sockets.
function badges(ids, spent, rune, s) {
  return paint(1024, 512, (c) => {
    c.translate(-512, -512)
    ids.forEach((id, i) => {
      const card = effective(s, id),
        asleep = spent.includes(id) || id === s.mute,
        engraved =
          id === s.chaos ||
          id === s.twin ||
          id === rune ||
          s.marks?.includes(id)
      const active = id === s.ids[s.units[0].slot]
      const occupant = s.units.findIndex((u) => u.hp && s.ids[u.slot] === id)
      const assisted = s.assistance !== 'expert'
      const linked = active && assisted && s.synergy && !asleep
      const { name, ink, path, rule } = emblem(
        card,
        active && card.kind === 'attack' ? s.testElement : null,
      )
      const shade = shades[card.kind]
      const caption = card.kind === 'attack'
      c.save()
      c.translate(256 * (i % 4) + 128, 256 * Math.floor(i / 4) + 128)
      c.beginPath()
      if (asleep) {
        c.beginPath()
        c.moveTo(-82, -43)
        c.lineTo(-51, -79)
        c.lineTo(-69, -94)
        c.lineTo(-10, -124)
        c.moveTo(5, 42)
        c.lineTo(39, 77)
        c.lineTo(82, 81)
        c.lineTo(50, 127)
        c.moveTo(39, 77)
        c.lineTo(-28, 106)
        c.strokeStyle = '#100c1e'
        c.lineWidth = 10
        c.stroke()
        c.lineWidth = 3
        c.strokeStyle = '#bdacf4'
        c.stroke()
        c.beginPath()
      }
      const h = caption ? 88 : 62
      c.moveTo(-92, -h)
      for (const [x, y] of [
        [92, -h],
        [113, -h + 21],
        [113, h - 21],
        [92, h],
        [-92, h],
        [-113, h - 21],
        [-113, -h + 21],
      ])
        c.lineTo(x, y)
      c.closePath()
      c.fillStyle = gradient(c.createLinearGradient(0, -h, 0, h), [
        asleep ? '#262334' : engraved ? '#92411c' : shade,
        '#100d16',
        '#0d0a11',
      ])
      c.shadowBlur = 14
      c.shadowColor = '#08040d'
      c.shadowOffsetY = 6
      c.fill()
      c.shadowBlur = c.shadowOffsetY = 0
      c.strokeStyle = '#150c11'
      c.lineWidth = 11
      c.stroke()
      c.strokeStyle = gradient(c.createLinearGradient(-110, 0, 110, 15), [
        '#be8151',
        '#fff1bb',
        '#91603d',
        '#fdd490',
      ])
      const holo = s.holo?.includes(id)
      if (holo)
        c.strokeStyle = gradient(c.createLinearGradient(-110, 0, 110, 15), [
          '#7defff',
          '#e77dff',
          '#ffefa0',
          '#91ffbf',
        ])
      if (!holo)
        c.strokeStyle =
          occupant < 0 ? '#ac8c63' : active ? '#70fff3' : '#ffb975'
      if (asleep) c.strokeStyle = '#877f9e'
      if (engraved) c.strokeStyle = '#ffde57'
      const bonus =
        assisted && s.magic && s.aim && !asleep
          ? affinityBonus(
              {
                ...s,
                ids: s.ids.map((v, k) => (k === s.units[0].slot ? id : v)),
              },
              s.aim,
              active ? s.spell : null,
            )
          : 0
      if (bonus) c.strokeStyle = bonus > 0 ? '#64ffe3' : '#ff846f'
      if (linked) c.strokeStyle = '#adfff7'
      c.lineWidth = linked
        ? 11
        : engraved || holo || bonus
          ? 8
          : occupant < 0
            ? 3
            : 6
      c.stroke()
      c.textAlign = 'center'
      if (caption) {
        c.fillStyle = asleep ? '#d8cdec' : '#fff4d8'
        c.font = 'bold 58px sans-serif'
        c.fillText(
          id === s.mute
            ? 'Éclipse'
            : s.twin === id
              ? '×2'
              : s.testElement && id === s.ids[s.units[0].slot]
                ? s.testElement
                : tagName(s, name),
          0,
          74,
          201,
        )
      }
      if (s.crystal) {
        const owner = s.crystal.origins[id] ?? 2
        c.save()
        c.translate(0, -h)
        c.fillStyle = ['#7bfff1', '#ff9678', '#ffe399'][owner]
        c.strokeStyle = '#190f15'
        c.lineWidth = 5
        c.beginPath()
        if (owner === 0) c.arc(0, 0, 14, 0, Math.PI * 2)
        if (owner === 1) {
          c.moveTo(0, -17)
          c.lineTo(18, 13)
          c.lineTo(-18, 13)
          c.closePath()
        }
        if (owner === 2) c.rect(-13, -13, 26, 26)
        c.fill()
        c.stroke()
        c.restore()
      }
      if (caption) c.translate(0, -29)
      c.save()
      c.translate(-56, 0)
      disc(c, 0, 0, 55, asleep ? '#2a2538' : '#100e1a')
      if (!asleep) {
        disc(c, 0, 0, 52, ink + '30')
        c.beginPath()
        c.arc(0, 0, 51, 0, Math.PI * 2)
        c.lineWidth = 2.7
        c.strokeStyle = ink + '8c'
        c.stroke()
      }
      c.scale(card.steps < 0 ? -4.25 : 4.25, 4.25)
      c.translate(-12, -12)
      const icon = new Path2D(path)
      c.strokeStyle = '#100b14'
      c.lineWidth = 1.5
      c.lineJoin = 'round'
      c.stroke(icon)
      c.fillStyle = asleep
        ? '#aaa1bc'
        : gradient(c.createLinearGradient(0, 1, 7, 23), ['#fffbed', ink, ink])
      c.fill(icon, rule)
      c.restore()
      if (asleep) {
        c.translate(54, 0)
        c.fillStyle = '#efe5ff'
        c.fill(
          new Path2D(
            'M-29 -37H29V-29H24 Q24 -8 6 0 Q24 8 24 29H29V37H-29V29H-24 Q-24 8 -6 0 Q-24 -8 -24 -29H-29Z M-17 -29H17Q17 -10 0 -4Q-17 -10 -17 -29 M-17 29Q-17 10 0 4 Q17 10 17 29Z',
          ),
          'evenodd',
        )
        c.fill(new Path2D('M-13 29L0 15L13 29Z M-12 -21L0 -7L12 -21Z'))
        c.restore()
        return
      }
      c.fillStyle = bonus > 0 ? '#92fff0' : bonus < 0 ? '#ffa28f' : '#fffbec'
      c.font = 'bold 108px sans-serif'
      c.textAlign = 'center'
      c.fillText(
        active && s.magic && s.power != null
          ? s.power
          : engraved
            ? card.value
            : card.value || Math.abs(card.steps || 0) || '–',
        52,
        38,
        100,
      )
      c.restore()
    })
  })
}
function marker(c) {
  const h = step / 2
  sector(c, inner + 0.05, outer - 0.04, h - 0.014)
  c.strokeStyle = '#fff9dc'
  c.shadowColor = '#ffffcd'
  c.shadowBlur = 12
  c.lineWidth = 0.074
  c.stroke()
  c.shadowBlur = 0
  // A faceted compass point marks the card controlled by a miniature.
  const sides = [
    [0, -4.81],
    [0.32, -4.57],
    [0, -4.16],
    [-0.32, -4.57],
  ]
  sides.forEach(([x, y], i) => {
    c.beginPath()
    c.moveTo(0, -4.55)
    c.lineTo(x, y)
    c.lineTo(...sides[(i + 1) % 4])
    c.fillStyle = ['#a1a1a1', '#d5d5d5', '#fafafa', '#fff'][i]
    c.fill()
  })
  c.beginPath()
  sides.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y))
  c.closePath()
  c.strokeStyle = '#432838'
  c.lineWidth = 0.036
  c.stroke()
  disc(c, 0, -4.55, 0.085, '#452134')
  disc(c, 0, -4.55, 0.053, '#fff')
}
// Make an atlas only for the eight current cards. Keep source sheets in
// memory across edits so reordering or changing a card needs no HTTP request.
function cardArt(invalidate) {
  const map = paint(1024, 512, () => {})
  const ctx = map.image.getContext('2d')
  ctx.resetTransform()
  const sheets = new Map()
  let keys = []
  function draw(i) {
    const id = cards[keys[i]].art
    const raw = id >= 60 ? id + 4 : id
    const n = Math.floor(raw / 16),
      square = raw % 16
    const x = (i % 4) * 256,
      y = Math.floor(i / 4) * 256
    const img = sheets.get(n)
    if (!img?.naturalWidth) {
      ctx.fillStyle = '#272435'
      ctx.fillRect(x, y, 256, 256)
      if (!img) {
        const sheet = new Image()
        sheets.set(n, sheet)
        sheet.onload = () => {
          for (let j = 0; j < 8; j++) {
            const u = cards[keys[j]].art
            if (Math.floor((u >= 60 ? u + 4 : u) / 16) === n) draw(j)
          }
          map.needsUpdate = true
          invalidate()
        }
        sheet.src = windowAtlas(n)
      }
      return
    }
    const w = img.naturalWidth / 4.6,
      h = img.naturalHeight / 4.6
    const sy = n
      ? Math.floor(square / 4) * 1.15 + 0.075
      : [0.054, 1.1484, 2.2464, 3.4416][Math.floor(square / 4)]
    ctx.drawImage(
      img,
      ((square % 4) * 1.15 + 0.075) * w,
      sy * h,
      w,
      h,
      x,
      y,
      256,
      256,
    )
  }
  return {
    map,
    fill(ids) {
      keys = ids.slice()
      for (let i = 0; i < 8; i++) draw(i)
      map.needsUpdate = true
    },
  }
}
export function plates(invalidate) {
  const group = new T.Group(),
    rotor = new T.Group(),
    core = new T.Group()
  const brass = new T.MeshStandardMaterial({
    color: 0xb48055,
    metalness: 0.27,
    roughness: 0.62,
    emissive: 0x130804,
  })
  body(group, brass)
  group.add(rotor, core)
  core.scale.setScalar(1.64)
  core.position.y = 0.045
  const spin = mechanism(core, brass)
  const jewels = orrery(core, rotor)
  const center = astrolabe(group, core)
  flat(
    group,
    0,
    inner,
    0.008,
    paint(512, inner, (c) => {
      disc(c, 0, 0, inner, '#100b15')
      for (let i = 0; i < 112; i++) {
        c.fillStyle = '#835b42'
        c.fillRect(-0.01, -1.62, 0.02, i % 7 ? 0.091 : 0.34)
        c.rotate(Math.PI / 56)
      }
      trim(c, 1.48, 0.04)
      trim(c, 0.85, 0.042)
    }),
  )
  flat(
    rotor,
    inner - 0.12,
    outer + 0.06,
    0.245,
    paint(1024, outer + 0.06, borders),
    { transparent: true, depthWrite: false },
  )
  // Raised chamfered sockets cast as one batch. The edge under each
  // illustration moves independently during activation.
  const path = new T.Shape()
  path.absarc(
    0,
    0,
    outer - 0.055,
    Math.PI / 2 - 0.371,
    Math.PI / 2 + 0.371,
    false,
  )
  path.absarc(
    0,
    0,
    inner + 0.035,
    Math.PI / 2 + 0.371,
    Math.PI / 2 - 0.371,
    true,
  )
  path.closePath()
  const mounts = new T.InstancedMesh(
    new T.ExtrudeGeometry(path, {
      depth: 0.155,
      curveSegments: 18,
      bevelSegments: 2,
      bevelThickness: 0.045,
      bevelSize: 0.038,
    }).rotateX(-Math.PI / 2),
    brass,
    8,
  )
  rotor.add(mounts)
  const socket = new T.Object3D()
  const art = cardArt(invalidate)
  const artGeo = new T.BufferGeometry(),
    labelGeo = new T.BufferGeometry()
  const shape = new T.RingGeometry(
    inner + 0.081,
    outer - 0.111,
    24,
    1,
    Math.PI / 2 - 0.355,
    0.71,
  )
  const vertices = shape.attributes.position
  const fixed = [],
    faces = [],
    tints = [],
    order = [],
    coords = []
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < vertices.count; j++) {
      const x = vertices.getX(j),
        z = -vertices.getY(j)
      const [a, b] = rotate(x, z, i * step)
      fixed.push(a, 0.211, b)
      const lum = j < 25 ? 0.52 : 1.15
      tints.push(lum, lum, lum)
    }
    for (const idx of shape.index.array) faces.push(idx + i * vertices.count)
    const f = i * 4,
      u = (i % 4) / 4,
      v = 1 - Math.floor(i / 4) / 4
    order.push(f, f + 1, f + 2, f, f + 2, f + 3)
    coords.push(u, v - 0.25, u + 0.25, v - 0.25, u + 0.25, v, u, v)
  }
  artGeo.setIndex(faces)
  artGeo.setAttribute('position', new T.Float32BufferAttribute(fixed, 3))
  artGeo.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
  const uv = new T.BufferAttribute(new Float32Array((fixed.length * 2) / 3), 2)
  artGeo.setAttribute('uv', uv)
  const numbers = new T.BufferAttribute(new Float32Array(8 * 12), 3)
  labelGeo.setIndex(order)
  labelGeo.setAttribute('position', numbers)
  labelGeo.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
  const panel = new T.Mesh(
    artGeo,
    new T.MeshBasicMaterial({ map: art.map, vertexColors: true }),
  )
  const labels = new T.Mesh(
    labelGeo,
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false }),
  )
  rotor.add(panel)
  group.add(labels)
  labels.frustumCulled = false
  labels.renderOrder = 3
  const attention = paint(1024, 4.85, marker)
  const pointers = [0x88faff, 0xff995d, 0xff995d, 0xff995d, 0xffeb82].map(
    (color) => {
      const m = flat(group, inner - 0.12, 4.85, 0.254, attention, {
        transparent: true,
        depthWrite: false,
        color,
      })
      m.renderOrder = 2
      m.visible = false
      return m
    },
  )
  function rotate(x, z, theta) {
    return [
      x * Math.cos(theta) - z * Math.sin(theta),
      x * Math.sin(theta) + z * Math.cos(theta),
    ]
  }
  let lastAngle,
    lastLift = 0
  let owners = null
  let landing = -2000,
    wasLanding = false
  function orient(angle, actor, lift, birth) {
    if (lastAngle === angle && !lift && !lastLift && !wasLanding && birth >= 1)
      return
    wasLanding = birth < 1
    lastLift = lift
    lastAngle = angle
    labels.visible = birth >= 0.94
    rotor.rotation.y = -angle
    for (let i = 0; i < 8; i++) {
      const theta = i * step + angle
      const owner = owners?.[original[i]]
      const delay = i * 0.052
      const wave = Math.max(0, Math.min(1, (birth - delay) * 1.62))
      // Each mount travels down its own radial rail, keeping the crystal clear.
      const settling = Math.sin(wave * Math.PI)
      const radial =
        (owner === 2 ? 3.1 : 2.25) * (1 - wave) ** 2 + 0.14 * settling
      const dx = radial * Math.sin(i * step),
        dz = -radial * Math.cos(i * step)
      const up =
        (actor === ((i + target) & 7) ? lift * 0.49 : 0) +
        (owner === 2 ? 3 : 1.15) * (1 - wave) ** 2 +
        0.36 * settling
      socket.rotation.y = -i * step
      socket.position.set(dx, up, dz)
      socket.updateMatrix()
      mounts.setMatrixAt(i, socket.matrix)
      const ux = ((i % 4) + 0.5) / 4,
        uy = 1 - (Math.floor(i / 4) + 0.5) / 4
      const s = Math.sin(theta),
        c = Math.cos(theta)
      for (let j = 0; j < vertices.count; j++) {
        const x = vertices.getX(j),
          z = 3.22 - vertices.getY(j)
        const k = i * vertices.count + j
        artGeo.attributes.position.setXYZ(
          k,
          fixed[k * 3] + dx,
          0.211 + up,
          fixed[k * 3 + 2] + dz,
        )
        uv.setXY(
          i * vertices.count + j,
          ux + (c * x - s * z) / 15,
          uy - (s * x + c * z) / 15,
        )
      }
      const radius = 3.04 - 0.19 * Math.max(0, -c) ** 10
      const x = s * radius,
        z = -c * radius
      numbers.setXYZ(4 * i, x - 1.102, 0.278 + up, z + 1.2)
      numbers.setXYZ(4 * i + 1, x + 1.102, 0.278 + up, z + 1.2)
      numbers.setXYZ(4 * i + 2, x + 1.102, 0.278 + up, z - 1.2)
      numbers.setXYZ(4 * i + 3, x - 1.102, 0.278 + up, z - 1.2)
    }
    mounts.instanceMatrix.needsUpdate =
      artGeo.attributes.position.needsUpdate =
      uv.needsUpdate =
      numbers.needsUpdate =
        true
  }
  let inactive = null,
    original = [],
    target = 0,
    from = 0,
    start = 0
  let previous = [],
    awaken = -1e4,
    reactivated = -1
  const glow = flat(
    rotor,
    inner,
    outer,
    0.68,
    paint(512, outer, (c) => {
      sector(c, inner + 0.09, outer - 0.06, 0.352)
      c.fillStyle = gradient(c.createRadialGradient(0, 0, inner, 0, 0, outer), [
        '#ffffffaa',
        '#ffffff25',
        '#ffffffa1',
      ])
      c.fill()
      c.strokeStyle = '#fff'
      c.lineWidth = 0.11
      c.stroke()
    }),
    { blending: T.AdditiveBlending, transparent: true, depthWrite: false },
  )
  glow.visible = false
  function focus(slot) {
    const ring = pointers[4]
    ring.visible = slot >= 0
    ring.rotation.z = -slot * step
  }
  function show(s, delta, reduced) {
    owners = s.crystal?.origins
    jewels.show(s)
    center.show(s, reduced)
    const now = performance.now()
    if (
      !original.length ||
      !s.ids.every((id, i) => id === original[(i - target - delta) & 7])
    ) {
      original = s.ids.slice()
      art.fill(original)
      inactive = null
      target = from = 0
      start = -1000
    } else if (delta) {
      target += delta
      from = lastAngle ?? 0
      start = reduced ? -1000 : now
    }
    if (!reduced && inactive !== null) {
      const restored = previous.find((id) => !s.spent?.includes(id))
      if (restored != null) {
        reactivated = original.indexOf(restored)
        awaken = now
      }
    }
    previous = s.spent || []
    const signature =
      [
        s.assistance,
        JSON.stringify(s.crystal?.origins),
        s.synergy,
        s.units.map((u) => (u.hp ? s.ids[u.slot] : '')).join('.'),
        s.mute,
        s.twin,
        s.chaos,
        s.testElement,
      ].join(':') +
      '/' +
      previous.join(',') +
      '/' +
      s.rune +
      '/' +
      s.trip +
      '/' +
      s.marks +
      '/' +
      s.holo +
      '/' +
      s.cardLevels +
      '/' +
      [
        s.aim,
        s.power,
        s.spell,
        s.units[0].slot,
        s.ids[s.units[0].slot],
        s.units[s.aim]?.name,
        s.units[s.aim]?.slot,
      ].join(':')
    if (signature !== inactive) {
      inactive = signature
      labels.material.map?.dispose()
      labels.material.map = badges(original, previous, s.rune, s)
      labels.material.needsUpdate = true
      const color = artGeo.attributes.color
      original.forEach((id, i) => {
        const asleep = s.spent?.includes(id) || id === s.mute
        for (let j = 0; j < vertices.count; j++) {
          const v = i * vertices.count + j
          const t = tints[3 * v]
          if (asleep) color.setXYZ(v, t * 0.14, t * 0.16, t * 0.26)
          else color.setXYZ(v, t, t, t)
        }
      })
      color.needsUpdate = true
    }
    pointers[0].material.color.setHex(
      s.synergy && s.assistance !== 'expert' ? 0x71ffbb : 0x88faff,
    )
    pointers.slice(0, 4).forEach((m, i) => {
      m.visible = !!s.units[i]?.hp
      if (m.visible) m.rotation.z = -step * s.units[i].slot
    })
  }
  let joining,
    wasJoining = false
  const layers = new T.Group()
  layers.add(group)
  let span94 = 820
  function assemble(duration, merge) {
    if (merge) {
      if (!joining) {
        joining = fusion(brass, mounts, panel, shape)
        layers.add(joining.group)
      }
      start = landing = -10000
      from = target * step
      return
    }
    span94 = duration * 0.72
    start = performance.now()
    landing = start
    from = (target - 2) * step
  }
  function tick(ms, reduced, entry, actor, lift, color) {
    const t = reduced ? 0 : ms * 0.001
    const age = reduced
      ? 1
      : Math.max(
          0,
          Math.min(1, (ms - start) / (start === landing ? span94 : 345)),
        )
    const offset = (1 - age) ** 2 * (1 - 1.67 * age)
    const angle = target * step + (from - target * step) * offset
    orient(
      angle,
      actor,
      lift,
      reduced ? 1 : Math.max(0, (ms - landing) / span94),
    )
    const wake =
      reduced || reactivated < 0 ? 0 : Math.max(0, 1 - (ms - awaken) / 520)
    glow.visible = !!(lift || wake)
    if (glow.visible) {
      glow.rotation.z = -step * (lift ? actor - target : reactivated)
      glow.material.opacity = lift || wake
      if (lift) glow.material.color.copy(color)
      else glow.material.color.setHex(0x43fada)
    }
    spin(t, angle)
    center.tick(ms, reduced, Math.max(entry, lift))
    jewels.tick(t, angle, Math.max(entry, lift))
    pointers.forEach(
      (p, i) =>
        (p.material.opacity =
          0.85 + 0.1 * Math.sin(t * 4 + i) + 0.1 * (1 - age)),
    )
    core.position.y = 0.08 + entry * 0.3 + 0.024 * Math.sin(t * 2)
    return angle
  }
  return {
    layers,
    group,
    join(u) {
      if (u >= 1 && !wasJoining) return
      wasJoining = u < 1
      joining?.frame(u, original, owners, target)
      group.visible = u > 0.36
      group.scale.setScalar(T.MathUtils.smoothstep(u, 0.36, 0.56))
      if (u < 0.91) labels.visible = false
      else if (joining) labels.visible = true
    },
    show,
    tick,
    assemble,
    settle94() {
      landing = -1e4
      start = -2e4
      from = target * step
    },
    focus,
    split: (s, duration) => center.show(s, false, duration),
  }
}
