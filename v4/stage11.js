import { canopy } from './land94.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { actor72 } from './actors72.js'
import { models74 } from './models74.js'

const points = [
  [0, 2.1],
  [-2.65, -0.05],
  [2.65, -0.05],
  [0, -2.35],
]
const vec = (x, y, z) => new T.Vector3(x, y, z)
export function stage(canvas, loc, w, reduced, pins) {
  const indoor = !!loc.enemy,
    wet = loc.key === 'bell',
    warm = loc.key === 'east'
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 4, -4, 0.1, 65)
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
  })
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  const sky = wet ? 0x123342 : indoor ? 0x2e213e : warm ? 0x754533 : 0x36435c
  scene.background = new T.Color(sky)
  scene.fog = new T.Fog(sky, 14, 24)
  const sun = new T.DirectionalLight(0xffe1b5, 1.95)
  sun.position.set(-5, 7, 3)
  const edge = new T.DirectionalLight(warm ? 0xff9358 : 0x84cdff, 2.6)
  edge.position.set(1, 3, -4)
  scene.add(sun, edge, new T.HemisphereLight(0xffecd4, 0x776293, 0.92))
  const geometries = [],
    materials = [],
    batches = new Map()
  function stone(geom, color, x, y, z, ry = 0, rz = 0) {
    geom.rotateZ(rz).rotateY(ry).translate(x, y, z)
    if (!batches.has(color)) batches.set(color, [])
    batches.get(color).push(geom)
  }
  const box = (color, x, y, z, a, b, c, rot = 0) =>
    stone(new T.BoxGeometry(a, b, c), color, x, y, z, rot)
  const cyl = (color, x, y, z, r, h) =>
    stone(new T.CylinderGeometry(r, r, h, 20), color, x, y, z)
  const gold = 0xb57c40,
    rock = wet ? 0x354953 : indoor ? 0x40394d : 0x584749
  box(rock, 0, -0.27, 0, 20, 0.4, 20)
  for (let i = -9; i <= 9; i++)
    for (let j = -10; j <= 11; j++) {
      const x = i * 0.82 + (j % 2) * 0.41,
        z = j * 0.54
      const shade = Math.abs(Math.sin(i * 9 + j * 44))
      box(
        [rock, rock + 0x090909, rock + 0x131313][Math.floor(shade * 2.99)],
        x,
        -0.06,
        z,
        0.803,
        0.1,
        0.521,
      )
    }
  const library = models74(),
    mat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide })
  materials.push(mat)
  const crowns = new Map()
  function prop(name, x, z, s, angle = 0) {
    if (name.startsWith('Bois35') && !crowns.has(name)) {
      const g = canopy(library[name], name === 'Bois35Meleze')
      crowns.set(name, g)
      geometries.push(g)
    }
    const m = new T.Mesh(crowns.get(name) || library[name], mat)
    m.position.set(x, 0, z)
    m.scale.setScalar(s)
    m.rotation.y = angle
    scene.add(m)
  }
  if (indoor) {
    for (let i = -3; i <= 3; i++) {
      const x = i * 2.45
      for (const dx of [-1, 1]) {
        const u = x + dx
        cyl(rock, u, 1.2, -4.5, 0.23, 2.4)
        for (const y of [0.14, 2.32]) cyl(gold, u, y, -4.5, 0.31, 0.16)
      }
      for (let a = 0; a < 15; a++) {
        const t = ((a + 0.5) * Math.PI) / 15
        stone(
          new T.BoxGeometry(0.37, 0.235, 0.59),
          a === 7 ? gold : rock + 0x181818,
          x + Math.cos(t),
          2.42 + Math.sin(t),
          -4.5,
          0,
          t,
        )
      }
      box(wet ? 0x145970 : 0x1e1327, x, 1.6, -5.3, 1.87, 3.8, 0.22)
    }
    for (let i = 0; i < 6; i++)
      prop('Ruines', i % 2 ? 4.7 : -4.7, -3 + Math.floor(i / 2) * 3, 5, i)
  } else {
    for (let i = -4; i <= 4; i++)
      prop(i % 2 ? 'Tour' : 'Bois35Meleze', i * 1.9, -6, 7 + Math.abs(i % 3), i)
    prop(warm ? 'Fontaine' : 'Puits', 0, -3.39, 3.8, 0.24)
    prop('Banc310', -2.27, -1.28, 5, 0.31)
    prop('Jardin', 2.45, -1.18, 5, -0.19)
    prop('Charrette36', -2.72, 1.45, 3.75, 0.27)
    prop('Cagette36', 2.83, 1.67, 4, 0.27)
    prop('Tonneaux310', 2.34, 1.32, 4.4, 0.15)
    for (const dir of [-1, 1]) {
      prop('Bouquet3', dir * 1.78, -2.16, 4.5, 0.4)
      prop('Bouquet1', dir * 2.26, 2.24, 3.7, 0.1)
    }
    prop(warm ? 'Tour' : 'Auberge', 0, -4.5, 6.6)
    for (const sign of [-1, 1]) {
      prop(warm ? 'Colombages' : 'Pecheur', sign * 3.1, -2.55, 7, -sign * 0.45)
      prop('Chalet-03', sign * 5, 1.8, 7, -sign * 1.2)
      prop('Bois35Erable', sign * 1.83, -3.15, 5)
      prop('Bois35Prunier', sign * 3.3, 2.5, 4.6)
    }
  }
  for (const [x, z] of points) {
    cyl(gold, x, 0, z, 0.96, 0.04)
    cyl(rock, x, 0.025, z, 0.89, 0.035)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      box(
        gold,
        x + 0.77 * Math.sin(a),
        0.045,
        z + 0.77 * Math.cos(a),
        0.05,
        0.02,
        0.13,
        a,
      )
    }
  }
  for (const sign of [-1, 1])
    for (const side of [-1, 1]) {
      const x = sign * 1.51,
        z = side * 1.56
      cyl(rock, x, 0.38, z, 0.18, 0.76)
      cyl(gold, x, 0.78, z, 0.24, 0.1)
      cyl(wet ? 0x76ffff : 0xffdc83, x, 0.96, z, 0.105, 0.32)
      const l = new T.PointLight(wet ? 0x4afaff : 0xff8a30, 5, 3.6)
      l.position.set(x, 1.06, z)
      scene.add(l)
    }
  for (const [color, list] of batches) {
    const g = mergeGeometries(list)
    const m = new T.MeshStandardMaterial({
      color,
      roughness: 0.72,
      metalness: color === gold ? 0.43 : 0,
    })
    scene.add(new T.Mesh(g, m))
    geometries.push(g)
    materials.push(m)
    list.forEach((a) => a.dispose())
  }
  batches.clear()
  const motes = new T.BufferGeometry().setFromPoints(
    Array.from({ length: 80 }, (_, i) =>
      vec(4 * Math.sin(i * 76), (i % 19) * 0.14, 4 * Math.cos(i * 36)),
    ),
  )
  const moteMat = new T.PointsMaterial({
    color: wet ? 0x84ffff : 0xffda86,
    size: 0.038,
  })
  const dust = new T.Points(motes, moteMat)
  scene.add(dust)
  geometries.push(motes)
  materials.push(moteMat)
  let dirty = true,
    done = false,
    focus = false,
    idx = loc.path.at(-1) ?? 0,
    frame,
    prev = 0,
    zoom = 0
  const actors = [],
    lead = new T.Group(),
    guide = new T.Group()
  for (const g of [lead, guide]) {
    const geo = new T.CircleGeometry(0.51, 24),
      m = new T.MeshBasicMaterial({
        transparent: true,
        opacity: 0.43,
        color: 0x0a0710,
      })
    const shade = new T.Mesh(geo, m)
    shade.rotation.x = -Math.PI / 2
    g.add(shade)
    scene.add(g)
    geometries.push(geo)
    materials.push(m)
  }
  const goal = () => vec(points[idx][0] - 0.52, 0.075, points[idx][1] + 0.18)
  const position = () =>
    guide.position.set(points[idx][0] + 0.53, 0.075, points[idx][1] - 0.16)
  lead.position.copy(goal())
  position()
  guide.rotation.y = -0.85
  Promise.all(
    [actor72('knight', 'battle'), actor72(loc.model, 'battle', true)].map(
      async (p, i) => {
        const a = await p
        if (done) return a.userData.dispose()
        dirty = true
        actors[i] = a
        if (!i)
          a.userData.equip({
            itemId: w.equipped.weapon,
            armorId: w.equipped.armor,
            ornaments: w.ornaments,
          })
        if (!i || loc.model === 'guardian')
          for (const name of [
            'Sword',
            'Hammer',
            'Mace',
            'Axe',
            'Bow',
            'Staff',
            'Handle',
            'Hilt',
            'Sigil',
            'KnifeR',
            'KnifeL',
          ])
            a.getObjectByName(name)?.scale.setScalar(0.0001)
        a.scale.setScalar(1.33)
        ;(i ? guide : lead).add(a)
      },
    ),
  )
    .then(() => {
      if (!done) canvas.dataset.ready = 'true'
    })
    .catch(() => {
      canvas.dataset.ready = 'fallback'
    })
  let greeted = false,
    width = 0,
    height = 0
  function paint(now) {
    if (done) return
    frame = requestAnimationFrame(paint)
    if (document.hidden || now - prev < 30) return
    const dt = Math.min(0.06, (now - prev) / 1000)
    prev = now
    if (
      reduced &&
      !dirty &&
      width === canvas.clientWidth &&
      height === canvas.clientHeight
    )
      return
    dirty = false
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
      width = canvas.clientWidth
      height = canvas.clientHeight
      renderer.setSize(width, height, false)
    }
    if (!width || !height) return
    const side = vec(points[idx][0] + 0.53, 0.075, points[idx][1] - 0.16).sub(
      guide.position,
    )
    const escort = side.length() > 0.02 && !reduced
    if (escort) {
      guide.rotation.y = Math.atan2(side.x, side.z)
      guide.position.addScaledVector(
        side,
        Math.min(1, (dt * 4.7) / side.length()),
      )
      actors[1]?.userData.play('walk')
    } else {
      position()
      guide.rotation.y = -0.85
      if (!greeted) actors[1]?.userData.play('idle')
    }
    const delta = goal().sub(lead.position),
      walk = delta.length() > 0.02 && !reduced
    if (walk) {
      lead.rotation.y = Math.atan2(delta.x, delta.z)
      lead.position.addScaledVector(
        delta,
        Math.min(1, (dt * 4.3) / delta.length()),
      )
    } else {
      lead.position.copy(goal())
      lead.rotation.y = 1.04
    }
    const z = focus && !walk ? 1 : 0
    if (z && actors[1] && !greeted && !reduced) {
      actors[1].userData.play('interact')
      greeted = true
    }
    zoom = reduced ? z : T.MathUtils.damp(zoom, z, 5, dt)
    actors[0]?.userData.play(walk ? 'walk' : 'idle')
    for (const a of actors) a?.userData.tick(reduced ? 0 : dt)
    if (!reduced) dust.rotation.y += dt * 0.04
    const half =
      Math.max(4.7, (3.85 * width) / height) * (1 - zoom) +
      Math.max(1.67, (1.12 * width) / height) * zoom
    camera.left = -half
    camera.right = half
    camera.top = (half * height) / width
    camera.bottom = -camera.top
    const center = vec(
      points[idx][0] * zoom,
      0.5 + 0.28 * zoom,
      points[idx][1] * zoom,
    )
    camera.position.copy(center).add(vec(0, 10 - 6.1 * zoom, 9 + 3 * zoom))
    camera.near = 0.1 + 11.18 * zoom
    camera.lookAt(center)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    pins.forEach((pin, i) => {
      const p = vec(points[i][0], 0.55, points[i][1]).project(camera)
      pin.style.left = (p.x + 1) * 50 + '%'
      pin.style.top =
        Math.min(
          height - 23,
          Math.max(
            23,
            ((1 - p.y) * height) / 2 + (idx === i ? (i === 0 ? 32 : -36) : 0),
          ),
        ) + 'px'
    })
    renderer.render(scene, camera)
    if (focus && zoom > 0.95 && actors[0] && actors[1])
      canvas.dataset.closeup = 'yes'
  }
  frame = requestAnimationFrame(paint)
  return {
    show(i) {
      delete canvas.dataset.closeup
      dirty = true
      focus = i != null
      if (focus) {
        idx = i
        greeted = false
      }
    },
    dispose() {
      done = true
      cancelAnimationFrame(frame)
      for (const a of actors) a?.userData.dispose()
      for (const r of [...geometries, ...materials]) r.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
