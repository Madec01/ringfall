import * as T from 'three'
import { figure, disposeFigure } from '../figures.js'
export function portrait(canvas, look) {
  let renderer
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  } catch {
    canvas.replaceWith('Aperçu 3D indisponible')
    return () => {}
  }
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.setSize(w, h, false)
  const world = new T.Scene(),
    hero = figure(0, { plinth: 2, cape: 2, ...look })
  // Le modèle de combat regarde la caméra en plongée. Redresser son buste
  // et son casque dans la vitrine sans changer la pose sur le plateau.
  const [, torso, helmet] = hero.children[0].skeleton.bones
  torso.rotation.x = 0.29
  helmet.rotation.x = 0.6
  const camera = new T.PerspectiveCamera(35, w / h, 0.1, 80)
  const box = new T.Box3().setFromObject(hero),
    center = box.getCenter(new T.Vector3()),
    size = box.getSize(new T.Vector3())
  const distance = Math.max(size.y, (size.x * h) / w) * 1.88
  camera.position.set(center.x, center.y + distance * 0.25, distance)
  camera.lookAt(center)
  const key = new T.DirectionalLight(0xffdfae, 3.2),
    rim = new T.DirectionalLight(0x86cdff, 4.1)
  key.position.set(-4, 5, 3)
  rim.position.set(3, 2, -2)
  world.add(hero, key, rim, new T.HemisphereLight(0xfffaff, 0x645f91, 0.92))
  hero.rotation.y = 0.32
  renderer.render(world, camera)
  let x
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    x = e.clientX
  }
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      hero.rotation.y += (e.clientX - x) * 0.022
      x = e.clientX
      renderer.render(world, camera)
    }
  }
  return () => {
    disposeFigure(hero)
    renderer.dispose()
    renderer.forceContextLoss()
  }
}
