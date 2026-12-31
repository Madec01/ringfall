import { pins98 } from './journey98.js'
import { introTime } from './tempo94.js'
import { arrival } from './arrival94.js'
import { party, look90 } from './company90.js'
import { direct, shotAngle } from './camera84.js'
import { guardContact, bladePath, resonance } from './contact81.js'
import { actor72 } from './actors72.js'
import { beat, posture, theatre } from './drama.js'
import { elements } from './elements.js'
import { radialHit } from './astrolabe.js'
import { catalyst } from './catalyst.js'
import { legend, sigils, flourish } from './legend.js'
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
  /^(Vesper|Bront|Orion|Janus|Nox|Vulcain|Morne|Nérée|Ymir)/.test(name)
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
  const choreography = duel(world)
  const ceremony = legend(world)
  let job = 0,
    bossTitle = '',
    opening = false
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
  let merging = false
  const wheel = plates(invalidate)
  const amber = new T.DirectionalLight(0xffdfb1, 2.1),
    rim = new T.DirectionalLight(0x9abaff, 1.55)
  amber.position.set(-5, 9, 3)
  rim.position.set(3, 4, -6)
  const lit = new T.PointLight(0xffaf68, 0, 8)
  world.add(
    wheel.layers,
    amber,
    rim,
    lit,
    new T.HemisphereLight(0xfff2ea, 0x927cba, 1.52),
  )
  const ground = arena(world)
  const invoke = invocation(world)
  const castEffect = elements(world)
  const blockContact = guardContact()
  const slash = bladePath(world)
  const drama = theatre(world)
  let splitStart = -1e4,
    splitDuration = 650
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
  const openingShot = arrival(world)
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
  let split = false,
    hasRune = false
  const pulse93 = new T.Mesh(
    new T.RingGeometry(0.8, 0.86, 48),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
    }),
  )
  pulse93.rotation.x = -Math.PI / 2
  pulse93.visible = false
  world.add(pulse93)
  let allyKey = '',
    allyModel = null,
    allyTime = 0
  function companion(ally) {
    const key = ally ? ally.id + ally.kit : ''
    if (key === allyKey) return
    allyKey = key
    if (allyModel) {
      world.remove(allyModel)
      allyModel.userData.dispose()
      allyModel = null
    }
    if (!ally) return
    actor72(party[ally.id].type, 'battle', true)
      .then((model) => {
        if (allyKey !== key || allyModel) return model.userData.dispose()
        allyModel = model
        model.userData.equip(look90(ally))
        model.scale.setScalar(1.86)
        world.add(model)
        dirty = true
      })
      .catch((e) => {
        allyKey = ''
        console.warn('Compagnon', e)
      })
  }
  function show(s, delta = 0) {
    if (!s.inner) splitStart = -1e4
    split = !!s.inner?.length
    pulse93.visible = false
    companion(s.ash?.ally90)
    hasRune = !!(s.crystal || s.core)
    opening = false
    job = s.heroClass ?? 0
    bossTitle =
      (s.boss || s.encounter === 3) && s.turn === 1 ? s.units[1].name : ''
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
      const modelType = !i
        ? s.ash ||
          ((!job || job === 3) &&
            !Object.entries(look).some(([k, n]) => k !== 'heroClass' && n))
          ? 'knight'
          : null
        : ['Morne', 'Bront', 'Vulcain', 'Horloger'].includes(u.name)
          ? 'guardian'
          : ['Nérée', 'Orion'].includes(u.name)
            ? 'nox'
            : u.name === 'Gardien'
              ? 'guardian'
              : u.name === 'Gobelin'
                ? 'goblin'
                : u.name === 'Squelette'
                  ? 'skeleton'
                  : null
      const key = modelType
        ? JSON.stringify([
            modelType,
            s.ash,
            s.crystal?.weapon,
            pins98(s.k97),
            s.core?.id,
            s.partner?.id,
            job,
            opts.look,
          ])
        : i
          ? u.name
          : JSON.stringify(look)
      if (key !== piece.key) {
        if (piece.m) {
          world.remove(piece.m)
          if (piece.actor) {
            piece.actor.userData.dispose()
            piece.actor = null
          } else disposeFigure(piece.m)
        }
        const twin = paired(u.name)
        const boss = u.name === 'Gardien' || twin
        const special = {
          Orion: 4,
          Vesper: 4,
          Bront: 3,
          Morne: 0,
          Nérée: 2,
          Ymir: 3,
          Spectre: 2,
          Mage: 4,
          Horloger: 5,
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
        if (modelType) {
          const original = piece.m
          actor72(modelType)
            .then((model) => {
              if (piece.m !== original) {
                model.userData.dispose()
                return
              }
              world.remove(original)
              disposeFigure(original)
              piece.m = new T.Group()
              piece.m.userData.side = i === 1 ? 1 : -1
              piece.actor = model
              model.scale.setScalar(
                !i ? 2.48 : modelType === 'goblin' ? 2.35 : 2.85,
              )
              if (!i)
                model.userData.equip({
                  weapon: job === 3 ? 2 : 0,
                  ...s.ash,
                  itemId: s.crystal?.weapon,
                  stones: s.k97 ? pins98(s.k97) : [s.core?.id, s.partner?.id],
                })
              piece.m.add(model)
              world.add(piece.m)
              dirty = true
            })
            .catch((e) => console.warn('Figurine', e))
        }
        piece.slot = null
      }
      if (piece.slot !== u.slot) {
        piece.from = piece.slot ?? u.slot
        piece.slot = u.slot
        piece.since = ms
      }
      piece.seatPoint = spots[i] = seats[u.slot]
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
    opening = false
    previous = playing?.units || units
    const card = pieces[actor]?.card
    const family =
      event.copy != null
        ? spell?.tag || event.family || familyOf(card)
        : event.family || spell?.tag || familyOf(card)
    const attack = (kind === 'attack' || event.power != null) && !event.blast
    const physical = ['Arc', 'Marteau', 'Percée'].includes(family)
      ? family
      : familyOf(card)
    const action = attack
      ? event.weapon ||
        (physical === 'Arc'
          ? 'Arc'
          : physical === 'Marteau'
            ? 'Marteau'
            : 'Épée')
      : weapons[kind]
    const element =
      event.reaction === 'toxic' ||
      (after?.[target]?.mark === 'poison' &&
        previous[target]?.mark !== 'poison')
        ? 'Poison'
        : attack
          ? family === 'Marteau'
            ? 'Terre'
            : family
          : ''
    const blocked =
      attack &&
      (previous[target]?.shield > (after?.[target]?.shield || 0) ||
        previous[target]?.armor > (after?.[target]?.armor || 0))
    playing = {
      call93: event.call93,
      angle: shotAngle(spots[actor], spots[target] || spots[actor]),
      staff: pieces[actor]?.actor?.userData.shape === 'Staff',
      equippedBow: pieces[actor]?.actor?.userData.shape === 'Bow',
      actor,
      spell,
      target,
      action,
      lethal:
        attack &&
        actor !== target &&
        previous[target]?.hp > 0 &&
        after?.[target]?.hp === 0,
      thrust: physical === 'Percée',
      element,
      resonant: resonance(event),
      reaction: event.reaction,
      repeated: /Deuxième frappe/.test(event.label),
      ultimate: event.ultimate,
      job: actor === 0 ? job : null,
      evade: attack && !blocked && after?.[target]?.hp === previous[target]?.hp,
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
    if (event.ultimate != null) lit.color.setHex(sigils[event.ultimate])
    entry = -2000
    dirty = true
  }
  function render(ms) {
    requestAnimationFrame(render)
    if (
      document.hidden ||
      document.body.classList.contains('inStudio81') ||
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
    const raw =
      !playing || opts.reduced || finaleClip
        ? 1
        : Math.max(0, Math.min(1, (ms - playing.start) / playing.duration))
    const p = beat(
      raw,
      playing?.lethal || (!opts.fast && playing?.duration >= 1400),
    )
    const finish =
      finaleClip && !opts.reduced
        ? {
            won: finaleClip.won,
            u: smooth(0, finaleClip.duration, ms - finaleClip.start),
          }
        : null

    const age = opts.reduced ? 2 : (ms - entry) * 0.001
    const progress = opening
      ? T.MathUtils.clamp((age * 1000) / (introTime(opts, merging) || 1), 0, 1)
      : 1
    const u94 = merging
      ? T.MathUtils.clamp((progress - 0.52) / 0.48, 0, 1)
      : progress
    const caption =
      opening && merging && canvas.parentElement.querySelector('.origins94')
    if (caption)
      caption.dataset.step =
        progress < 0.37 ? 'split' : progress < 0.705 ? 'join' : 'common'

    const openingAge = u94 * 1.65
    const entrance =
      opening && bossTitle ? impulse(0.08, 0.47, 1.31, openingAge) : 0
    choreography(playing, p, spots, finish, entrance)
    const tone = /Bront|Ymir|Nérée/.test(bossTitle)
      ? 0x63eaff
      : /Orion|Nox|Vesper/.test(bossTitle)
        ? 0xd775ff
        : 0xff9f41
    ceremony(playing, p, spots, entrance, tone)
    const pulse = impulse(0.08, 0.27, 0.87, age)
    amber.intensity = 2.14 + 0.09 * Math.sin(t * 5) + 0.06 * Math.cos(t * 13)
    rim.intensity = 1.48 + 0.23 * Math.cos(t * 1.72) + entrance * 2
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
    wheel.join(merging ? progress : 1)
    wheel.group.position.y = merging ? 0 : -1.05 * (1 - smooth(0, 0.42, u94))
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
      const reveal = i ? entrance : 0
      const time =
        (opening ? openingAge - 0.66 : age) - (opening ? 0.035 : 0.1) * i
      const arrival = 1 - smooth(0, 0.5, time)
      const baseScale =
        slot === 0
          ? i && units[i].name === 'Squelette'
            ? 0.98
            : paired(units[i].name)
              ? 0.77
              : 0.83
          : slot === 2 || slot === 6
            ? 0.94
            : slot === 1 || slot === 7
              ? 1.025
              : 1.11
      const scale =
        (baseScale * (1 - reveal) + 1.55 * reveal) *
        (1 - smooth(0.34, 1, death)) *
        smooth(-0.02, 0.16, time)
      const travel = opts.reduced
        ? 1
        : smooth(0, opts.fast ? 190 : 355, ms - since)
      const hop = slot === from || travel >= 1 ? 0 : Math.sin(travel * Math.PI)
      const [a, b] = spots[i],
        [u, v] = seats[from]
      // Opposite seats can exchange at once. Bend each path to the
      // character's right so figures never travel through one another.
      const bend = hop * Math.min(1.42, Math.hypot(a - u, b - v) * 0.145)
      const curve = bend / Math.max(0.1, Math.hypot(a - u, b - v))
      const jumpSeats = Math.abs(((slot - from + 12) & 7) - 4) > 1
      const restingX =
          u +
          (a - u) * travel +
          (jumpSeats ? curve * (b - v) : 0.064 * a * hop) -
          (slot === 2 || slot === 6 ? 0.23 * Math.sign(a) * travel : 0),
        restingZ =
          v + (b - v) * travel + (jumpSeats ? curve * (u - a) : 0.064 * b * hop)
      // Les deux visages se rencontrent devant la herse puis rejoignent
      // leur siège. La caméra et les coordonnées tactiles restent fixes.
      const x = restingX * (1 - reveal) + (i === 1 ? -1.92 : 1.92) * reveal
      const z = restingZ * (1 - reveal) + 1.4 * reveal
      m.visible = shadow.visible = scale > 0.001
      if (!i && allyModel) {
        const rig = allyModel.userData
        const protect = allyKey.startsWith('maelle')
        const act =
          playing &&
          !opts.reduced &&
          (protect ? playing.target === 0 : playing.actor === 0) &&
          !playing.paused
        const angle = Math.atan2(restingX, -restingZ)
        const ax = restingX + Math.cos(angle) * 1.62,
          az = restingZ + Math.sin(angle) * 1.62
        allyModel.visible = m.visible && reveal < 0.15
        allyModel.position.set(ax, -0.03, az)
        allyModel.rotation.y = Math.atan2(-ax, -az)
        pulse93.visible = !!playing?.call93 && !opts.reduced
        if (pulse93.visible) {
          const beat = Math.sin(Math.PI * p)
          pulse93.position.set(
            ax + (restingX - ax) * p,
            0.14 + 0.72 * beat,
            az + (restingZ - az) * p,
          )
          pulse93.material.color.setHex(
            protect
              ? 0x7aeaff
              : allyKey.startsWith('nox')
                ? 0x62ffba
                : 0xffbe55,
          )
          pulse93.material.opacity = beat
          pulse93.scale.setScalar(0.32 + beat * 0.74)
          rig.pose(protect ? 'guard' : 'cast', p)
        } else if (hop) rig.pose('sprint', travel)
        else if (act) rig.pose(protect ? 'guard' : 'cast', p)
        else rig.play('idle')
        rig.tick(Math.max(0, Math.min(0.06, t - allyTime)))
        allyTime = t
      }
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
      const strike = attack
        ? weapon === 'Arc'
          ? impulse(0.08, 0.2, 0.58, p)
          : weapon === 'Marteau'
            ? impulse(0.25, 0.42, 0.86, p)
            : playing.thrust
              ? impulse(0.25, 0.42, 0.72, p)
              : impulse(0.18, 0.42, 0.9, p)
        : 0
      const damage =
        playing?.units[i].hp < previous[i].hp ? impulse(0.41, 0.54, 0.91, p) : 0
      const block =
        weapon === 'Bouclier' || playing?.units[i].shield < previous[i].shield
          ? impulse(0.08, 0.39, 0.95, p)
          : 0
      const heal = weapon === 'Soin' ? impulse(0.06, 0.4, 0.92, p) : 0
      const [tx, tz] = spots[playing?.target] || spots[i]
      const caster = !i && (job === 2 || job === 4)
      const rogue = (!i && job === 1) || units[i].name === 'Assassin'
      const jump =
        attack && !caster && weapon !== 'Arc'
          ? impulse(0.13, 0.294, 0.437, p) *
            (weapon === 'Marteau' ? 1.32 : rogue ? 0.29 : 0.67)
          : 0
      const travelTime =
        rogue && attack ? impulse(0.235, 0.413, 0.804, p) : strike
      const leap =
        weapon === 'Arc'
          ? 0
          : caster
            ? 0.072 * strike
            : travelTime *
                Math.max(
                  0.18,
                  1 -
                    (rogue ? 1.64 : 2.17) /
                      Math.max(0.1, Math.hypot(tx - x, tz - z)),
                ) -
              wind * 0.026
      const [ax, az] = spots[playing?.actor] || spots[i]
      const push =
        (damage * (playing?.lethal ? 0.82 : playing?.weak ? 0.63 : 0.36)) /
        Math.max(0.5, Math.hypot(x - ax, z - az))
      const incoming = playing?.target === i && playing?.actor !== i
      const evade = incoming && playing.evade ? impulse(0.16, 0.42, 0.8, p) : 0
      const parry =
        incoming && playing.blocked ? impulse(0.23, 0.437, 0.68, p) : 0
      const angle = Math.atan2(tx - ax, tz - az)
      const sidestep =
        (rogue && attack ? 1.06 * Math.sin(travelTime * Math.PI) : 0) +
        evade * 1.09 -
        parry * 0.29
      const bx =
        x + (tx - x) * leap + push * (x - ax) + Math.cos(angle) * sidestep
      const bz =
        z +
        (tz - z) * leap +
        push * (z - az) +
        (i ? -1 : 1) * 0.38 * arrival -
        Math.sin(angle) * sidestep
      const rise =
        0.19 * victory +
        0.6 * reveal +
        0.17 * evade +
        arrival * 1.05 +
        heal * 0.25 +
        jump +
        (jumpSeats ? 2.45 : pieces[i].actor ? 0.15 : 0.66) * hop +
        strike * (weapon === 'Arc' ? 0 : caster ? 0.48 : rogue ? 0.42 : 0.61)
      shadow.position.set(bx, -0.03 + strike * 0.42, bz)
      shadow.scale.setScalar(scale)
      shadow.material.opacity = 0.8 - 0.3 * rise
      m.position.set(bx, -0.032 + rise, bz)
      const stature =
        scale *
        (1 +
          (1 - reveal) *
            (slot === 0 ? 0 : slot === 2 || slot === 6 ? 0.02 : 0.07))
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
      const stride = Math.atan2(a - u, b - v) - base
      const aim = attack ? angle : angle + Math.PI
      const turn = Math.atan2(Math.sin(aim - base), Math.cos(aim - base))
      m.rotation.set(
        (i ? 1 : -1) * (0.18 * strike - 0.1 * wind - 0.26 * damage),
        base * (1 - reveal) +
          reveal * (i === 1 ? 0.26 : -0.26) +
          (strike +
            0.87 * parry +
            0.32 * evade +
            (incoming && !playing.blocked && !playing.evade
              ? impulse(0.04, 0.39, 0.91, p)
              : 0)) *
            turn +
          side *
            (0.8 * arrival +
              (pieces[i].actor ? 0.12 : 0.54) * strike -
              0.47 * wind +
              0.2 * death) +
          (pieces[i].actor
            ? Math.atan2(Math.sin(stride), Math.cos(stride)) *
              Math.min(1, hop * 1.72)
            : 0.22 * hop),
        side *
          (death * (pieces[i].actor ? 0 : 1.57) +
            damage * 0.18 +
            evade * 0.31 -
            parry * 0.22),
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
      const piece = pieces[i]
      if (piece.actor) {
        const rig = piece.actor.userData
        if (opts.reduced) rig.play('idle')
        else if (death && !recalled) rig.pose('fall', (p - 0.49) / 0.37)
        else if (evade) rig.pose('dodge', p)
        else if (parry || weapon === 'Bouclier') rig.pose('guard', p)
        else if (playing?.units[i].hp < previous[i].hp && p >= 0.41)
          rig.pose('hit', (p - 0.41) / 0.54)
        else if (heal || weapon === 'Arc') rig.pose('cast', p)
        else if (attack)
          rig.pose(
            weapon === 'Marteau'
              ? 'heavy'
              : playing.thrust
                ? 'thrust'
                : 'attack',
            p,
          )
        else if (hop) rig.pose('sprint', travel)
        else rig.play('idle')
        rig.tick(
          opts.reduced
            ? 0
            : Math.min(0.1, t - (piece.prevTime ?? t)) * (opts.fast ? 1.6 : 1),
        )
        if (weapon === 'Arc' && rig.shape === 'Bow' && !opts.reduced) {
          const pull = impulse(0.015, 0.149, 0.38, p)
          rig.grip.rotateX(-0.93 * pull)
          rig.offHand.rotation.z = 0.81 * pull
        }
        piece.prevTime = t
      } else {
        updateFigure(m, t, pose)
        flourish(
          m,
          i ? null : job,
          p,
          strike,
          parry,
          evade,
          reveal,
          !i && playing?.ultimate != null,
          reveal > 0,
        )

        posture(
          m,
          weapon,
          wind,
          strike,
          parry,
          evade,
          hop,
          death,
          p,
          playing?.thrust,
        )
      }
      if (entrance) {
        lit.color.setHex(tone)
        lit.intensity = 31 * entrance
        lit.position.set(0, 2, 1.4)
      }
      if (playing?.target === i && p < 1) {
        lit.position.set(x, 2, z)
        lit.intensity = 22 * Math.exp(-((p - 0.45) ** 2) / 0.024)
      }
    })
    // Even when a slow device skips an impact frame, draw the crest once.
    let phase = opts.reduced ? 0.465 : p
    if (playing && !finaleClip) {
      if (playing.repeated && !opts.reduced)
        phase = p < 0.62 ? p * 0.96 : (p - 0.62) / 0.38
      if (!playing.crested && p > 0.44) {
        phase = 0.465
        playing.crested = true
      }
    }
    castEffect(playing, phase, spots, previous, units[playing?.actor]?.slot)
    blockContact(playing, p, pieces)
    slash(playing, p, pieces[playing?.actor]?.actor, lit.color)
    drama(
      pieces,
      units,
      previous,
      playing,
      t,
      p,
      opts.reduced ? 1 : (ms - splitStart) / splitDuration,
      tone,
      entrance,
    )
    direct(camera, pieces, playing, p, entrance, opts)
    openingShot(u94, camera, merging || opts.fixedCamera || !!bossTitle)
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
    split(next, duration = 650) {
      if (opts.reduced) return
      splitStart = performance.now()
      splitDuration = duration
      wheel.split(next, duration)
      dirty = true
    },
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
      return radialHit(
        canvas.getBoundingClientRect(),
        x,
        y,
        split,
        'card',
        hasRune,
      )
    },
    innerHit(x, y) {
      return radialHit(
        canvas.getBoundingClientRect(),
        x,
        y,
        split,
        'inner',
        hasRune,
      )
    },
    coreHit(x, y) {
      return radialHit(
        canvas.getBoundingClientRect(),
        x,
        y,
        split,
        'core',
        hasRune,
      )
    },
    focus(slot) {
      wheel.focus(slot)
      dirty = true
    },
    assemble(merge) {
      merging = merge
      if (!opts.reduced) {
        opening = true
        entry = performance.now()
        wheel.assemble(introTime(opts, merge), merge)
        dirty = true
      }
    },
    settle94() {
      opening = false
      entry = -2000
      wheel.settle94()
      dirty = true
    },
    resize: invalidate,
  }
}
