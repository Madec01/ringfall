import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// The lid pivots on the rear hinge. Batch the brasswork by material.
export function coffer(canvas, opts, sound) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !opts.low,
  })
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.1, 60),
    root = new T.Group(),
    lid = new T.Group()
  scene.add(root)
  root.add(lid)
  lid.position.set(0, 0.15, -0.94)
  camera.position.set(2.36, 2.1, 7.3)
  camera.lookAt(0, 0.45, 0)
  const metal = (color, m = 0.5) =>
    new T.MeshStandardMaterial({ color, roughness: 0.43, metalness: m })
  const gold = metal(0xffbf57),
    black = metal(0x48212a),
    wood = metal(0x732f1b, 0.12),
    dark = metal(0x191120, 0.12),
    brass = metal(0xb7672c)
  const lit = new T.MeshBasicMaterial({ color: 0x84fffc })
  const batches = new Map()
  function add(parent, geo, mat, x, y, z, rz = 0) {
    geo.rotateZ(rz)
    geo.translate(x, y, z)
    const key = parent.uuid + mat.uuid
    if (!batches.has(key)) batches.set(key, { parent, mat, all: [] })
    batches.get(key).all.push(geo.index ? geo.toNonIndexed() : geo)
  }
  function box(p, m, x, y, z, w, h, d, a) {
    add(p, new RoundedBoxGeometry(w, h, d, 1, 0.026), m, x, y, z, a)
  }
  for (let j = 0; j < 4; j++) {
    const y = -0.79 + j * 0.258
    for (const z of [-0.9, 0.9])
      box(root, j % 2 ? wood : black, 0, y, z, 3.3, 0.248, 0.12)
    for (const x of [-1.59, 1.59]) box(root, wood, x, y, 0, 0.13, 0.248, 1.8)
  }
  box(root, dark, 0, -0.8, 0, 3.24, 0.15, 1.8)
  for (const y of [-0.9, 0.11]) {
    for (const z of [-0.95, 0.95]) box(root, brass, 0, y, z, 3.42, 0.12, 0.16)
    for (const x of [-1.64, 1.64]) box(root, gold, x, y, 0, 0.12, 0.12, 1.92)
    box(root, gold, 0, y + 0.045, 1.04, 3.41, 0.03, 0.02)
  }
  for (const x of [-1.55, -1.05, 1.05, 1.55]) {
    box(root, brass, x, -0.4, 0.983, 0.16, 1, 0.11)
    box(root, dark, x, -0.4, 1.04, 0.057, 0.96, 0.014)
    for (let j = 0; j < 5; j++)
      add(
        root,
        new T.SphereGeometry(0.045, 8, 6),
        gold,
        x,
        -0.82 + j * 0.21,
        1.061,
      )
  }
  for (const x of [-1.43, 1.43])
    for (const z of [-0.8, 0.8]) box(root, brass, x, -1, z, 0.33, 0.2, 0.3)
  for (let j = 0; j < 12; j++) {
    const a = ((j + 0.5) * Math.PI) / 12
    box(
      lid,
      j % 2 ? wood : black,
      0,
      0.72 * Math.sin(a),
      0.94 + 0.948 * Math.cos(a),
      3.29,
      0.19,
      0.31,
    )
  }
  for (const x of [-1.56, -1.05, 1.05, 1.56]) {
    const g = new T.CylinderGeometry(1.02, 1.02, 0.16, 32, 1, false, 0, Math.PI)
    g.rotateZ(Math.PI / 2)
    g.scale(1, 0.88, 1.08)
    add(lid, g, brass, x, 0, 0.94)
  }
  box(lid, dark, 0, 0.063, 0.94, 3.28, 0.15, 1.92)
  box(lid, gold, 0, 0.068, 1.96, 3.38, 0.115, 0.08)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    box(
      root,
      gold,
      0.51 * Math.sin(a),
      -0.355 + 0.51 * Math.cos(a),
      1.054,
      0.084,
      0.33,
      0.055,
      -a,
    )
  }
  add(
    root,
    new T.CylinderGeometry(0.445, 0.445, 0.09, 48).rotateX(Math.PI / 2),
    dark,
    0,
    -0.355,
    1.1,
  )
  for (const r of [0.22, 0.395, 0.47])
    add(root, new T.TorusGeometry(r, 0.027, 6, 48), gold, 0, -0.355, 1.166)
  for (let i = 0; i < 24; i++)
    add(
      root,
      new T.SphereGeometry(0.021, 6, 4),
      i % 3 ? brass : lit,
      0.32 * Math.sin((i * Math.PI) / 12),
      -0.355 + 0.32 * Math.cos((i * Math.PI) / 12),
      1.177,
    )
  add(root, new T.OctahedronGeometry(0.172), lit, 0, -0.355, 1.2, 0.03)
  box(root, dark, 0, 0.02, 0, 3.12, 0.025, 1.78)
  const relic = new T.Group()
  root.add(relic)
  for (const r of [0.22, 0.29, 0.58, 0.68, 0.74])
    add(
      relic,
      new T.TorusGeometry(r, 0.024, 8, 48),
      r === 0.29 ? lit : gold,
      0,
      0,
      0,
    )
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    box(
      relic,
      brass,
      0.435 * Math.sin(a),
      0.435 * Math.cos(a),
      0,
      0.085,
      0.38,
      0.04,
      -a,
    )
    add(
      relic,
      new T.OctahedronGeometry(0.053),
      lit,
      0.635 * Math.sin(a),
      0.635 * Math.cos(a),
      0,
    )
  }
  add(relic, new T.OctahedronGeometry(0.21), lit, 0, 0, 0.03)
  const pages = metal(0xffedb6, 0.06)
  for (let i = 0; i < 5; i++) {
    const x = 0.44 + i * 0.14,
      y = -0.13 + 0.024 * i,
      a = 0.4 - i * 0.2
    box(relic, gold, x, y, 0.04 * i, 0.66, 0.97, 0.033, a)
    box(relic, pages, x, y, 0.04 * i + 0.017, 0.59, 0.9, 0.02, a)
    add(
      relic,
      new T.TorusGeometry(0.14, 0.02, 6, 24),
      black,
      x,
      y,
      0.04 * i + 0.033,
    )
    box(relic, brass, x, y, 0.04 * i + 0.034, 0.14, 0.14, 0.03, Math.PI / 4)
  }
  for (const { parent, mat, all } of batches.values()) {
    parent.add(new T.Mesh(mergeGeometries(all), mat))
    all.forEach((g) => g.dispose())
  }
  const sun = new T.DirectionalLight(0xffd798, 3.8),
    rim = new T.DirectionalLight(0x83deff, 3.5),
    lamp = new T.PointLight(0x67ffff, 0, 5)
  sun.position.set(-4, 5, 4)
  rim.position.set(3, 3, -2)
  lamp.position.set(0, 0.64, 0.65)
  scene.add(sun, rim, lamp, new T.HemisphereLight(0xffecd4, 0xba5842, 1.34))
  const start = performance.now(),
    points = new T.BufferGeometry(),
    pos = new T.Float32BufferAttribute(new Float32Array(210), 3)
  points.setAttribute('position', pos)
  const sparks = new T.Points(
    points,
    new T.PointsMaterial({
      color: 0xffe6a3,
      size: 0.035,
      transparent: true,
      blending: T.AdditiveBlending,
    }),
  )
  scene.add(sparks)
  let raf,
    opened = 0,
    beat = 0,
    last = 0
  function frame(now) {
    raf = requestAnimationFrame(frame)
    if (
      !canvas.offsetWidth ||
      document.hidden ||
      now - last < (opts.low ? 33 : 16)
    )
      return
    last = now
    const t = (now - start) / 1000,
      p = opened
        ? opts.reduced
          ? 1
          : T.MathUtils.smoothstep(now - opened, 0, 1120)
        : 0
    const knocks = [0.48, 1.03, 1.82]
    if (!opened && t >= knocks[beat]) {
      beat++
      sound.play('tap')
    }
    const pulse = opened
      ? 0
      : Math.max(
          ...knocks.map((k, i) => Math.exp(-Math.abs(t - k) * (i ? 8 : 16))),
        )
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    if (
      canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
      canvas.height !== Math.floor(h * renderer.getPixelRatio())
    )
      renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.zoom = Math.min(1, camera.aspect * 1.11)
    camera.updateProjectionMatrix()
    root.rotation.y = opts.reduced ? 0 : Math.sin(t * 0.64) * 0.065
    lid.rotation.x = -1.42 * p - (opts.reduced ? 0 : pulse * 0.054)
    relic.visible = p > 0.22
    relic.position.set(-0.37, 0.1 + p * 0.82, 0)
    relic.scale.setScalar(p)
    relic.rotation.x = -1.52 + p * 1.35
    relic.rotation.z = opts.reduced ? 0 : Math.sin(t) * 0.05
    lamp.intensity = p * 0.52 + pulse * 2
    sparks.visible = !opts.reduced
    for (let i = 0; i < 70; i++) {
      const y = (i * 0.618 + t * (0.13 + 0.012 * (i % 9))) % 1
      pos.setXYZ(
        i,
        Math.sin(i * 7.7 + t * 0.18) * 1.6,
        y * 2.7 - 0.13,
        0.45 * Math.cos(i * 17) + 0.4,
      )
    }
    pos.needsUpdate = true
    sparks.material.opacity = 0.17 + 0.8 * p
    renderer.render(scene, camera)
  }
  raf = requestAnimationFrame(frame)
  return {
    open() {
      opened = performance.now()
      sound.play('assembly')
    },
    dispose() {
      cancelAnimationFrame(raf)
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
