import * as T from 'three'
import { wheel } from './wheel.js'
import { figure } from './figures.js'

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
  scene.add(w.group, new T.HemisphereLight(0xfff2ea, 0x927cba, 1.65))
  function sun(color, p, x, y, z) {
    let l = new T.DirectionalLight(color, p)
    l.position.set(x, y, z)
    scene.add(l)
  }
  sun(0xffdeac, 2.1, -5, 9, 3)
  sun(0x9abaff, 1.7, 3, 4, -6)
  const pieces = [
    [0, 6.85],
    [-3.92, -3.92],
    [3.92, -3.92],
  ].map(([x, z], i) => {
    let m = figure(i)
    scene.add(m)
    m.rotation.y = [-0.32, 0.45, -0.5][i]
    return { x, z, m }
  })
  const dust = new T.BufferGeometry(),
    dots = Array.from({ length: 190 }, () => [
      (Math.random() - 0.5) * 16,
      Math.random() * 5,
      (Math.random() - 0.5) * 18,
    ]).flat()
  dust.setAttribute('position', new T.Float32BufferAttribute(dots, 3))
  const stars = new T.Points(
    dust,
    new T.PointsMaterial({
      color: 0xffcc79,
      size: 0.038,
      transparent: true,
      opacity: 0.65,
    }),
  )
  scene.add(stars)
  const light = new T.PointLight(0xffbb33, 0, 6)
  scene.add(light)
  let dirty = true,
    last = 0,
    start = 0,
    event,
    duration,
    alive = [true, true, true],
    size
  function render(ms) {
    requestAnimationFrame(render)
    if (document.hidden || ms - last < (options.low ? 32 : 15)) return
    last = ms
    let n = Math.round(
      canvas.clientWidth * Math.min(devicePixelRatio, options.low ? 1 : 2),
    )
    if (options.reduced && !dirty && size === n) return
    dirty = false
    if (size !== n) {
      renderer.setSize(n, n, false)
      size = n
    }
    let t = ms / 1000,
      p = options.reduced ? 1 : Math.min(1, (ms - start) / duration),
      motion = options.reduced ? 0 : 1
    stars.rotation.y = t * 0.035 * motion
    stars.position.y = Math.sin(t * 0.52) * 0.5 * motion
    w.tick(t, options.reduced)
    light.intensity = 0
    pieces.forEach(({ m, x, z }, i) => {
      let a = event?.actor === i && p < 1,
        hit = event?.target === i && p < 1,
        dead = event?.units[i].hp === 0
      let f = a
        ? Math.sin(p * Math.PI) *
          (0.6 - Math.cos(p * 2 * Math.PI) * 0.65) *
          motion
        : 0
      let kick = hit && p > 0.48 ? Math.sin((p - 0.48) * 6) * motion : 0
      let to = pieces[event?.target] || pieces[i]
      let s = alive[i] ? (dead ? Math.max(0, 1 - (p - 0.5) * 2) : 1) : 0
      m.visible = s > 0
      m.scale.set(s, s * (1 + 0.018 * Math.sin(t * 3 + i) * motion), s)
      m.position.set(
        x + (to.x - x) * f * 0.12,
        -0.22 + f * 0.23,
        z + (to.z - z) * f * 0.12 + kick * (i ? -0.36 : 0.36),
      )
      m.rotation.x = (i ? 1 : -1) * (0.33 * f - 0.28 * kick)
      if (hit) {
        light.position.set(x, 2, z)
        light.intensity = Math.sin(p * Math.PI) * 14
      }
    })
    renderer.render(scene, camera)
  }
  requestAnimationFrame(render)
  return {
    show(s, r) {
      dirty = true
      event = null
      alive = s.units.map((u) => u.hp > 0)
      w.update(s.rings, r, alive)
    },
    play(e, d, c) {
      dirty = true
      if (event) alive = event.units.map((u) => u.hp > 0)
      event = e
      duration = d
      start = performance.now()
      light.color.set(c)
    },
  }
}
