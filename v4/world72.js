import { landscape } from './landscape12.js'
import { available } from './saga10.js'
import { country } from './land94.js'
import { support, party, look90, active } from './company90.js'
import { beacons } from './beacons88.js'
import { atmosphere } from './sky88.js'
import { scenery74 } from './scenery74.js'
import * as T from 'three'
import { terrain72, height72, xy72, paint72 } from './terrain72.js'
import { actor72 } from './actors72.js'
const clamp = T.MathUtils.clamp
const hex = (cell, level = 0.017) => {
  const [x, z] = xy72(cell)
  return new T.Vector3(x, height72(cell) + level, z)
}
function medallion(goal = false) {
  const board = document.createElement('canvas')
  board.width = board.height = 96
  const c = board.getContext('2d')
  if (goal) {
    c.shadowColor = '#62320d'
    c.shadowBlur = 6
    c.beginPath()
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8,
        r = i % 2 ? 17 : i % 4 ? 26 : 41
      c.lineTo(48 + r * Math.sin(a), 48 + r * Math.cos(a))
    }
    c.closePath()
    c.fillStyle = '#ffcb42'
    c.strokeStyle = '#4d202b'
    c.lineWidth = 7
    c.stroke()
    c.fill()
    c.beginPath()
    c.arc(48, 48, 9, 0, Math.PI * 2)
    c.fillStyle = '#fffbea'
    c.fill()
  } else {
    c.shadowColor = '#180d21'
    c.shadowBlur = 6
    c.fillStyle = '#26162a'
    c.beginPath()
    c.moveTo(48, 6)
    c.lineTo(81, 48)
    c.lineTo(48, 91)
    c.lineTo(15, 48)
    c.closePath()
    c.lineWidth = 7
    c.strokeStyle = '#ffdc87'
    c.fill()
    c.stroke()
    c.fillStyle = '#fff4c9'
    c.beginPath()
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        r = i % 2 ? 7 : 22
      c.lineTo(48 + r * Math.sin(a), 48 + r * Math.cos(a))
    }
    c.fill()
  }
  const t = new T.CanvasTexture(board)
  t.colorSpace = T.SRGBColorSpace
  return t
}
export function world72(canvas, onHex, opts = {}) {
  const scene = new T.Scene()
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: !opts.low,
    alpha: false,
    powerPreference: 'low-power',
  })
  renderer.setClearColor(0x161125)
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 95)
  const clock = { value: 0 },
    material = paint72(clock)
  scene.add(new T.HemisphereLight(0xfff0da, 0xb5b0d7, 1.71))
  const key = new T.DirectionalLight(0xffdc9e, 2.38)
  key.position.set(-5, 7, 3)
  const rim = new T.DirectionalLight(0xbde9ff, 1.33)
  rim.position.set(1, 4, -4)
  scene.add(key, rim)
  const sky = atmosphere(scene, clock, opts, material, key, rim)
  const vistas = landscape(scene, clock, opts)
  const lamps = beacons(scene, clock)
  const province = country(scene, clock, opts.low)
  const scenery = scenery74(scene, clock, opts.low)
  const tiles = new Map(),
    units = new Map(),
    materials = [],
    geometries = []
  const pad = new T.CylinderGeometry(0.376, 0.415, 0.066, 24),
    jewel = new T.TorusGeometry(0.354, 0.027, 6, 36),
    spot = new T.RingGeometry(0.84, 0.923, 6, 1, Math.PI / 6)

  const dot = new T.CircleGeometry(0.074, 10)
  geometries.push(pad, jewel, spot, dot)
  const mat = (color) => {
    const m = new T.MeshBasicMaterial({ color, side: T.DoubleSide })
    materials.push(m)
    return m
  }
  const dark = mat(0x221b26),
    red = mat(0xff5d35),
    blue = mat(0x63ffe5),
    ivory = mat(0xffed94)
  const token = medallion(),
    star = medallion(true)
  const icon = new T.SpriteMaterial({
    map: token,
    depthTest: false,
    transparent: true,
    depthWrite: false,
  })
  const questIcon = icon.clone()
  questIcon.map = star
  materials.push(icon, material, questIcon)
  const mesh = (g, m, p = scene) => {
    const obj = new T.Mesh(g, m)
    p.add(obj)
    return obj
  }
  const horizontal = (obj) => {
    obj.rotation.x = -Math.PI * 0.5
    return obj
  }
  const trail = new T.Group()
  scene.add(trail)
  const heroRing = horizontal(mesh(spot, blue))
  const aim = horizontal(mesh(spot, ivory))
  const dash = mat(0xff9a62)
  const shots = new T.Raycaster()
  const keys = new Map()
  const focus = new T.Vector3(),
    desired = new T.Vector3()
  let radius = 6.65,
    goalRadius = 6.65,
    azimuth = 0,
    heading = 0
  let w,
    seen,
    byId,
    initialized = false,
    oldTime = 0,
    frameId,
    disposed = false,
    flying = null
  let ww = 0,
    hh = 0,
    dirty = true,
    dragged = false,
    grip
  const markers = []
  function tile(c) {
    const visible = seen.has(c.id)
    const sig = visible
      ? (c.land || c.terrain) +
        '|' +
        (c.site?.kind || '') +
        '|' +
        (c.site?.done || false)
      : '?'
    const existing = tiles.get(c.id)
    if (existing?.userData.sig === sig) return
    if (existing) {
      existing.geometry.dispose()
      scene.remove(existing)
    }
    let tileCell = c
    if (visible && ['water', 'bridge'].includes(c.terrain)) {
      const [x, z] = xy72(c)
      const banks = c.near
        .map((i) => byId.get(i))
        .filter((n) => !['water', 'bridge'].includes(n.terrain))
        .map((n) => {
          const [u, v] = xy72(n)
          return Math.atan2(v - z, u - x)
        })
      tileCell = { ...c, banks }
    }
    const obj = mesh(terrain72(tileCell, !visible, c.site?.done), material)
    obj.userData = { id: c.id, sig }
    tiles.set(c.id, obj)
  }
  function piece(id, type) {
    let p = units.get(id)
    if (p) return p
    const root = new T.Group()
    root.name = type
    scene.add(root)
    mesh(pad, dark, root)
    horizontal(
      mesh(
        jewel,
        id === 'hero' || String(id).startsWith('ally:') ? blue : red,
        root,
      ),
    ).position.y = 0.046

    p = { root, id, type, actor: null, move: null, slot: null }
    units.set(id, p)
    actor72(type, 'map', String(id).startsWith('ally:'))
      .then((model) => {
        if (disposed || units.get(id) !== p) {
          model.userData.dispose()
          return
        }
        p.actor = model
        model.position.y = 0.056
        model.scale.setScalar(id === 'hero' ? 1.33 : 1.13)
        root.add(model)
        model.userData.equip(
          id === 'hero'
            ? w.look || {}
            : String(id).startsWith('ally:')
              ? look90(support(w))
              : {},
        )
        if (p.move || (id === 'hero' && flying)) model.userData.play('walk')
        dirty = true
      })
      .catch((error) => console.warn('Figurine', type, error))
    return p
  }
  function stand(id) {
    const c = byId.get(id)
    const pos = hex(c, 0.053)
    if (c.site && !['bridge', 'water'].includes(c.terrain))
      pos.z += c.site.kind === 'village' ? 0.68 : 0.39
    return pos
  }
  function orient(p, v) {
    if (v.lengthSq() > 0.00001) p.root.rotation.y = Math.atan2(v.x, v.z)
  }
  function markRoute(selected, path) {
    trail.clear()
    if (!w.surface && !path.length) {
      for (const u of w.enemies) {
        if (!seen.has(u.pos) || !seen.has(u.next) || u.pos === u.next) continue
        const a = hex(byId.get(u.pos), 0.085),
          b = hex(byId.get(u.next), 0.085)
        for (let i = 0; i < 3; i++) {
          const bead = horizontal(mesh(dot, dash, trail))
          bead.position.lerpVectors(a, b, 0.36 + 0.145 * i)
          bead.scale.setScalar(0.54 + 0.24 * i)
        }
      }
    }
    aim.material = w.danger ? red : ivory
    aim.visible = byId.has(selected)
    if (aim.visible) {
      aim.position.copy(hex(byId.get(selected), 0.057))
      if (!seen.has(selected)) aim.position.y = 0.23
    }
    let last = hex(byId.get(w.pos), 0.06)
    for (const id of path) {
      const c = byId.get(id)
      if (!c) continue
      const to = hex(c, 0.06)
      if (!seen.has(id)) to.y = 0.25
      for (let j = 1; j <= 4; j++) {
        const o = horizontal(mesh(dot, w.danger ? red : ivory, trail))
        o.position.lerpVectors(last, to, j * 0.2)
        o.position.y = Math.max(last.y, to.y)
      }
      last = to
    }
  }
  let cryptFloor
  function show(state, selected = null, path = []) {
    duelAt = 0
    if (!flying && initialized) action('idle')
    w = state
    sky.change(w)
    vistas.show(w)
    lamps.show(w)
    byId = new Map(w.cells.map((c) => [c.id, c]))
    seen = new Set(w.seen)
    seen.add(w.pos)
    for (const [id, t] of tiles)
      if (!byId.has(id)) {
        t.geometry.dispose()
        scene.remove(t)
        tiles.delete(id)
      }
    if (w.surface && !cryptFloor) {
      const g = terrain72({ q: 0, r: 0, id: 81, terrain: 'cryptFloor' }, false)
      geometries.push(g)
      cryptFloor = mesh(g, material)
    }
    if (cryptFloor) cryptFloor.visible = !!w.surface
    for (const c of w.cells) tile(c)
    scenery.show(tiles)
    province.update(w, seen, tiles)
    for (const m of markers) scene.remove(m)
    markers.length = 0
    for (const c of w.cells) {
      const goal = w.goal === c.id
      if (
        !seen.has(c.id) ||
        (!goal && (!c.site || (c.site.done && !available(w, c.site.key)))) ||
        c.id === w.pos
      )
        continue
      const mark = new T.Sprite(goal ? questIcon : icon)
      mark.position.copy(
        hex(
          c,
          {
            village: 1.37,
            fort: 2.24,
            tower: 1.61,
            shrine: 1.07,
            camp: 0.72,
            chest: 0.73,
            ruin: 1.12,
            cave: 1.03,
            mine: 1.03,
            mill: 1.55,
          }[c.site?.kind] || 1.53,
        ),
      )
      mark.position.z -= 0.21
      mark.userData.y = mark.position.y
      mark.userData.id = c.id
      mark.scale.setScalar(goal ? 0.66 : 0.38)
      mark.renderOrder = 5
      scene.add(mark)
      markers.push(mark)
    }
    const player = piece('hero', 'knight')
    if (!flying) {
      player.root.position.copy(stand(w.pos))
      heroRing.position.copy(hex(byId.get(w.pos), 0.03))
      player.slot = w.pos
    }
    player.actor?.userData.equip(w.look || {})
    const live = new Set(['hero'])
    const companion = support(w)
    if (companion) {
      const key = 'ally:' + companion.id
      const friend = piece(key, party[companion.id].type)
      friend.actor?.userData.equip(look90(companion))
      friend.root.scale.setScalar(0.8)
      friend.root.rotation.y = 0.36
      friend.slot = w.pos
      live.add(key)
    }
    for (const enemy of w.enemies) {
      if (!seen.has(enemy.pos) || enemy.pos === w.pos) continue
      const p = piece(enemy.id, enemy.type)
      live.add(enemy.id)
      const dest = stand(enemy.pos)
      if (p.slot !== null && p.slot !== enemy.pos && !opts.reduced) {
        p.move = { t: 0, from: p.root.position.clone(), to: dest }
        p.actor?.userData.play('walk')
        orient(p, dest.clone().sub(p.root.position))
      } else if (!p.move) {
        p.root.position.copy(dest)
        orient(p, player.root.position.clone().sub(dest))
      }
      p.slot = enemy.pos
    }
    for (const [id, p] of units)
      if (!live.has(id)) {
        p.actor?.userData.dispose()
        scene.remove(p.root)
        units.delete(id)
      }
    material.uniforms.planning.value = Number(path.length > 0)
    markRoute(selected, path || [])
    if (!initialized) {
      initialized = true
      center()
      radius = goalRadius
      focus.copy(desired)
    }
    dirty = true
    frame(performance.now(), true)
  }
  function center(id = w.pos) {
    if (!byId?.has(id)) return
    // Recentrer rétablit le nord, repère des indications du journal.
    if (arguments.length === 0) {
      heading = Math.round(azimuth / (2 * Math.PI)) * 2 * Math.PI
      goalRadius = w.surface ? 7.8 : 6.65
    }
    desired.copy(hex(byId.get(id), 0.11))
    if (w.surface && goalRadius >= 7.5) desired.set(0.28, 0.11, -2.05)
    dirty = true
  }
  function framePath(ids) {
    if (!ids.length || w.surface) return
    const box = new T.Box3()
    for (const id of [w.pos, ...ids]) box.expandByPoint(hex(byId.get(id)))
    box.getCenter(desired)
    const span = box.getSize(new T.Vector3())
    const dx = Math.abs(Math.cos(heading)),
      dz = Math.abs(Math.sin(heading))
    const ratio = canvas.clientWidth / Math.max(1, canvas.clientHeight)
    goalRadius = Math.max(
      6.65,
      (span.x * dx + span.z * dz + 2.6) * 1.13,
      (span.x * dz + span.z * dx + 3) * ratio * 1.95,
    )
    dirty = true
  }
  function zoom(dir) {
    goalRadius = clamp(goalRadius * Math.pow(0.8, dir), 3.7, 23)
    dirty = true
  }
  function rotate(dir) {
    heading += (Math.PI / 3) * dir
    dirty = true
  }
  let duelAt = 0
  function action(name) {
    if (opts.reduced) return
    if (name === 'attack') {
      duelAt = performance.now()
      desired.copy(stand(w.pos))
    }
    units.get('hero')?.actor?.userData.play(name)
    units.get('ally:' + active(w))?.actor?.userData.play(name)
    dirty = true
  }
  function progress(state) {
    w.pos = state.pos
    w.spent = state.spent
    w.hours = state.hours
    w.steps = state.steps
    w.seen = state.seen.slice()
    for (const id of w.seen)
      if (!seen.has(id)) {
        seen.add(id)
        tile(byId.get(id))
      }
    sky.change(w)
    lamps.show(w)
    scenery.show(tiles)
    province.update(w, seen, tiles)
    vistas.show(w)
    dirty = true
  }
  function walk(ids, revealed = [], pace = 0, more = false) {
    if (!ids.length || disposed || flying) return Promise.resolve()
    oldTime = performance.now()
    const player = units.get('hero')
    const points = [player.root.position.clone(), ...ids.map(stand)]
    if (!w.surface) goalRadius = pace === 1 ? 6.25 : 5.25
    const duration = opts.reduced ? 0 : pace === 1 ? 0.19 : 0.57
    action(pace === 1 ? 'sprint' : 'walk')
    heroRing.visible = false
    return new Promise((resolve) => {
      flying = {
        points,
        duration,
        more,
        resolve,
        t: 0,
        ids,
        revealed: revealed.filter((n) => !seen.has(n)),
        cursor: 0,
      }
      dirty = true
    })
  }
  function step(p, dt) {
    p.t += dt
    const last = p.points.length - 1
    const time = p.duration ? Math.min(last, p.t / p.duration) : last
    const i = Math.min(last - 1, Math.floor(time)),
      a = p.points[i],
      b = p.points[i + 1]
    if (!opts.reduced && p.cursor <= i && p.revealed.length) {
      p.cursor = i + 1
      const next = byId.get(p.ids[i])
      p.revealed = p.revealed.filter((id) => {
        const c = byId.get(id),
          x = c.q - next.q,
          z = c.r - next.r
        if (Math.max(Math.abs(x), Math.abs(z), Math.abs(x + z)) > 2) return true
        seen.add(id)
        tile(c)
        return false
      })
      scenery.show(tiles)
      province.update(w, seen, tiles)
    }
    const hero = units.get('hero')
    hero.root.position.lerpVectors(a, b, time - i)
    hero.root.position.y += Math.sin(Math.PI * (time - i)) * 0.091
    orient(hero, b.clone().sub(a))
    desired.copy(hero.root.position).addScaledVector(b.clone().sub(a), 0.17)
    if (w.surface && goalRadius >= 7.5) desired.set(0.28, 0.11, -2.05)
    if (time === last) {
      hero.slot = p.ids.at(-1)
      heroRing.position.copy(hex(byId.get(hero.slot), 0.03))
      heroRing.visible = true
      if (!p.more) action('idle')
      flying = null
      p.resolve()
    }
  }
  function frame(now, force = false) {
    if (disposed) return
    if (!force) frameId = requestAnimationFrame(frame)
    if (
      !initialized ||
      document.hidden ||
      document.body.classList.contains('inStudio81') ||
      (!flying && document.body.classList.contains('inTour11')) ||
      !canvas.clientWidth ||
      !canvas.clientHeight
    )
      return
    const dt = force ? 0 : clamp((now - oldTime) / 1000, 0, 0.25)
    if (
      !force &&
      !dirty &&
      !flying &&
      (opts.reduced || dt < (opts.low ? 0.031 : 0.015))
    )
      return
    oldTime = now
    dirty = false
    if (flying) step(flying, dt)
    if (!opts.reduced) clock.value += dt
    const speed = opts.reduced ? 1 : 1 - Math.exp(-dt * 12)
    radius += (goalRadius - radius) * speed
    azimuth += (heading - azimuth) * speed
    focus.lerp(desired, speed)
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    if (ww !== width || hh !== height) {
      ww = width
      hh = height
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, opts.low ? 1 : 1.75),
      )
      renderer.setSize(ww, hh, false)
    }
    const duel =
      duelAt && !opts.reduced && !opts.fixedCamera
        ? T.MathUtils.smoothstep(now - duelAt, 0, 760)
        : 0
    const ext =
      (radius + (3.05 - radius) * duel) *
      0.5 *
      Math.max(1, (width / height) * 0.83)
    camera.left = -ext
    camera.right = ext
    camera.top = (ext * hh) / ww
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    const incline = clamp(1.31 - radius * 0.063, 0.3, 1.15) + duel * 0.83
    camera.position
      .set(
        23 * Math.sin(azimuth + duel * 0.35) * incline,
        22,
        23 * Math.cos(azimuth + duel * 0.35) * incline,
      )
      .add(focus)
    camera.lookAt(focus)
    for (const p of units.values()) {
      if (p.move) {
        const m = p.move
        m.t += dt
        p.root.position.lerpVectors(m.from, m.to, Math.min(1, m.t / 0.4))
        if (m.t > 0.4) {
          p.actor?.userData.play('idle')
          p.move = null
          orient(
            p,
            units.get('hero').root.position.clone().sub(p.root.position),
          )
        }
      }
      if (String(p.id).startsWith('ally:')) {
        const h = units.get('hero').root
        p.root.position.copy(h.position)
        p.root.position.x -= 0.68
        p.root.position.z -= 0.18
        if (flying) p.root.rotation.y = h.rotation.y
      }
      p.actor?.userData.tick(opts.reduced ? 0 : dt)
    }
    for (const m of markers)
      m.position.y =
        m.userData.y + 0.047 * Math.sin(clock.value * 2.7 + m.position.x)
    province.tick(camera)
    scenery.tick()
    vistas.tick(dt)
    renderer.render(scene, camera)
  }
  function pick(e) {
    const b = canvas.getBoundingClientRect()
    shots.setFromCamera(
      {
        x: ((e.clientX - b.left) / b.width) * 2 - 1,
        y: 1 - ((e.clientY - b.top) / b.height) * 2,
      },
      camera,
    )
    const mark = shots.intersectObjects(markers, false)[0]
    if (mark) return mark.object.userData.id
    for (const p of units.values())
      if (shots.intersectObject(p.root, true).length) return p.slot
    return shots.intersectObjects(Array.from(tiles.values()), false)[0]?.object
      .userData.id
  }
  function pair() {
    const [a, b] = keys.values()
    return {
      dist: Math.hypot(a.x - b.x, a.y - b.y),
      angle: Math.atan2(a.y - b.y, a.x - b.x),
    }
  }
  const handlers = {
    pointerdown(e) {
      if (flying || !w) return
      canvas.setPointerCapture(e.pointerId)
      keys.set(e.pointerId, { x: e.clientX, y: e.clientY })
      dragged = keys.size > 1
      if (keys.size === 2) grip = pair()
    },
    pointermove(e) {
      const p = keys.get(e.pointerId)
      if (!p) return
      let dx = e.clientX - p.x,
        dy = e.clientY - p.y
      if (!dragged && Math.hypot(dx, dy) < 7) return
      dragged = true
      p.x = e.clientX
      p.y = e.clientY
      if (keys.size === 2) {
        const n = pair()
        goalRadius = clamp(
          (goalRadius * grip.dist) / Math.max(1, n.dist),
          3.7,
          23,
        )
        const d = grip.angle - n.angle
        heading += Math.atan2(Math.sin(d), Math.cos(d))
        grip = n
      } else {
        const f = (camera.right - camera.left) / ww
        dy *= 1.33
        desired.x = clamp(
          desired.x - f * (dx * Math.cos(azimuth) + dy * Math.sin(azimuth)),
          -15,
          15,
        )
        desired.z = clamp(
          desired.z - f * (-dx * Math.sin(azimuth) + dy * Math.cos(azimuth)),
          -14,
          14,
        )
      }
      dirty = true
    },
    pointerup(e) {
      if (!keys.delete(e.pointerId) || dragged || flying) return
      const id = pick(e)
      if (id != null) onHex(id)
    },
    lostpointercapture(e) {
      keys.delete(e.pointerId)
    },
    pointercancel(e) {
      keys.delete(e.pointerId)
    },
    wheel(e) {
      e.preventDefault()
      zoom(-Math.sign(e.deltaY) * 0.63)
    },
  }
  canvas.style.touchAction = 'none'
  for (const [type, fn] of Object.entries(handlers))
    canvas.addEventListener(type, fn, { passive: false })
  const resize = new ResizeObserver(() => (dirty = true))
  resize.observe(canvas)
  frameId = requestAnimationFrame(frame)
  function destroy() {
    if (disposed) return
    disposed = true
    flying?.resolve()
    cancelAnimationFrame(frameId)
    resize.disconnect()
    for (const [type, fn] of Object.entries(handlers))
      canvas.removeEventListener(type, fn)
    for (const p of units.values()) p.actor?.userData.dispose()
    for (const item of tiles.values()) item.geometry.dispose()
    for (const resource of [...materials, ...geometries, token, star])
      resource.dispose()
    sky.dispose()
    lamps.dispose()
    province.dispose()
    vistas.dispose()
    scenery.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return {
    show,
    walk,
    progress,
    action,
    zoom,
    rotate,
    center,
    framePath,
    destroy,
  }
}
