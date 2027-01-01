import { canopy } from './land94.js'
import * as T from 'three'
import { models74 } from './models74.js'

// Share the same mesh across the entire region. Rebatch only when fog lifts.
export function scenery74(scene, time, low) {
  const library = models74(),
    groups = new Map(),
    dummy = new T.Object3D()
  const mat = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  })
  const foliage = mat.clone()
  foliage.onBeforeCompile = (shader) => {
    shader.uniforms.windClock = time
    shader.vertexShader =
      'uniform float windClock;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 float h=smoothstep(.15,.83,position.y);
 transformed.z+=.012*h*cos(windClock*1.91+instanceMatrix[3].z);
 transformed.x+=.032*h*sin(windClock*1.52+instanceMatrix[3].x*1.7+instanceMatrix[3].z);
 vColor.rgb*=.55+.59*smoothstep(.01,.53,position.y);
 `,
      )
  }
  // Local movement stays within the animal's own hex, even at the fog boundary.
  const flock = mat.clone()
  flock.onBeforeCompile = (shader) => {
    shader.uniforms.grazingTime = time
    shader.vertexShader =
      'uniform float grazingTime;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      float phase=grazingTime*1.35+instanceMatrix[3].x*4.2+instanceMatrix[3].z;
      float nod=smoothstep(.5,.99,sin(phase));
      float neck=smoothstep(.59,1.04,position.x)*smoothstep(.72,1.18,position.y);
      transformed.y-=nod*neck*.86;
      transformed.x+=nod*neck*.12;
    `,
      )
  }
  let ducks = []
  const crowns = new Map()
  let last
  return {
    show(tiles) {
      const signature = [...tiles.values()].map((t) => t.userData.sig).join(',')
      if (last === signature) return
      last = signature
      const batches = new Map()
      for (const tile of tiles.values())
        for (const item of tile.geometry.userData.props || []) {
          if (low && item.detail) continue
          if (!batches.has(item.name)) batches.set(item.name, [])
          batches.get(item.name).push(item)
        }
      ducks = batches.get('Canard') || []
      for (const group of groups.values()) group.visible = false
      for (const [name, batch] of batches) {
        let g = groups.get(name)
        if (!g || g.instanceMatrix.count < batch.length) {
          if (g) {
            scene.remove(g)
            g.dispose()
          }
          if (!low && name.startsWith('Bois35') && !crowns.has(name))
            crowns.set(name, canopy(library[name], name === 'Bois35Meleze'))
          g = new T.InstancedMesh(
            crowns.get(name) || library[name],
            name.startsWith('Bois35')
              ? foliage
              : name === 'Mouton'
                ? flock
                : mat,
            Math.max(8, batch.length * 2),
          )
          scene.add(g)
          groups.set(name, g)
        }
        g.visible = true
        g.count = batch.length
        batch.forEach(({ x, y, z, angle, size, tint }, i) => {
          dummy.position.set(x, y, z)
          dummy.rotation.y = angle
          dummy.scale.setScalar(size)
          dummy.updateMatrix()
          g.setMatrixAt(i, dummy.matrix)
          g.setColorAt(i, new T.Color(tint))
        })
        g.instanceMatrix.needsUpdate = g.instanceColor.needsUpdate = true
        g.computeBoundingSphere()
      }
    },
    tick() {
      if (ducks.length) {
        const g = groups.get('Canard')
        ducks.forEach(({ x, y, z, size }, i) => {
          const a = time.value * 0.67 + Math.floor(x) * 0.27
          dummy.position.set(
            x + 0.28 * Math.sin(a),
            y + 0.009 * Math.sin(a * 6),
            z + 0.15 * Math.cos(a),
          )
          dummy.rotation.set(
            0,
            Math.atan2(0.15 * Math.sin(a), 0.28 * Math.cos(a)),
            0.038 * Math.sin(a * 5),
          )
          dummy.scale.setScalar(size)
          dummy.updateMatrix()
          g.setMatrixAt(i, dummy.matrix)
        })
        g.instanceMatrix.needsUpdate = true
      }

      const wings = groups.get('Ailes')
      if (wings?.visible) {
        wings.getMatrixAt(0, dummy.matrix)
        dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale)
        dummy.rotation.set(0, 0, time.value * 0.53)
        dummy.updateMatrix()
        wings.setMatrixAt(0, dummy.matrix)
        wings.instanceMatrix.needsUpdate = true
      }
    },
    dispose() {
      for (const g of groups.values()) g.dispose()
      for (const g of crowns.values()) g.dispose()
      flock.dispose()
      foliage.dispose()
      mat.dispose()
    },
  }
}
