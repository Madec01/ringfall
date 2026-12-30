import * as T from 'three'

// Tileable tooling marks and weave. RGB packs patina and roughness;
// normals derive from the same height field, including the gouges.
const maps = new Map()
function finish(metal) {
  if (maps.has(metal)) return maps.get(metal)
  const N = 256,
    height = new Float32Array(N * N),
    tex = new Uint8Array(N * N * 4),
    norm = tex.slice()
  let seed = 341
  const rand = () =>
    ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const at = (x, y) => (x & 255) + N * (y & 255)
  for (let y = 0; y < N; y++) {
    const stripe = rand() * 0.16
    for (let x = 0; x < N; x++) {
      const f = (x * Math.PI) / 128,
        g = (y * Math.PI) / 128
      height[at(x, y)] = metal
        ? stripe +
          rand() * 0.19 +
          0.083 * Math.sin(5 * f + 2 * Math.cos(g * 4)) +
          0.06 * Math.sin(g * 9 + 3 * Math.sin(f * 3))
        : 0.28 * Math.sin(f * 64) * Math.cos(g * 64) + rand() * 0.11
    }
  }
  if (metal)
    for (let i = 0; i < 132; i++) {
      const a = rand() * 6.28,
        x = rand() * 256,
        y = rand() * 256,
        n = 4 + rand() * 43
      for (let j = 0; j < n; j++)
        height[at(x + j * Math.cos(a), y + j * Math.sin(a))] -=
          0.37 * Math.sin((Math.PI * j) / n)
    }
  for (let i = 0; i < N * N; i++) {
    const x = i % N,
      y = i >> 8,
      h = height[i]
    const n = new T.Vector3(
      height[at(x - 1, y)] - height[at(x + 1, y)],
      height[at(x, y - 1)] - height[at(x, y + 1)],
      1,
    ).normalize()
    norm.set([128 + 126 * n.x, 128 + 126 * n.y, 128 + 126 * n.z, 255], 4 * i)
    const v = Math.max(125, Math.min(255, 215 + h * 87))
    tex.set([v, Math.min(255, 174 + Math.abs(h) * 148), v, 255], 4 * i)
  }
  const make = (arr) => {
    const t = new T.DataTexture(arr, N, N)
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.generateMipmaps = true
    t.minFilter = T.LinearMipmapLinearFilter
    t.magFilter = T.LinearFilter
    t.needsUpdate = true
    return t
  }
  const result = [make(tex), make(norm)]
  maps.set(metal, result)
  return result
}
export function paint(material, tier) {
  const steel = material.name.startsWith('Métal')
  if (material.name.startsWith('Opale')) return
  material.metalness = steel ? (tier === 'studio' ? 0.76 : 0.43) : 0.035
  material.roughness = steel ? 0.5 : 0.91
  if (tier === 'map') return
  const [rough, normal] = finish(steel)
  material.roughnessMap = rough
  if (tier === 'studio') {
    material.normalMap = normal
    material.normalScale.setScalar(steel ? 0.69 : 0.38)
    material.aoMap = rough
    material.aoMapIntensity = 0.55
  }
}

// Softboxes reflected by polished edges; generated once for each gallery context.
export function lightbox(scene, renderer, key) {
  const w = 256,
    h = 128,
    data = new Float32Array(w * h * 4)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w,
        v = y / h
      const panel = (a, b, c, d) =>
        Math.exp(-(((u - a) / c) ** 6 + ((v - b) / d) ** 6))
      const amber =
        panel(0.35, 0.63, 0.039, 0.22) * 5 + panel(0.75, 0.38, 0.068, 0.015) * 2
      const blue =
        panel(0.86, 0.61, 0.045, 0.27) * 4 + panel(0.12, 0.48, 0.023, 0.14) * 6
      const top = 0.033 + 0.15 * v + panel(0.54, 0.84, 0.28, 0.05) * 2
      data.set(
        [
          top + amber + 0.46 * blue,
          top + 0.73 * amber + 0.71 * blue,
          top + 0.42 * amber + blue,
          1,
        ],
        (x + y * w) * 4,
      )
    }
  const sky = new T.DataTexture(data, w, h, T.RGBAFormat, T.FloatType)
  sky.mapping = T.EquirectangularReflectionMapping
  sky.needsUpdate = true
  scene.environment = sky
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  key.castShadow = true
  Object.assign(key.shadow.camera, {
    near: 0.4,
    far: 7,
    left: -1,
    right: 1,
    top: 1.55,
    bottom: -0.7,
  })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.003
  key.shadow.bias = -0.0002
  key.shadow.mapSize.set(1024, 1024)
  return () => {
    sky.dispose()
    key.shadow.dispose()
  }
}

// An engraved astrolabe inset into the top of the plinth.
export function dial() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(512, 512)
  let seed = 39
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 512; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const line =
        x * 0.051 +
        y * 0.026 +
        Math.sin(y * 0.06 + Math.cos(x * 0.033)) * 1.65 +
        Math.cos(x * 0.017 - y * 0.028)
      const k =
        25 +
        (seed >>> 24) * 0.082 +
        Math.sin(line) * 8 +
        26 * Math.pow(Math.abs(Math.cos(line)), 38)
      image.data.set([k, k * 0.92, k * 1.14, 255], 4 * (x + y * 512))
    }
  ctx.putImageData(image, 0, 0)
  ctx.translate(256, 256)
  ctx.strokeStyle = '#c39855'
  for (const r of [131, 137, 202, 223, 227, 249]) {
    ctx.lineWidth = r === 227 ? 4 : 2
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, 2 * Math.PI)
    ctx.stroke()
  }
  for (let i = 0; i < 96; i++) {
    ctx.rotate(Math.PI / 48)
    ctx.lineWidth = i % 4 ? 2 : 4
    ctx.beginPath()
    ctx.moveTo(0, 244)
    ctx.lineTo(0, i % 4 ? 237 : 230)
    ctx.stroke()
    if (i % 12 === 0) {
      ctx.beginPath()
      ctx.moveTo(-43, 129)
      ctx.lineTo(0, 199)
      ctx.lineTo(43, 129)
      ctx.lineTo(0, 155)
      ctx.closePath()
      ctx.stroke()
    }
  }
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
