import { convoy } from './caravan12.js'
import * as T from 'three'
import { xy72, height72 } from './terrain72.js'
import { actor72 } from './actors72.js'
import { sky } from './sky88.js'

// Only discovered banks can emit water. Sprites follow a short ballistic arc
// from the land lip to the river. They share a single draw call with fireflies.
export function landscape(scene, clock, opts) {
  const carts = convoy(scene, opts)
  const geometry = new T.BufferGeometry()
  const night = { value: 0 }
  const material = new T.ShaderMaterial({
    uniforms: { time: clock, night },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
 uniform float time,night;
 attribute vec3 flow;
 varying vec4 tint;
 void main(){
 vec3 p=position;
 float a=flow.z;
 float size=1.;
 if(length(flow.xy)>.1){
 float u=fract(time*(1.4+.12*sin(a))+a);
 p.xz+=flow.xy*(.22*u+.03*sin(a*66.));
 p.y-=.265*u*u;
 tint=vec4(.48,.88,1.,.72-u*.36);
 size=.065+u*.046;
 }else{
 p+=vec3(.21*sin(time+a),.14*cos(1.7*time+a),.23*cos(.74*time+a));
 tint=vec4(1.,.79,.22,night*(.66+.34*sin(time*2.7+a)));
 size=.089;
 }
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 gl_PointSize=clamp(size*projectionMatrix[0][0]*450.,2.,19.);
 }`,
    fragmentShader: `varying vec4 tint;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=tint*max(0.,1.-d*d);}`,
  })
  const particles = new T.Points(geometry, material)
  particles.frustumCulled = false
  scene.add(particles)
  const people = new Map()
  let dead = false,
    signature = ''
  const xyz = new Float32Array(4096 * 3),
    flow = new Float32Array(xyz.length)
  geometry.setAttribute('position', new T.BufferAttribute(xyz, 3))
  geometry.setAttribute('flow', new T.BufferAttribute(flow, 3))
  geometry.setDrawRange(0, 0)
  function show(w) {
    carts.show(w)
    const current = new Set(w.seen)
    night.value = sky(w).light
    particles.visible = !opts.low && !w.surface
    for (const [id, p] of people)
      p.group.visible = !w.surface && current.has(id) && w.pos !== id
    if (opts.low || w.surface) return
    const sig = w.seen.join(',')
    if (sig === signature) return
    signature = sig
    let count = 0
    function emit(x, y, z, dx, dz, a) {
      if (count * 3 >= xyz.length) return
      xyz.set([x, y, z], count * 3)
      flow.set([dx, dz, a], count * 3)
      count++
    }
    for (const c of w.cells) {
      if (!current.has(c.id)) continue
      const [x, z] = xy72(c)
      if (c.terrain === 'water' && c.id % 3 === 0) {
        const shore = c.near
          .map((i) => w.cells[i])
          .find(
            (n) =>
              current.has(n.id) &&
              !n.site &&
              !['water', 'bridge', 'mountain'].includes(n.terrain),
          )
        if (shore) {
          const [sx, sz] = xy72(shore),
            dx = (x - sx) / Math.sqrt(3),
            dz = (z - sz) / Math.sqrt(3)
          for (let j = 0; j < 68; j++) {
            const offset = 0.145 * Math.sin(j * 3.1)
            emit(
              x - 0.89 * dx + offset * dz,
              height72(shore) + 0.025,
              z - 0.89 * dz - offset * dx,
              dx,
              dz,
              j * 0.618 + c.id,
            )
          }
        }
      }
      if (c.terrain === 'forest' || c.land === 'marsh')
        for (let j = 0; j < 6; j++)
          emit(
            x + Math.sin(j * 3.8) * 0.49,
            0.4 + j * 0.055,
            z + Math.cos(j * 2.2) * 0.49,
            0,
            0,
            c.id + j * 1.6,
          )
      if (c.site?.kind === 'village' && !people.has(c.id)) {
        const group = new T.Group()
        group.visible = c.id !== w.pos
        scene.add(group)
        const p = { group, x, z, id: c.id }
        people.set(c.id, p)
        actor72(c.site.key === 'east' ? 'goblin' : 'guardian', 'map', true)
          .then((a) => {
            if (dead) return a.userData.dispose()
            a.scale.setScalar(0.41)
            for (const name of ['Sword', 'Handle', 'Hilt', 'Kite', 'Axe'])
              a.getObjectByName(name)?.scale.setScalar(0.0001)
            p.actor = a
            group.add(a)
          })
          .catch(() => {
            group.visible = false
          })
      }
    }
    geometry.setDrawRange(0, count)
    geometry.attributes.position.needsUpdate =
      geometry.attributes.flow.needsUpdate = true
  }
  return {
    show,
    tick(dt) {
      carts.tick(dt)
      for (const p of people.values()) {
        if (!p.group.visible || !p.actor) continue
        const a = clock.value * 0.69 + p.id,
          v = Math.cos(a)
        p.group.position.set(
          p.x + 0.41 * Math.sin(a),
          0.06,
          p.z + 0.68 + 0.048 * Math.cos(a * 2),
        )
        p.group.rotation.y = 1.42 * Math.tanh(v * 6)
        p.actor.userData.play(Math.abs(v) < 0.26 ? 'idle' : 'walk')
        p.actor.userData.tick(opts.reduced ? 0 : dt)
      }
    },
    dispose() {
      dead = true
      carts.dispose()
      for (const p of people.values()) {
        p.actor?.userData.dispose()
        scene.remove(p.group)
      }
      scene.remove(particles)
      geometry.dispose()
      material.dispose()
    },
  }
}
