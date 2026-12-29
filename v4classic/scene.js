import * as T from 'three'
import { impact, ashes, pedestals, smooth, impulse } from '../scene.js'
import { figure, disposeFigure, updateFigure } from '../figures.js'
import { cards } from './engine.js'
import { plates } from './plates.js'

const span = 9.72,
  tilt = 15 / Math.hypot(15, 10),
  step = Math.PI / 4
const seats = {
  4: [0, 6.68],
  7: [-3.77, -4.13],
  1: [3.77, -4.13],
  0: [0, -5.22],
}
const weapons = {
  attack: 'Épée',
  guard: 'Bouclier',
  heal: 'Soin',
  move: 'Écho',
  skip: 'Vide',
}
const colors = {
  attack: 0xff9c4c,
  guard: 0x65ceff,
  heal: 0x74ffb2,
  move: 0xd192ff,
  skip: 0xc2bed8,
}
// A short stream of sparks traces the attack. Its crest reaches the
// receiving model at the same instant as the recoil and impact effects.
function tracer(world) {
  const material = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const sparks = new T.InstancedMesh(
    new T.OctahedronGeometry(0.098),
    material,
    14,
  )
  const particle = new T.Object3D()
  sparks.frustumCulled = false
  world.add(sparks)
  return (event, p, spots, color) => {
    sparks.visible = !!(
      event &&
      event.actor !== event.target &&
      p > 0.17 &&
      p < 0.53
    )
    if (!sparks.visible) return
    const [x, z] = spots[event.actor],
      [dx, dz] = spots[event.target]
    material.color.copy(color)
    material.opacity = impulse(0.17, 0.33, 0.53, p)
    const head = (p - 0.17) / 0.25
    for (let j = 0; j < sparks.count; j++) {
      const u = head - j * 0.022
      const arc = Math.sin(u * Math.PI)
      particle.position.set(
        x + (dx - x) * u + 0.72 * arc,
        1.22 + 0.95 * arc,
        z + (dz - z) * u,
      )
      particle.scale.setScalar(u > 0 && u < 1 ? 1.67 - j * 0.11 : 0)
      particle.updateMatrix()
      sparks.setMatrixAt(j, particle.matrix)
    }
    sparks.instanceMatrix.needsUpdate = true
  }
}

export function stage(canvas, opts = {}) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  const world = new T.Scene(),
    camera = new T.OrthographicCamera(
      -span * 0.5,
      span * 0.5,
      span * 0.64,
      -span * 0.64,
      0.1,
      80,
    )
  camera.position.set(0, 15, 10)
  camera.lookAt(0, 0, 0)
  let dirty = true,
    last = -100,
    entry = -2000,
    width = 0,
    height = 0,
    playing,
    units = [],
    previous
  const invalidate = () => {
    dirty = true
  }
  const wheel = plates(invalidate)
  const amber = new T.DirectionalLight(0xffdfb1, 2.1),
    rim = new T.DirectionalLight(0x9abaff, 1.55)
  amber.position.set(-5, 9, 3)
  rim.position.set(3, 4, -6)
  const lit = new T.PointLight(0xffaf68, 0, 8)
  world.add(
    wheel.group,
    amber,
    rim,
    lit,
    new T.HemisphereLight(0xfff2ea, 0x927cba, 1.52),
  )
  const pieces = pedestals(world)
  const spots = pieces.map(() => [0, 0])
  const effect = impact(world, spots),
    burn = ashes(world, spots),
    trail = tracer(world)
  function show(s, delta = 0) {
    playing = null
    units = s.units
    previous = units
    const ms = performance.now()
    pieces.forEach((piece, i) => {
      const u = units[i]
      if (!u || !u.hp) {
        if (piece.m) piece.m.visible = false
        piece.sigil.visible = piece.shadow.visible = false
        return
      }
      const look = s.look || opts.look || {}
      const key = i ? u.name : JSON.stringify(look)
      if (key !== piece.key) {
        if (piece.m) {
          world.remove(piece.m)
          disposeFigure(piece.m)
        }
        const boss = u.name === 'Gardien'
        piece.m = figure(i, look, boss ? 4 : 0, boss)
        world.add(piece.m)
        piece.key = key
        piece.slot = null
      }
      if (piece.slot !== u.slot) {
        piece.from = piece.slot ?? u.slot
        piece.slot = u.slot
        piece.since = ms
      }
      spots[i] = u.name === 'Gardien' ? [-3.21, -4.4] : seats[u.slot]
      piece.card = cards[s.ids[u.slot]]
    })
    wheel.show(s, delta, opts.reduced)
    dirty = true
  }
  function act(actor, target, kind, duration, after) {
    previous = playing?.units || units
    const card = pieces[actor]?.card
    playing = {
      actor,
      target,
      action:
        kind === 'skip' ? 'Vide' : card?.shatter ? 'Marteau' : weapons[kind],
      element: card?.id === 0 ? 'Feu' : '',
      start: performance.now(),
      duration: Math.max(duration, 1),
      units: after || previous,
    }
    lit.color.setHex(colors[kind] || 0xffdca9)
    entry = -2000
    dirty = true
  }
  function render(ms) {
    requestAnimationFrame(render)
    if (
      document.hidden ||
      !canvas.clientWidth ||
      !units.length ||
      ms - last < (opts.low ? 32 : 15)
    )
      return
    const ratio = Math.min(devicePixelRatio, opts.low ? 1 : 2)
    const w = Math.round(canvas.clientWidth * ratio),
      h = Math.round(canvas.clientHeight * ratio)
    if (!w || !h) return
    if (width !== w || height !== h) {
      width = w
      height = h
      renderer.setSize(w, h, false)
      dirty = true
    }
    if (opts.reduced && !dirty) return
    last = ms
    dirty = false
    const t = opts.reduced ? 0 : ms * 0.001
    const p =
      !playing || opts.reduced
        ? 1
        : Math.max(0, Math.min(1, (ms - playing.start) / playing.duration))
    const age = opts.reduced ? 2 : (ms - entry) * 0.001
    const pulse = impulse(0.08, 0.27, 0.87, age)
    amber.intensity = 2.14 + 0.09 * Math.sin(t * 5) + 0.06 * Math.cos(t * 13)
    rim.intensity = 1.48 + 0.23 * Math.cos(t * 1.72)
    wheel.tick(ms, opts.reduced, pulse)
    trail(playing, p, spots, lit.color)
    effect(playing, p, lit.color)
    burn(
      playing,
      p,
      previous.map((u) => u.hp > 0),
    )
    lit.intensity = 0
    pieces.forEach(({ m, shadow, sigil, pose, slot, from, since }, i) => {
      if (!m || !units[i]?.hp) return
      if (!previous[i].hp) {
        m.visible = shadow.visible = sigil.visible = false
        return
      }
      const death = playing?.units[i].hp === 0 ? smooth(0.5, 0.99, p) : 0
      const time = age - 0.1 * i
      const arrival = 1 - smooth(0, 0.5, time)
      const scale = (i ? 0.86 : 0.91) * (1 - death) * smooth(-0.02, 0.16, time)
      const travel = opts.reduced ? 1 : smooth(0, 480, ms - since)
      const hop = slot === from ? 0 : Math.sin(travel * Math.PI)
      const [a, b] = spots[i],
        [u, v] = seats[from]
      const x = u + (a - u) * travel,
        z = v + (b - v) * travel - 0.38 * hop
      m.visible = shadow.visible = scale > 0.001
      sigil.visible = time > 0 && time < 0.8
      if (sigil.visible) {
        sigil.position.set(x, -0.1, z)
        sigil.scale.setScalar(0.05 + smooth(0, 0.5, time))
        sigil.rotation.z = time * 3
        sigil.material.opacity = impulse(0, 0.24, 0.8, time)
      }
      if (!m.visible) return
      const weapon = playing?.actor === i && p < 1 ? playing.action : ''
      const attack = weapon === 'Épée' || weapon === 'Marteau'
      const wind = attack ? impulse(0, 0.2, 0.37, p) : 0
      const strike = attack ? impulse(0.18, 0.42, 0.9, p) : 0
      const damage =
        playing?.units[i].hp < previous[i].hp ? impulse(0.41, 0.54, 0.91, p) : 0
      const block =
        weapon === 'Bouclier' || playing?.units[i].shield < previous[i].shield
          ? impulse(0.08, 0.39, 0.95, p)
          : 0
      const heal = weapon === 'Soin' ? impulse(0.06, 0.4, 0.92, p) : 0
      const [tx, tz] = spots[playing?.target] || spots[i]
      const jump = attack ? impulse(0.15, 0.31, 0.52, p) * 0.58 : 0
      const leap = strike * 0.175 - wind * 0.026
      const bx = x + (tx - x) * leap + 0.02 * damage * x
      const bz =
        z + (tz - z) * leap + (i ? -1 : 1) * (0.18 * damage + 0.38 * arrival)
      const rise = arrival * 1.05 + heal * 0.25 + jump + 0.57 * hop
      shadow.position.set(bx, -0.21, bz)
      shadow.scale.setScalar(scale)
      shadow.material.opacity = 0.8 - 0.3 * rise
      m.position.set(bx, -0.18 + rise, bz)
      m.scale.set(scale, scale * (1 + 0.012 * Math.sin(2.64 * t + i)), scale)
      const side = i === 1 ? -1 : 1
      const base = i ? -x * 0.113 : -0.31
      m.rotation.set(
        (i ? 1 : -1) * (0.18 * strike - 0.1 * wind - 0.26 * damage),
        base +
          side * (0.8 * arrival + 0.54 * strike - 0.47 * wind + 0.2 * death) +
          0.22 * hop,
        side * (death * 1.3 + damage * 0.18),
      )
      Object.assign(pose, {
        wind,
        strike,
        block,
        damage,
        death,
        heal,
        arrival,
        weapon,
        reduced: opts.reduced,
      })
      updateFigure(m, t, pose)
      if (playing?.target === i && p < 1) {
        lit.position.set(x, 2, z)
        lit.intensity = 22 * Math.exp(-((p - 0.45) ** 2) / 0.024)
      }
    })
    renderer.render(world, camera)
  }
  requestAnimationFrame(render)
  return {
    show,
    act,
    hit(x, y) {
      const b = canvas.getBoundingClientRect()
      const dx = ((x - b.left) / b.width - 0.5) * span
      const dz = (((y - b.top) / b.height - 0.5) * span * 1.28) / tilt
      const r = Math.hypot(dx, dz)
      return r < 1.53 || r > 4.77
        ? -1
        : (Math.round(Math.atan2(dx, -dz) / step) + 8) % 8
    },
    focus(slot) {
      wheel.focus(slot)
      dirty = true
    },
    assemble() {
      if (!opts.reduced) {
        entry = performance.now()
        wheel.assemble()
        dirty = true
      }
    },
    resize: invalidate,
  }
}
