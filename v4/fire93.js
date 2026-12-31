import * as T from 'three'
import { actor72 } from './actors72.js'
import { party, look90, support } from './company90.js'
import { appearance } from './fitting85.js'

export function fire(canvas, w, profile, opts) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: !opts.low })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 2, 0.03, 24)
  scene.background = new T.Color(0x322d56)
  scene.fog = new T.FogExp2(0x2a2446, 0.174)
  const models = [],
    objects = [],
    embers = []
  const amber = new T.PointLight(0xff8234, 3, 4),
    moon = new T.DirectionalLight(0xb7d8ff, 3)
  moon.position.set(-2, 4, -3)
  amber.position.set(0, 0.52, 0.33)
  scene.add(amber, moon, new T.HemisphereLight(0xcadbff, 0xd78c66, 1.05))
  function obj(g, c, x, y, z, glow = false) {
    const mat = glow
      ? new T.MeshBasicMaterial({ color: c })
      : new T.MeshStandardMaterial({ color: c, roughness: 0.88 })
    const m = new T.Mesh(g, mat)
    m.position.set(x, y, z)
    scene.add(m)
    objects.push(m)
    return m
  }
  let seed = 714
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  const rock = new T.DodecahedronGeometry(1),
    cone = new T.ConeGeometry(1, 1, 10),
    log = new T.CylinderGeometry(1, 1, 1, 12)
  obj(log, 0x211c28, 0, -0.15, 0).scale.set(10, 0.3, 10)
  for (let i = 0; i < 30; i++) {
    const x = (rand() - 0.5) * 14,
      z = -2.2 - rand() * 6,
      h = 1 + rand() * 3
    obj(log, 0x281d26, x, h * 0.35, z).scale.set(0.07, h * 0.7, 0.07)
    for (let j = 0; j < 3; j++)
      obj(
        cone,
        j % 2 ? 0x173139 : 0x183139,
        x,
        h * (0.42 + 0.2 * j),
        z,
      ).scale.set(h * (0.23 - 0.04 * j), h * 0.52, h * (0.23 - 0.04 * j))
  }
  for (let i = 0; i < 44; i++) {
    const a = i * 2.4,
      r = i < 14 ? 0.38 : 1.55 + rand() * 1.8
    const m = obj(
      rock,
      i % 2 ? 0x67555a : 0x473e4a,
      r * Math.sin(a),
      0.04,
      0.3 + r * Math.cos(a),
    )
    m.scale.setScalar(i < 14 ? 0.085 + rand() * 0.04 : 0.04 + rand() * 0.11)
    m.rotation.set(a, 0, a)
  }
  for (let i = 0; i < 5; i++) {
    const m = obj(log, 0x4d291b, 0, 0.1 + i * 0.019, 0.3)
    m.scale.set(0.05, 0.71, 0.05)
    m.rotation.order = 'YXZ'
    m.rotation.set(1.4, i * 1.14, 0, 'YXZ')
  }
  const plane = new T.PlaneGeometry(1, 1)
  const flame = new T.Mesh(
    plane,
    new T.ShaderMaterial({
      uniforms: { t: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform float t;
 void main(){
 float x=v.x-.5,y=v.y;
 float hot=0.;
 for(int i=0;i<7;i++){
 float k=float(i);
 float h=.49+.18*cos(k*2.7)+.095*sin(t*5.+k*3.);
 float u=y/h;
 float dx=x-.14*sin(k*2.7)-.035*u*sin(k+t*3.-y*10.)-.024*u*sin(k*3.+t*5.-y*17.);
 float r=.092*(1.-smoothstep(.15,.98,u));
 hot+=max(0.,1.-smoothstep(r*.2,r+.014,abs(dx)))*(1.-smoothstep(.25,1.,u));
 }
 float glow=exp(-length(vec2(x,y-.23))*6.);
 vec3 col=vec3(1.,.28,.032)*(hot*.86+glow*.85)+vec3(1.,.92,.38)*smoothstep(1.25,2.95,hot);
 gl_FragColor=vec4(col,smoothstep(.04,.19,y)*(1.-smoothstep(.35,.5,abs(x))));
 }`,
    }),
  )
  flame.scale.set(1.32, 1, 1)
  flame.position.set(0, 0.51, 0.37)
  scene.add(flame)
  objects.push(flame)
  // Ground contact shadows and a pool of firelight.
  function halo(x, z, r, color, light) {
    const g = new T.Mesh(
      plane,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: light ? T.AdditiveBlending : T.NormalBlending,
        uniforms: { color: { value: new T.Color(color) } },
        vertexShader:
          'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 v;uniform vec3 color;void main(){gl_FragColor=vec4(color,.89*(1.-smoothstep(.04,.5,length(v-.5))));}',
      }),
    )
    g.rotation.x = -Math.PI * 0.5
    g.position.set(x, 0.004, z)
    g.scale.setScalar(r)
    scene.add(g)
    objects.push(g)
  }
  halo(0, 0.28, 2.85, 0xbd6122, true)
  halo(-0.83, -0.08, 1.32, 0x0c0811, false)
  if (support(w)) halo(0.83, -0.08, 1.32, 0x0c0811, false)

  for (let i = 0; i < 65; i++) {
    const a = i * 2.4,
      r = 0.51 + rand() * 1.41
    const m = obj(
      rock,
      i % 2 ? 0x50434b : 0x37292a,
      r * Math.sin(a),
      0.018,
      0.3 + r * Math.cos(a),
    )
    m.scale.set(0.026 + rand() * 0.07, 0.014, 0.028)
    m.rotation.y = a
  }
  for (let i = 0; i < 25; i++) {
    const m = obj(rock, 0xffbc53, 0, 0, 0, true)
    embers.push(m)
  }
  // A cut log for each traveller. The armature's local Z axis points up.
  let alive = true,
    raf,
    last = -1,
    dirty = true
  const ally = support(w)
  async function seat(side, type, look) {
    const x = side * 0.79
    const seat = obj(log, 0x513524, x, 0.133, -0.12)
    seat.scale.set(0.21, 0.27, 0.21)
    obj(log, 0xab7247, x, 0.273, -0.12).scale.set(0.196, 0.013, 0.196)
    const m = await actor72(type, 'battle', side > 0)
    if (!alive) return m.userData.dispose()
    m.userData.equip(look)
    m.position.set(x, -0.151, -0.12)
    m.rotation.y = -side * 0.83
    for (const n of [
      'Sword',
      'Mace',
      'Axe',
      'Bow',
      'Staff',
      'KnifeR',
      'KnifeL',
      'Handle',
      'Hilt',
      'Hammer',
      'Kite',
      'Round',
      'Sigil',
    ])
      m.getObjectByName(n)?.scale.setScalar(0.0001)
    models.push(m)
    scene.add(m)
    dirty = true
  }
  Promise.all([
    seat(-1, 'knight', appearance(w, profile)),
    ally && seat(1, party[ally.id].type, look90(ally)),
  ])
    .then(() => {
      if (alive) canvas.dataset.ready = 'true'
    })
    .catch((e) => console.warn('Bivouac', e))
  if (!ally) {
    const tent = obj(cone, 0x774835, 1.2, 0.56, -1.05)
    tent.scale.set(0.88, 1.25, 0.88)
  }
  function frame(ms) {
    if (!alive) return
    raf = requestAnimationFrame(frame)
    if (
      document.hidden ||
      !canvas.clientWidth ||
      (!dirty && (opts.reduced || ms - last < 32))
    )
      return
    dirty = false
    last = ms
    const t = opts.reduced ? 1 : ms * 0.001
    const aspect = canvas.clientWidth / canvas.clientHeight
    if (camera.aspect !== aspect || !canvas.dataset.sized) {
      renderer.setPixelRatio(Math.min(1.8, devicePixelRatio))
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
      camera.aspect = aspect
      camera.updateProjectionMatrix()
      canvas.dataset.sized = '1'
    }
    camera.position.set(
      0.085 * Math.sin(t * 0.31),
      1.01,
      Math.max(2.42, 4.2 / aspect),
    )
    camera.lookAt(0, 0.45, 0)
    amber.intensity = 3 + 0.38 * Math.sin(t * 7) + 0.21 * Math.sin(t * 15)
    for (const [i, m] of models.entries()) {
      m.userData.tick(opts.reduced ? 0 : 0.033)
      for (const k of ['L', 'R']) {
        m.getObjectByName('Thigh' + k).rotation.set(
          -1.41,
          k === 'L' ? -0.06 : 0.06,
          0,
        )
        m.getObjectByName('Shin' + k).rotation.set(1.31, 0, 0)
        m.getObjectByName('Foot' + k).rotation.set(0.1, 0, 0)
        m.getObjectByName('Arm' + k).rotation.set(-0.58, 0, 0)
        m.getObjectByName('Elbow' + k).rotation.set(-0.19, 0, 0)
      }
      m.getObjectByName('Torso').rotation.set(
        0.15 + 0.035 * Math.sin(t * 2 + i),
        0,
        0,
      )
      m.getObjectByName('Head').rotation.set(
        0.06 + 0.08 * Math.sin(1.35 * t + i),
        0,
        0.14 * Math.sin(t * 0.72 + i),
      )
    }
    flame.material.uniforms.t.value = t
    embers.forEach((m, i) => {
      const f = (t * (0.33 + 0.017 * i) + i * 0.618) % 1
      m.position.set(
        Math.sin(5 * f + i) * (0.2 + f * 0.23),
        0.28 + f * 0.94,
        0.3 + 0.2 * Math.cos(i),
      )
      m.scale.setScalar(0.012 * (1 - f))
    })
    renderer.render(scene, camera)
  }
  const observer = new ResizeObserver(() => {
    dirty = true
  })
  observer.observe(canvas)
  raf = requestAnimationFrame(frame)
  return () => {
    observer.disconnect()
    alive = false
    cancelAnimationFrame(raf)
    models.forEach((m) => m.userData.dispose())
    objects.forEach((m) => m.material.dispose())
    for (const g of [log, rock, cone, plane]) g.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
}
