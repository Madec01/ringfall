import { visibleRings } from './events.js'
import { spinBoard } from './boards.js'
import * as T from 'three'
import { wheel } from './wheel.js'
import { figure, disposeFigure, updateFigure } from './figures.js'

const colors = [0xffce85, 0xff6e29, 0x44ffdb, 0x99deff, 0xdf91ff, 0xffbd48]
const places = [
  [0, 6.85],
  [-3.92, -3.92],
  [3.92, -3.92],
]
const stance = [-0.32, 0.45, -0.5]

// Reuse a small set of silhouettes across impacts, even during a chain.
function impact(scene) {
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
      !!e && !!places[e.target] && p > 0.26 && p < 1 && e.action !== 'Vide'
    if (!group.visible) return
    const [x, z] = places[e.target]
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
    arc.visible = ['Épée', 'Marteau', 'Arc'].includes(e.action)
    arc.position.y = 1.2
    arc.rotation.set(
      e.action === 'Marteau' ? -0.17 : -0.72,
      e.actor ? -0.55 : 0.55,
      4 * q + (e.target === 2 ? 2 : 0),
    )
    arc.scale.set(1.48, e.action === 'Arc' ? 0.57 : 1.08, 1)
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
  const pieces = places.map(([x, z]) => ({ x, z }))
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
  const pulse = impact(scene)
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
    previous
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
      p = options.reduced ? 1 : Math.min(1, (ms - start) / duration),
      motion = options.reduced ? 0 : 1
    stars.rotation.y = t * (board === 5 ? 0.09 : 0.035)
    stars.position.y = Math.sin(t * 0.52) * 0.5
    amber.intensity = 2.16 + 0.085 * Math.sin(t * 5) + 0.05 * Math.cos(t * 13)
    rim.intensity = 1.4 + 0.26 * Math.cos(t * 1.7)
    core.position.set(2 * Math.cos(t), 1.8, 2 * Math.sin(t))
    core.intensity = 3.8 + 1.7 * Math.sin(t * 3)
    w.tick(t, options.reduced)
    pulse(event, p, light.color)
    light.intensity = 0
    pieces.forEach(({ m, x, z }, i) => {
      if (!m) return
      const active = event?.actor === i && p < 1,
        hit = event?.target === i && p < 1,
        dead = event?.units[i]?.hp === 0,
        harmed = event && event.units[i]?.hp < previous?.[i]?.hp,
        timed = active && event.action !== 'Vide',
        f = timed
          ? Math.sin(p * Math.PI) *
            (0.6 - Math.cos(p * 2 * Math.PI) * 0.65) *
            motion
          : 0,
        kick =
          harmed && p > 0.42
            ? Math.sin(((p - 0.42) * Math.PI) / 0.58) * motion
            : 0,
        to = pieces[event?.target] || pieces[i],
        s = alive[i] ? (dead ? Math.max(0, 1 - (p - 0.5) * 2) : 1) : 0
      m.visible = s > 0
      if (!m.visible) return
      updateFigure(m, t)
      const heavy = active && event.action === 'Marteau',
        ranged = active && event.action === 'Arc'
      const leap = f * (ranged ? -0.022 : heavy ? 0.17 : 0.12)
      m.scale.set(s, s * (1 + 0.018 * Math.sin(t * 3 + i) * motion), s)
      m.position.set(
        x + (to.x - x) * leap + kick * x * 0.04,
        -0.22 + f * (heavy ? 0.54 : 0.23) + kick * 0.13,
        z + (to.z - z) * leap + kick * (i ? -0.36 : 0.36),
      )
      m.rotation.x = (i ? 1 : -1) * (0.33 * f - 0.28 * kick)
      m.rotation.y =
        stance[i] +
        f * (ranged ? -0.35 : event?.action === 'Épée' ? 0.68 : 0.17)
      m.rotation.z = (i === 1 ? -1 : 1) * ((1 - s) * 1.9 + kick * 0.16)
      if (hit) {
        light.position.set(x, 2, z)
        light.intensity = 26 * Math.exp(-((p - 0.45) ** 2) / 0.034)
      }
    })
    renderer.render(scene, camera)
  }
  requestAnimationFrame(render)
  return {
    assemble() {
      w.assemble(options.fast)
      dirty = true
    },
    show(s, r, look = s.look || {}) {
      dirty = true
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
}
