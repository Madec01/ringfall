import * as T from 'three'
import { used, limit, land } from './travel76.js'
export function sky(w) {
  if (w.surface) return { weather: 'Sous terre', light: 0, kind: 0 }
  const h = used(w),
    snow = land(w.cells[w.pos]) === 'pass'
  const index = snow ? 3 : ((w.seed >>> 0) + w.day * 3 + Math.floor(h / 5)) % 5
  const weather = ['Éclaircies', 'Brume', 'Pluie', 'Neige', 'Orage'][index]
  return {
    weather,
    kind: index,
    light: Math.min(
      1,
      Math.max(0, (h - 8) / 4, h >= limit(w) && w.overtime ? 1 : 0),
    ),
    dawn: Math.max(0, 1 - h / 3),
  }
}
// Camera-space precipitation. A single batch of line segments is recycled as snow or rain.
export function atmosphere(scene, clock, opts, material, key, rim) {
  const count = opts.low ? 72 : 190
  const positions = new Float32Array(count * 6)
  for (let i = 0; i < count; i++) {
    const x = (i * 0.618034) % 1,
      y = (i * 0.47213) % 1,
      z = (i * 0.137) % 1
    positions.set([x, y, z, x, y, z + 2], i * 6)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3))
  const uniforms = { time: clock, snow: { value: 0 }, gust: { value: 0 } }
  const shader = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: `uniform float time,snow,gust; varying float opacity;
 void main(){
 float tip=step(2.,position.z),z=fract(position.z);
 float t=time*(.7+z*.48);
 float x=position.x+t*mix(.11+gust*.08,.02,snow)+sin(t*1.6+z*13.)*.027*snow;
 float y=position.y-t*mix(.89,.092,snow);
 vec2 p=fract(vec2(x,y))*2.08-1.04;
 p+=tip*mix(vec2(.009+gust*.009,-.045),vec2(.004,.006),snow)*(.52+z*.61);
 opacity=(.11+z*.26)*(1.-tip*.78+snow*.55);
 gl_Position=vec4(p,0.,1.);}`,
    fragmentShader: `varying float opacity; void main(){gl_FragColor=vec4(.8,.89,1.,opacity);}`,
  })
  const drops = new T.LineSegments(geometry, shader)
  drops.frustumCulled = false
  drops.renderOrder = 90
  scene.add(drops)
  const hemi = scene.children.find((x) => x.isHemisphereLight)
  return {
    change(w) {
      const { kind, light, dawn = 0 } = sky(w)
      const dusk = Math.sin(light * Math.PI)
      const tone = material.uniforms.sun.value
      tone.set(
        1 + 0.22 * dawn + 0.36 * dusk,
        0.98 - 0.21 * dawn - 0.34 * dusk,
        0.95 - 0.24 * dawn - 0.41 * dusk,
      )
      tone.lerp(new T.Vector3(0.27, 0.38, 0.74), light)
      if (kind === 4 || kind === 2) tone.multiplyScalar(0.81)
      material.uniforms.mist.value =
        kind === 1 ? 0.26 : kind === 4 ? 0.12 : kind === 3 ? 0.09 : 0
      key.color
        .setHex(0xffdfad)
        .lerp(new T.Color(0xff9155), dusk + dawn)
        .lerp(new T.Color(0x82adff), light)
      key.position.set(-6 + Math.min(12, used(w)), 7 - 3 * (dawn + dusk), 3)
      hemi.intensity = 1.66 - light * 0.79
      rim.intensity = 1.25 + light * 0.6
      uniforms.snow.value = Number(kind === 3)
      uniforms.gust.value = Number(kind === 4)
      drops.visible = kind >= 2 && !opts.reduced
    },
    dispose() {
      geometry.dispose()
      shader.dispose()
    },
  }
}
