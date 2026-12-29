import { catalyst } from './catalyst.js'
import { duel } from './duel.js'
import { familyOf } from './magic.js'
import * as T from 'three'
import { impact, ashes, pedestals, smooth, impulse } from '../scene.js'
import { figure, disposeFigure, updateFigure } from '../figures.js'
import { hue, sorcery } from './sorcery.js'
import { cards } from './engine.js'
import { plates } from './plates.js'

import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { arena, seats, invocation } from './arena.js'
const span = 12.46,
  tilt = 15 / Math.hypot(15, 10),
  step = Math.PI / 4
const paired = (name) =>
  /^(Orion|Janus|Nox|Vulcain|Morne|Nérée|Ymir)/.test(name)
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
      span * 0.5,
      -span * 0.5,
      0.1,
      80,
    )
  camera.position.set(0, 15, 10)
  camera.lookAt(0, 0, 0)
  const choreography = duel(world, camera)
  let finaleClip = null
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
  const ground = arena(world)
  const invoke = invocation(world)
  let ghosts = []
  const echo = new T.MeshBasicMaterial({
    color: 0x9fe5ff,
    transparent: true,
    opacity: 0.39,
    depthWrite: true,
    side: T.FrontSide,
  })
  function forecast(on) {
    for (const { model } of ghosts) {
      world.remove(model)
      model.traverse((o) => o.skeleton?.dispose())
    }
    ghosts = []
    if (on)
      pieces.forEach(({ m, slot }, i) => {
        if (!m || !units[i]?.hp) return
        const model = clone(m)
        model.traverse((o) => {
          if (o.isMesh) o.material = echo
        })
        const [x, z] = seats[slot]
        model.position.set(x, -0.032, z)
        model.visible = true
        world.add(model)
        ghosts.push({ i, model, slot })
      })
    canvas.style.filter = on
      ? 'saturate(.67) hue-rotate(15deg) drop-shadow(0 0 7px #82f8ff66)'
      : ''
    dirty = true
  }
  const pieces = pedestals(world)
  const magic = sorcery(world)
  const react = catalyst(world)
  const shadow = pieces[0].shadow.clone(),
    sigil = pieces[0].sigil.clone()
  shadow.material = shadow.material.clone()
  sigil.material = sigil.material.clone()
  pieces.push({ shadow, sigil, pose: {} })
  world.add(shadow, sigil)
  const spots = pieces.map(() => [0, 0])
  const effect = impact(world, spots),
    burn = ashes(world, spots),
    trail = tracer(world)
  function show(s, delta = 0) {
    playing = null
    finaleClip = null
    rim.color.setHex(
      [
        0x9abaff,
        0xff682f,
        0x55ffe0,
        0x79dfff,
        0xcb86ff,
        s.enraged ? 0xff3131 : 0xffae47,
      ][s.realm || 0],
    )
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
      const look = {
        ...(s.look || opts.look || {}),
        heroClass: s.heroClass || 0,
      }
      const key = i ? u.name : JSON.stringify(look)
      if (key !== piece.key) {
        if (piece.m) {
          world.remove(piece.m)
          disposeFigure(piece.m)
        }
        const twin = paired(u.name)
        const boss = u.name === 'Gardien' || twin
        const special = {
          Orion: 4,
          Morne: 0,
          Nérée: 2,
          Ymir: 3,
          Spectre: 2,
          Mage: 4,
          Golem: 1,
          Automate: 5,
          Vampire: 0,
          Gobelin: 0,
        }[u.name.split(' ')[0]]
        const realm =
          special != null
            ? special
            : u.name.startsWith('Nox')
              ? 4
              : u.name.startsWith('Vulcain')
                ? 1
                : twin
                  ? i === 1
                    ? 5
                    : 3
                  : boss
                    ? 1
                    : u.name === 'Archer'
                      ? 4
                      : u.name === 'Assassin'
                        ? 2
                        : 0
        piece.m = figure(
          !i ? 0 : /^(Gobelin|Vagabond|Archer)$/.test(u.name) ? 2 : 1,
          i ? look : { plinth: 2, cape: 2, ...look },
          realm,
          boss,
          u.name,
        )
        world.add(piece.m)
        piece.key = key
        piece.slot = null
      }
      if (piece.slot !== u.slot) {
        piece.from = piece.slot ?? u.slot
        piece.slot = u.slot
        piece.since = ms
      }
      spots[i] = seats[u.slot]
      piece.card = cards[s.ids[u.slot]]
    })
    for (const { model, i, slot } of ghosts)
      model.visible = !s.units[i]?.hp || s.units[i].slot !== slot
    magic.show(s)
    ground.show(s)
    wheel.show(s, delta, opts.reduced)
    dirty = true
  }
  function act(actor, target, kind, duration, after, spell = null, event = {}) {
    previous = playing?.units || units
    const card = pieces[actor]?.card
    const family = spell?.tag || event.family || familyOf(card)
    const attack = (kind === 'attack' || event.power != null) && !event.blast
    const action = attack
      ? family === 'Arc'
        ? 'Arc'
        : family === 'Marteau'
          ? 'Marteau'
          : 'Épée'
      : weapons[kind]
    const element =
      spell?.tag || (attack ? (family === 'Marteau' ? 'Terre' : family) : '')
    const blocked =
      attack &&
      (previous[target]?.shield > (after?.[target]?.shield || 0) ||
        previous[target]?.armor > (after?.[target]?.armor || 0))
    playing = {
      actor,
      spell,
      target,
      action,
      element,
      reaction: event.reaction,
      weak: /Faiblesse/.test(event.label),
      blocked,
      shattered:
        blocked &&
        ((!after?.[target]?.shield && !after?.[target]?.armor) ||
          (previous[target]?.armor > 0 && !after?.[target]?.armor)),
      start: performance.now(),
      duration: Math.max(duration, 1),
      units: after || previous,
    }
    lit.color.setHex(
      spell
        ? hue(spell)
        : ['Feu', 'Eau', 'Glace', 'Lumière', 'Ombre', 'Foudre'].includes(
              element,
            )
          ? hue({ tag: element })
          : colors[kind] || 0xffdca9,
    )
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
      !playing || opts.reduced || finaleClip
        ? 1
        : Math.max(0, Math.min(1, (ms - playing.start) / playing.duration))
    const finish =
      finaleClip && !opts.reduced
        ? {
            won: finaleClip.won,
            u: smooth(0, finaleClip.duration, ms - finaleClip.start),
          }
        : null
    choreography(playing, p, spots, finish)
    const age = opts.reduced ? 2 : (ms - entry) * 0.001
    const pulse = impulse(0.08, 0.27, 0.87, age)
    amber.intensity = 2.14 + 0.09 * Math.sin(t * 5) + 0.06 * Math.cos(t * 13)
    rim.intensity = 1.48 + 0.23 * Math.cos(t * 1.72)
    const lift =
      playing && playing.action !== 'Vide' ? impulse(0.01, 0.21, 0.65, p) : 0
    const angle = wheel.tick(
      ms,
      opts.reduced,
      pulse,
      units[playing?.actor]?.slot,
      lift,
      lit.color,
    )
    ground.tick(t, angle)
    invoke(playing, p, units[playing?.actor]?.slot, lit.color)
    magic.tick(playing, p, t, spots)
    react(playing, p, spots, previous)
    trail(playing?.action === 'Arc' ? null : playing, p, spots, lit.color)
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
      const recalled = playing?.units[i].stunned && !previous[i].stunned
      const death =
        playing?.units[i].hp === 0
          ? smooth(0.5, 0.99, p)
          : recalled
            ? 0.93 * impulse(0.42, 0.64, 0.98, p)
            : 0
      const time = age - 0.1 * i
      const arrival = 1 - smooth(0, 0.5, time)
      const scale =
        (slot === 0
          ? i && units[i].name === 'Squelette'
            ? 0.98
            : paired(units[i].name)
              ? 0.77
              : 0.83
          : slot === 2 || slot === 6
            ? 0.94
            : slot === 1 || slot === 7
              ? 1.025
              : 1.11) *
        (1 - death) *
        smooth(-0.02, 0.16, time)
      const travel = opts.reduced ? 1 : smooth(0, 355, ms - since)
      const hop = slot === from ? 0 : Math.sin(travel * Math.PI)
      const [a, b] = spots[i],
        [u, v] = seats[from]
      // Opposite seats can exchange at once. Bend each path to the
      // character's right so figures never travel through one another.
      const bend = hop * Math.min(1.42, Math.hypot(a - u, b - v) * 0.145)
      const curve = bend / Math.max(0.1, Math.hypot(a - u, b - v))
      const jumpSeats = Math.abs(((slot - from + 12) & 7) - 4) > 1
      const x =
          u +
          (a - u) * travel +
          (jumpSeats ? curve * (b - v) : 0.064 * a * hop) -
          (slot === 2 || slot === 6 ? 0.23 * Math.sign(a) * travel : 0),
        z =
          v + (b - v) * travel + (jumpSeats ? curve * (u - a) : 0.064 * b * hop)
      m.visible = shadow.visible = scale > 0.001
      const sealAge = recalled ? (p - 0.43) * 1.48 : time
      sigil.visible = sealAge > 0 && sealAge < 0.8
      if (sigil.visible) {
        sigil.position.set(x, -0.1, z)
        sigil.scale.setScalar(0.05 + smooth(0, 0.5, sealAge))
        sigil.rotation.z = sealAge * 3
        sigil.material.opacity = impulse(0, 0.24, 0.8, sealAge)
      }
      if (!m.visible) return
      const weapon = playing?.actor === i && p < 1 ? playing.action : ''
      const victory =
        finish && ((finish.won && !i) || (!finish.won && i))
          ? impulse(0, 0.35, 1, finish.u)
          : 0
      const attack =
        weapon === 'Épée' || weapon === 'Marteau' || weapon === 'Arc'
      const wind = attack
        ? impulse(0, weapon === 'Marteau' ? 0.266 : 0.2, 0.37, p)
        : 0
      const strike = attack ? impulse(0.18, 0.42, 0.9, p) : 0
      const damage =
        playing?.units[i].hp < previous[i].hp ? impulse(0.41, 0.54, 0.91, p) : 0
      const block =
        weapon === 'Bouclier' || playing?.units[i].shield < previous[i].shield
          ? impulse(0.08, 0.39, 0.95, p)
          : 0
      const heal = weapon === 'Soin' ? impulse(0.06, 0.4, 0.92, p) : 0
      const [tx, tz] = spots[playing?.target] || spots[i]
      const jump =
        attack && weapon !== 'Arc'
          ? impulse(0.13, 0.294, 0.437, p) *
            (weapon === 'Marteau' ? 1.32 : 0.67)
          : 0
      const leap =
        weapon === 'Arc'
          ? 0
          : strike *
              Math.max(
                0.18,
                1 - 2.17 / Math.max(0.1, Math.hypot(tx - x, tz - z)),
              ) -
            wind * 0.026
      const [ax, az] = spots[playing?.actor] || spots[i]
      const push =
        (damage * (playing?.weak ? 0.63 : 0.36)) /
        Math.max(0.5, Math.hypot(x - ax, z - az))
      const bx = x + (tx - x) * leap + push * (x - ax)
      const bz =
        z + (tz - z) * leap + push * (z - az) + (i ? -1 : 1) * 0.38 * arrival
      const rise =
        0.19 * victory +
        arrival * 1.05 +
        heal * 0.25 +
        jump +
        (jumpSeats ? 2.45 : 0.66) * hop +
        strike * (weapon === 'Arc' ? 0 : 0.61)
      shadow.position.set(bx, -0.03 + strike * 0.42, bz)
      shadow.scale.setScalar(scale)
      shadow.material.opacity = 0.8 - 0.3 * rise
      m.position.set(bx, -0.032 + rise, bz)
      const stature =
        scale * (slot === 0 ? 1 : slot === 2 || slot === 6 ? 1.02 : 1.07)
      m.scale.set(
        stature,
        stature * (1 + 0.012 * Math.sin(2.64 * t + i)),
        stature,
      )
      const side = -m.userData.side
      const sideSeat = slot === 2 || slot === 6
      const base = sideSeat
        ? slot === 2
          ? -0.68
          : 0.68
        : -x * 0.167 + (i ? 0 : -0.21)
      m.rotation.set(
        (i ? 1 : -1) * (0.18 * strike - 0.1 * wind - 0.26 * damage),
        base +
          strike * (Math.atan2(tx - x, tz - z) - base) +
          side * (0.8 * arrival + 0.54 * strike - 0.47 * wind + 0.2 * death) +
          0.22 * hop,
        side * (death * 1.3 + damage * 0.18),
      )
      Object.assign(pose, {
        wind,
        victory,
        cast:
          playing?.spell && playing.actor === i ? impulse(0, 0.19, 0.63, p) : 0,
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
  function project([x, z], h) {
    const b = canvas.getBoundingClientRect(),
      parent = canvas.parentElement.getBoundingClientRect()
    return {
      x: b.left - parent.left + b.width * (0.5 + x / span),
      y:
        b.top -
        parent.top +
        b.height * (0.5 + (z * tilt - (h * 10) / Math.hypot(15, 10)) / span),
    }
  }
  return {
    seat(slot) {
      return project(seats[slot], -0.05)
    },
    tile(slot) {
      return project(
        [Math.sin(slot * step) * 3.14, -Math.cos(slot * step) * 3.14],
        0.21,
      )
    },
    forecast,
    show,
    act,
    finale(result, duration) {
      if (opts.reduced || result === 'Égalité') return
      finaleClip = {
        won: result === 'Victoire',
        duration,
        start: performance.now(),
      }
      dirty = true
    },
    hit(x, y) {
      const b = canvas.getBoundingClientRect()
      const dx = ((x - b.left) / b.width - 0.5) * span
      const dz = (((y - b.top) / b.height - 0.5) * span + 0.12) / tilt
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
