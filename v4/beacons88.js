import * as T from 'three'
import { xy72, height72 } from './terrain72.js'
import { sky } from './sky88.js'
import { caravan } from './travel76.js'

// One batch for hearths, the travelling lantern and the embers of the reopened forge.
export function beacons(scene, time) {
  const vertices = new Float32Array(96 * 3),
    sizes = new Float32Array(96)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(vertices, 3))
  geo.setAttribute('size', new T.BufferAttribute(sizes, 1))
  const shader = new T.ShaderMaterial({
    uniforms: { time },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `uniform float time; attribute float size; varying float intensity;
 void main(){
   vec3 p=position;
   float t=time*2.7+position.x*11.+position.z*7.;
   float glow=.89+.08*sin(t)+.05*sin(t*3.);
   float ember=step(size,0.);
   float life=fract(t*.14);
   p.y+=ember*life*.49;
   p.x+=ember*.048*sin(t);
   intensity=glow*(1.-life*ember);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   gl_PointSize=clamp(abs(size)*projectionMatrix[0][0]*glow,2.,55.);
 }`,
    fragmentShader: `varying float intensity;
 void main(){
   float d=distance(gl_PointCoord,vec2(.5))*2.;
   gl_FragColor=vec4(1.,.51+.33*exp(-d*9.),.15,pow(max(0.,1.-d),3.)*intensity);
 }`,
  })
  const lights = new T.Points(geo, shader)
  lights.frustumCulled = false
  lights.renderOrder = 3
  scene.add(lights)
  return {
    show(w) {
      let n = 0
      function emit(x, y, z, s) {
        if (n >= 96) return
        vertices.set([x, y, z], n * 3)
        sizes[n++] = s
      }
      const { light } = sky(w)
      for (const c of w.cells) {
        if (!c.site || !w.seen.includes(c.id)) continue
        const [x, z] = xy72(c),
          y = height72(c)
        if (c.site.kind === 'village') {
          emit(x + 0.21, y + 0.27, z + 0.17, 43 + light * 94)
          emit(x - 0.23, y + 0.31, z + 0.12, 30 + light * 88)
          if (c.site.key === caravan(w)) emit(x + 0.41, y + 0.23, z - 0.04, 90)
          if (c.site.key === 'home' && w.tale?.end) {
            emit(x - 0.34, y + 0.34, z - 0.17, 132)
            for (let i = 0; i < 7; i++)
              emit(x - 0.38 + i * 0.018, y + 0.36, z - 0.23 + i * 0.02, -14)
          }
        } else if (c.site.kind === 'camp' || c.site.kind === 'shrine')
          emit(x, y + 0.43, z, 38 + light * 100)
      }
      geo.setDrawRange(0, n)
      geo.attributes.position.needsUpdate =
        geo.attributes.size.needsUpdate = true
    },
    dispose() {
      geo.dispose()
      shader.dispose()
    },
  }
}
