import { visibleRings } from './events.js'
import { spinBoard } from './boards.js'
import * as T from 'three'
import { wheel } from './wheel.js'
import { figure, disposeFigure, updateFigure } from './figures.js'

const colors = [0xffce85, 0xff6e29, 0x44ffdb, 0x99deff, 0xdf91ff, 0xffbd48]
const places = [
  [0, 6.85],
  [-4.14, -3.64],
  [4.14, -3.64],
]
const stance = [-0.32, 0.45, -0.5]

// Reuse a small set of silhouettes across impacts, even during a chain.
function impact(scene, seats = places) {
  const group = new T.Group()
  scene.add(group)
  const material = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
  })
  function shape(geo) {
    const m = new T.Mesh(geo, material)
    group.add(m)
    return m
  }
  const halo = shape(new T.RingGeometry(0.9, 1, 40))
  const arc = shape(new T.TorusGeometry(0.96, 0.052, 5, 40, 3.56))
  const dome = shape(new T.IcosahedronGeometry(1.13, 1))
  dome.material = material.clone()
  dome.material.wireframe = true
  const cross = shape(new T.BoxGeometry(0.72, 0.17, 0.17))
  const upright = shape(new T.BoxGeometry(0.17, 0.72, 0.17))
  const shards = new T.InstancedMesh(
    new T.OctahedronGeometry(0.155),
    material,
    14,
  )
  const particle = new T.Object3D()
  group.add(shards)
  return (e, p, c) => {
    group.visible =
      !!e && !!seats[e.target] && p > 0.26 && p < 1 && e.action !== 'Vide'
    if (!group.visible) return
    const [x, z] = seats[e.target]
    const q = (p - 0.26) / 0.74
    const hit = Math.max(0, (p - 0.42) / 0.58)
    const heal = e.action === 'Soin',
      guard = e.action === 'Bouclier'
    const ice = e.element === 'Glace',
      stone = e.element === 'Terre'
    group.position.set(x, 0.28, z)
    material.color.copy(c)
    material.opacity = Math.sin(Math.sqrt(q) * Math.PI)
    dome.visible = guard
    dome.material.color.copy(c)
    dome.material.opacity = material.opacity * 0.52
    dome.position.y = 0.6
    dome.rotation.y = q * 1.4
    halo.visible = p > 0.42
    halo.rotation.x = -Math.PI / 2
    halo.position.y = heal ? 2 * hit : 0.12
    halo.scale.setScalar(0.28 + Math.sqrt(hit) * (guard ? 1 : 1.57))
    cross.visible = upright.visible = heal
    cross.position.y = upright.position.y = 1 + 2.2 * q
    cross.rotation.x = upright.rotation.x = -0.78
    arc.visible = (e.action === 'Épée' || e.action === 'Marteau') && p > 0.36
    arc.position.y = 1.2
    arc.rotation.set(
      e.action === 'Marteau' ? -0.17 : -0.72,
      e.actor ? -0.55 : 0.55,
      4 * q + (e.target === 2 ? 2 : 0),
    )
    arc.scale.set(1.48, 1.08, 1)
    shards.visible = hit > 0 && !guard
    if (!shards.visible) return
    for (let i = 0; i < shards.count; i++) {
      const a = i * 2.4,
        r = (0.45 + hit * 1.14) * (i % 2 ? 1.25 : 0.9)
      const h =
        heal || e.element === 'Feu' ? 2.8 * hit : 3.2 * hit - 4.8 * hit * hit
      particle.position.set(
        Math.cos(a) * r,
        0.75 + h + 0.27 * (i % 3),
        Math.sin(a) * r,
      )
      particle.rotation.set(ice ? 0.2 : hit * 6, a, ice ? -0.4 : hit * 5)
      particle.scale
        .set(stone ? 1 : 0.45, ice ? 2.8 : 1.16, stone ? 1 : 0.49)
        .multiplyScalar(1 - hit * 0.78)
      particle.updateMatrix()
      shards.setMatrixAt(i, particle.matrix)
    }
    shards.instanceMatrix.needsUpdate = true
  }
}

const unit = (x) => Math.max(0, Math.min(1, x))
const smooth = (a, b, t) => {
  const u = unit((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
const impulse = (a, b, c, t) => smooth(a, b, t) * (1 - smooth(b, c, t))

// Shared, camera-independent contact shadows and an engraved summoning seal.
// The shadow stays on the floor when its miniature jumps.
function pedestals(scene) {
  function sheet(draw) {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const ctx = c.getContext('2d')
    ctx.translate(128, 128)
    draw(ctx)
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    return tex
  }
  const shade = sheet((c) => {
    const g = c.createRadialGradient(0, 0, 15, 0, 0, 127)
    g.addColorStop(0, '#030108f0')
    g.addColorStop(0.46, '#030108ce')
    g.addColorStop(1, '#03010800')
    c.fillStyle = g
    c.fillRect(-128, -128, 256, 256)
  })
  const seal = sheet((c) => {
    c.lineWidth = 2
    c.strokeStyle = c.fillStyle = '#ffeca6'
    c.shadowBlur = 6
    c.shadowColor = '#ff921b'
    for (const r of [78, 98, 104]) {
      c.beginPath()
      c.arc(0, 0, r, 0, Math.PI * 2)
      c.stroke()
    }
    for (let i = 0; i < 32; i++) {
      c.rotate(Math.PI / 16)
      c.fillRect(-1, 81, 2, 14)
      if (i % 4) continue
      c.beginPath()
      c.moveTo(-6, 107)
      c.lineTo(0, 122)
      c.lineTo(6, 107)
      c.fill()
    }
  })
  const plane = new T.PlaneGeometry(3, 3)
  function decal(map, glow = false) {
    const m = new T.Mesh(
      plane,
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        blending: glow ? T.AdditiveBlending : T.NormalBlending,
      }),
    )
    m.rotation.x = -Math.PI / 2
    scene.add(m)
    return m
  }
  return places.map(([x, z]) => {
    const shadow = decal(shade),
      sigil = decal(seal, true)
    sigil.position.set(x, -0.205, z)
    return { x, z, shadow, sigil, pose: {} }
  })
}

// A small physical arrow in addition to the elemental trail.
function arrowFlight(scene) {
  const arrow = new T.Group()
  const shaft = new T.MeshBasicMaterial({ color: 0xffe6bc })
  const steel = new T.MeshBasicMaterial()
  function part(geometry, material, y) {
    const mesh = new T.Mesh(geometry, material)
    mesh.position.y = y
    arrow.add(mesh)
    return mesh
  }
  part(new T.CylinderGeometry(0.036, 0.036, 1.34, 6), shaft, 0)
  part(new T.ConeGeometry(0.184, 0.48, 4), steel, 0.82)
  part(new T.CylinderGeometry(0.035, 0.138, 0.37, 4), steel, -0.57)
  scene.add(arrow)
  const up = new T.Vector3(0, 1, 0),
    dir = new T.Vector3()
  return (e, p, color) => {
    arrow.visible = e?.action === 'Arc' && p >= 0.14 && p < 0.44
    if (!arrow.visible) return
    const [x, z] = places[e.actor],
      [u, v] = places[e.target]
    const q = (p - 0.14) / 0.3
    steel.color.copy(color)
    arrow.position.set(
      x + (u - x) * q,
      1.04 + 3.6 * q * (1 - q),
      z + (v - z) * q,
    )
    arrow.quaternion.setFromUnitVectors(
      up,
      dir.set(u - x, 3.6 * (1 - 2 * q), v - z).normalize(),
    )
  }
}

// The last sparks of a fallen piece spiral out of its seal. One instance
// buffer covers all casualties, including a simultaneous area attack.
function ashes(scene, seats = places) {
  const mesh = new T.InstancedMesh(
    new T.TetrahedronGeometry(0.104),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    seats.length * 22,
  )
  const ember = new T.Object3D()
  const tint = new T.Color()
  mesh.frustumCulled = false
  scene.add(mesh)
  return (e, p, alive) => {
    mesh.visible = false
    if (!e || p <= 0.46 || p >= 1) return
    const age = (p - 0.46) / 0.54
    let count = 0
    for (let i = 0; i < seats.length; i++) {
      if (!alive[i] || e.units[i].hp > 0) continue
      const [x, z] = seats[i]
      for (let j = 0; j < 22; j++) {
        const a = j * 2.39996 + age * 2.2,
          r = 0.11 + (0.82 * (j % 5)) / 5 + age * 0.64
        const rise = age * (1.9 + (j % 3) * 0.74)
        ember.position.set(
          x + Math.cos(a) * r,
          0.16 + (j % 6) * 0.25 + rise - age ** 2,
          z + Math.sin(a) * r,
        )
        ember.rotation.set(a, age * 8, age * 4)
        const scale = (1 - 0.6 * age) * (0.8 + 0.32 * Math.sin(j + age * 5))
        ember.scale.set(0.6 * scale, scale * 1.78, 0.78 * scale)
        ember.updateMatrix()
        mesh.setMatrixAt(count, ember.matrix)
        mesh.setColorAt(count, tint.setHex(j % 3 === 0 ? 0xff8231 : 0xffe6a3))
        count++
      }
    }
    if (!count) return
    mesh.visible = true
    mesh.count = count
    mesh.material.opacity = impulse(0, 0.29, 1, age)
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
  }
}

export function stage(canvas, options) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-7, 7, 7, -7, 0.1, 80)
  camera.position.set(0, 15, 10)
  camera.lookAt(0, 0, 0)
  const w = wheel()
  scene.add(w.group, new T.HemisphereLight(0xfff2ea, 0x927cba, 1.45))
  function sun(color, p, x, y, z) {
    const l = new T.DirectionalLight(color, p)
    l.position.set(x, y, z)
    scene.add(l)
    return l
  }
  const amber = sun(0xffdeac, 2.1, -5, 9, 3)
  const rim = sun(0x9abaff, 1.7, 3, 4, -6)
  const pieces = pedestals(scene),
    flight = arrowFlight(scene)
  const dust = new T.BufferGeometry(),
    dots = Array.from({ length: 190 }, () => [
      (Math.random() - 0.5) * 16,
      Math.random() * 5,
      (Math.random() - 0.5) * 18,
    ]).flat()
  dust.setAttribute('position', new T.Float32BufferAttribute(dots, 3))
  const stars = new T.Points(
    dust,
    new T.PointsMaterial({ size: 0.044, transparent: true, opacity: 0.7 }),
  )
  const light = new T.PointLight(0xffbb33, 0, 7)
  const core = new T.PointLight(0x68ffff, 3, 6)
  scene.add(light, stars, core)
  const pulse = impact(scene),
    scatter = ashes(scene)
  let dirty = true,
    last = 0,
    start = 0,
    event,
    duration = 1,
    alive = [true, true, true],
    size,
    board = 0,
    preview,
    selected,
    previous,
    entry = null,
    swapStart = null
  function render(ms) {
    requestAnimationFrame(render)
    if (
      document.hidden ||
      !canvas.clientWidth ||
      ms - last < (options.low ? 32 : 15)
    )
      return
    last = ms
    const n = Math.round(
      canvas.clientWidth * Math.min(devicePixelRatio, options.low ? 1 : 2),
    )
    if (!n || (options.reduced && !dirty && size === n)) return
    dirty = false
    if (size !== n) {
      renderer.setSize(n, n, false)
      size = n
    }
    const t = options.reduced ? 0 : ms / 1000,
      p = options.reduced ? 1 : unit((ms - start) / duration),
      motion = options.reduced ? 0 : 1
    stars.rotation.y = t * (board === 5 ? 0.09 : 0.035)
    stars.position.y = Math.sin(t * 0.52) * 0.5
    amber.intensity = 2.16 + 0.085 * Math.sin(t * 5) + 0.05 * Math.cos(t * 13)
    rim.intensity = 1.4 + 0.26 * Math.cos(t * 1.7)
    core.position.set(2 * Math.cos(t), 1.8, 2 * Math.sin(t))
    core.intensity = 3.8 + 1.7 * Math.sin(t * 3)
    pulse(event, p, light.color)
    flight(event, p, light.color)
    scatter(event, p, alive)
    const speed = options.fast ? 2 : 1
    if (options.reduced) entry = swapStart = null
    if (entry === true) entry = ms
    if (swapStart === true) swapStart = ms
    const elapsed = entry === null ? 2 : ((ms - entry) * speed) / 1000
    const exchange =
      swapStart === null ? 1 : smooth(0, 560, (ms - swapStart) * speed)
    if (exchange >= 1) swapStart = null
    if (elapsed > 1.5) entry = null
    const awaken = impulse(0.34, 0.8, 1.41, elapsed)
    core.intensity += awaken * 16
    light.intensity = 0
    // Tiny recoil of the astrolabe itself on the heaviest blows.
    const quake = event?.action === 'Marteau' ? impulse(0.4, 0.45, 0.65, p) : 0
    w.group.position.y = -0.095 * quake
    w.group.rotation.y = quake * 0.013 * Math.cos(62 * p)
    w.tick(t, options.reduced)
    pieces.forEach(({ m, x, z, shadow, sigil, pose }, i) => {
      if (!m) return
      const time = elapsed - [0.09, 0.34, 0.54][i]
      const entryProgress = smooth(0, 0.52, time)
      const arrival = 1 - entryProgress
      const death = event?.units[i]?.hp === 0 ? smooth(0.5, 0.985, p) : 0
      const size = alive[i] ? (1 - death) * smooth(-0.02, 0.16, time) : 0
      sigil.visible = alive[i] && time > -0.08 && time < 0.88
      if (sigil.visible) {
        sigil.rotation.z = (i === 1 ? -1 : 1) * time * 2.7
        sigil.material.opacity = impulse(-0.08, 0.32, 0.88, time)
        sigil.scale.setScalar(0.08 + 1.15 * smooth(-0.08, 0.56, time))
      }
      shadow.visible = m.visible = size > 0.001
      if (!m.visible) return
      const active = event?.actor === i && p < 1
      const weapon = active ? event.action : ''
      const heavy = weapon === 'Marteau',
        ranged = weapon === 'Arc'
      const melee = heavy || weapon === 'Épée'
      const wind = melee || ranged ? impulse(0, 0.205, 0.356, p) : 0
      const strike = melee || ranged ? impulse(0.196, 0.416, 0.93, p) : 0
      const harmed = event?.units[i]?.hp < previous?.[i]?.hp
      const damage = harmed ? impulse(0.418, 0.54, 0.91, p) : 0
      const absorbed =
        event?.target === i && event.units[i].shield < previous[i].shield
      const block =
        weapon === 'Bouclier'
          ? impulse(0.04, 0.39, 0.96, p)
          : absorbed
            ? impulse(0.23, 0.396, 0.8, p)
            : 0
      const heal = weapon === 'Soin' ? impulse(0.025, 0.43, 0.98, p) : 0
      const to = pieces[event?.target] || pieces[i]
      const recoil = damage + 0.33 * block
      const hop = melee
        ? impulse(0.15, 0.31, 0.52, p) * (heavy ? 0.83 : 0.44)
        : 0
      const leap = ranged
        ? -0.034 * wind
        : melee
          ? (heavy ? 0.194 : 0.158) * strike - 0.031 * wind
          : 0
      const swap = i ? Math.sin(exchange * Math.PI) : 0
      const turn = i === 1 ? -1 : 1
      const settling = impulse(0.49, 0.54, 0.69, time)
      const rise =
        arrival * 1.72 - 0.09 * settling + hop + heal * 0.25 + damage * 0.075
      const px =
        x +
        (to.x - x) * leap +
        recoil * x * 0.04 +
        arrival * x * 0.17 -
        (i ? 2 * x * (1 - exchange) : 0)
      const pz =
        z +
        (to.z - z) * leap +
        (i ? -1 : 1) * (0.36 * recoil + 0.54 * arrival) +
        swap * turn * 1.25
      shadow.position.set(px, -0.24, pz)
      shadow.material.opacity = size * (0.87 - 0.26 * rise)
      shadow.scale.setScalar(size * (1 + rise * 0.2))
      m.position.set(px, -0.22 + rise + swap * (i === 1 ? 0.92 : 0.08), pz)
      const breathing = 0.011 * Math.sin(t * 2.65 + i * 1.8) * motion
      m.scale.set(size, size * (1 + breathing - 0.036 * settling), size)
      m.rotation.x =
        (i ? 1 : -1) *
        (0.175 * strike - 0.115 * wind - 0.25 * damage - 0.08 * block)
      m.rotation.y =
        stance[i] +
        turn * (0.77 * arrival + 0.22 * death) +
        (ranged
          ? -0.31 * wind
          : heavy
            ? 0.18 * strike
            : 0.55 * strike - 0.48 * wind) +
        0.1 * block +
        swap * 0.44
      m.rotation.z = turn * (death * 1.35 + damage * 0.185 + arrival * 0.12)
      Object.assign(pose, {
        wind,
        strike,
        block,
        damage,
        death,
        heal,
        arrival,
        weapon,
        reduced: options.reduced,
      })
      updateFigure(m, t, pose)
      if (event?.target === i && p < 1) {
        light.position.set(x, 2, z)
        light.intensity = 24 * Math.exp(-((p - 0.45) ** 2) / 0.024)
      }
    })
    renderer.render(scene, camera)
  }
  requestAnimationFrame(render)
  let appearance
  const api = {
    preview(currentState, nextState) {
      // The public show() call has positioned the future units already.
      // Keep them in their new seats while the temporal map is visible.
      if (preview !== nextState) api.show(nextState, selected ?? 0, appearance)
      dirty = true
      swapStart = entry = null
      w.preview(currentState, nextState)
    },
    focus(index) {
      dirty = true
      w.focus(index)
    },
    hint(ring, slot) {
      w.hint(ring, slot)
      dirty = true
    },
    assemble() {
      if (options.reduced) return
      entry = true
      w.assemble(options.fast)
      dirty = true
    },
    show(s, r, look = s.look || {}) {
      appearance = look
      dirty = true
      entry = null
      // Only animate a swap that really occurred at this turn boundary.
      swapStart =
        event &&
        preview?.units[1].trait === 'twins' &&
        s.units[1].identity !== preview.units[1].identity &&
        !options.reduced
          ? true
          : null
      event = null
      previous = s.units
      preview = s
      selected = r
      board = s.board || 0
      stars.material.color.setHex(colors[board])
      core.color.setHex(board ? colors[board] : 0x68ffff)
      rim.color.setHex(board ? colors[board] : 0x9abaff)
      alive = s.units.map((u) => u.hp > 0)
      pieces.forEach((piece, i) => {
        const identity = s.units[i].identity || i
        const key = JSON.stringify([
          i ? null : look,
          board,
          !!s.boss,
          identity,
          s.phase,
        ])
        if (piece.key === key) return
        if (piece.m) {
          scene.remove(piece.m)
          disposeFigure(piece.m)
        }
        piece.key = key
        piece.m = figure(identity, look, board, !!s.boss)
        scene.add(piece.m)
      })
      w.update(visibleRings(s), r, alive, s)
    },
    play(e, d, c) {
      dirty = true
      entry = swapStart = null
      w.focus(-1)
      w.hint(-1)
      if (event) {
        previous = event.units
        alive = event.units.map((u) => u.hp > 0)
      }
      // L’Heure brisée restores the original alignment before enemy actions.
      if (event?.actor === 0 && preview?.effects?.rewind) {
        preview = spinBoard(preview, preview.cardTarget, -1)
      }
      if (preview) w.update(visibleRings(preview), selected, alive, preview)
      event = e
      duration = d
      start = performance.now()
      light.color.set(c || '#ffd765')
    },
  }
  return api
}

export { impact, ashes, pedestals, smooth, impulse }
