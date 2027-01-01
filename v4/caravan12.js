import * as T from 'three'
import { pathTo } from './ashes.js'
import { used } from './travel76.js'
import { models74 } from './models74.js'
import { xy72, height72 } from './terrain72.js'

// A pair of delivery carts follows the passable road between the two markets.
// Travel advances the route, animation only interpolates across known ground.
export function convoy(scene, opts) {
  const cartMaterial = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  })
  const carts = new T.InstancedMesh(models74().Charrette36, cartMaterial, 2)
  carts.frustumCulled = false
  carts.count = 0
  scene.add(carts)
  const dummy = new T.Object3D()
  let route,
    seen,
    pos,
    reverse,
    goal = 0,
    offset = 0
  function show(w) {
    carts.count = 0
    if (w.surface || opts.low) {
      seen = null
      return
    }
    if (!route) {
      const a = w.cells.find((c) => c.site?.key === 'home')?.id,
        b = w.cells.find((c) => c.site?.key === 'east')?.id
      if (a == null || b == null) return
      route = [
        a,
        ...pathTo({ ...w, pos: a, fight: null }, b, { explore: true }),
      ].map((i) => {
        const c = w.cells[i],
          [x, z] = xy72(c)
        return { id: i, p: new T.Vector3(x, height72(c) + 0.025, z) }
      })
    }
    seen = new Set(w.seen)
    pos = w.pos
    const next = (route.length - 1) * Math.min(1, used(w) / 12)
    reverse = !(w.day % 2)
    const target = reverse ? route.length - 1 - next : next
    if (opts.reduced || Math.abs(offset - target) > 2.5) offset = target
    goal = target
  }
  return {
    show,
    tick(dt) {
      if (!seen || !route || route.length < 2) return
      offset = T.MathUtils.damp(offset, goal, 4, dt)
      carts.count = 0
      for (let j = 0; j < 2; j++) {
        const u = offset + (reverse ? 1 : -1) * j * 0.37
        if (u < 0.36 || u >= route.length - 1.36) continue
        const n = Math.floor(u),
          a = route[n],
          b = route[n + 1]
        if (!seen.has(a.id) || !seen.has(b.id) || [a.id, b.id].includes(pos))
          continue
        dummy.position.lerpVectors(a.p, b.p, u - n)
        dummy.rotation.y =
          Math.atan2(a.p.z - b.p.z, b.p.x - a.p.x) + (reverse ? Math.PI : 0)
        dummy.scale.setScalar(1.05)
        dummy.updateMatrix()
        carts.setMatrixAt(carts.count++, dummy.matrix)
      }
      if (carts.count) carts.instanceMatrix.needsUpdate = true
    },
    dispose() {
      scene.remove(carts)
      carts.dispose()
      cartMaterial.dispose()
    },
  }
}
