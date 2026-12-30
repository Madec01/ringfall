import { lightbox, dial } from './finish83.js'
import * as T from 'three'
import { actor72 } from './actors72.js'
import { modal } from './cards.js'

const cast = {
  knight: 'Chevalier',
  guardian: 'Gardien',
  skeleton: 'Squelette',
  goblin: 'Gobelin',
  nox: 'Nox',
}
const clips = {
  idle: 'Pose',
  walk: 'Marche',
  sprint: 'Course',
  attack: 'Taille',
  heavy: 'Frappe lourde',
  thrust: 'Estoc',
  guard: 'Garde',
  cast: 'Invocation',
  dodge: 'Esquive',
  hit: 'Impact',
  fall: 'Chute',
  interact: 'Fouille',
}
export function studioButton(box, items, back) {
  const button = document.createElement('button')
  button.textContent = 'Figurines en 3D'
  button.id = 'studio81'
  box.querySelector('h2').after(button)
  button.onclick = () => openStudio(items, back)
}
export function openStudio(items, back, fit = null) {
  const d = modal(
    fit?.team
      ? 'Compagnie'
      : fit?.bag
        ? 'Équipement'
        : fit
          ? 'Essayage'
          : 'Les effigies',
    `
    <div style="position:relative;background:radial-gradient(ellipse at 50% 40%,#483d49,#1c1624 57%,#0b0910);border-radius:1em;overflow:hidden">
    <button id="zoom83" style="position:absolute;top:3px;right:9px;width:45px;z-index:1" aria-label="Gros plan" aria-pressed="false">＋</button><canvas aria-label="Tourner la miniature" id="effigy81" style="position:static;transform:none;width:100%;height:clamp(170px,calc(90dvh - 322px),min(46dvh,405px));touch-action:none;display:block"></canvas>
    <div style="display:flex;align-items:center;justify-content:space-around"><button style="width:48px" aria-label="Précédente">‹</button><strong></strong><button style="width:48px" aria-label="Suivante">›</button></div>
    </div><p style="font-size:15px;margin:6px">Glissez pour tourner la figurine.</p>
    <select aria-label="Animation" style="font:inherit;color:ivory;background:#251c27;padding:.6em;border:1px solid #937454">${Object.entries(
      clips,
    )
      .map(([v, n]) => '<option value="' + v + '">' + n + '</option>')
      .join(
        '',
      )}</select> <button style="width:auto" id="play81">Rejouer</button>
    <label style="display:block">Vitesse <input aria-label="Vitesse" type="range" min="0" max="1" step=".1" value="1"> <output>×1</output></label><button id="back81">Retour</button>`,
  )
  document.body.classList.add('inStudio81')
  const canvas = d.querySelector('canvas'),
    menu = d.querySelector('select')
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(29, 1, 0.05, 12)
  camera.position.set(0, 0.925, 2.88)
  camera.lookAt(0, 0.565, 0)
  const key = new T.DirectionalLight(0xffedcd, 3.8),
    rim = new T.DirectionalLight(0x84bfff, 5.2)
  key.position.set(-2, 3, 2)
  rim.position.set(1, 1, -1.7)
  scene.add(key, rim, new T.HemisphereLight(0xeedefe, 0xc69080, 0.84))
  const clearLight = lightbox(scene, renderer, key)
  const stage = new T.Group()
  scene.add(stage)
  for (const [y, r, h, color] of [
    [-0.078, 0.485, 0.08, 0x211c28],
    [-0.046, 0.48, 0.012, 0xe8a04f],
    [-0.02, 0.446, 0.04, 0x413744],
    [-0.003, 0.414, 0.01, 0xd39851],
    [0.003, 0.404, 0.008, 0x282433],
  ]) {
    const base = new T.Mesh(
      new T.CylinderGeometry(r, r + 0.006, h, 64),
      new T.MeshStandardMaterial({ color, metalness: 0.47, roughness: 0.36 }),
    )
    if (y > 0) {
      base.material.map = dial()
      base.material.color.setHex(0xffffff)
    }
    base.position.y = y
    base.receiveShadow = true
    stage.add(base)
  }
  let model,
    index = 0,
    stamp = 0,
    last = 0,
    drag = null,
    stopped = false,
    frame,
    dirty = true
  let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    reduced =
      JSON.parse(localStorage.getItem('ringfall4.spatial.1'))?.opts?.reduced ??
      reduced
  } catch {}
  const label = d.querySelector('strong')
  const speed = d.querySelector('input')
  speed.oninput = () => {
    d.querySelector('output').value = '×' + speed.value
    dirty = true
  }
  function play() {
    if (!model) return
    model.userData.restart(menu.value)
    dirty = true
  }
  async function load(delta) {
    const id = ++stamp,
      keys = Object.keys(cast)
    index = (index + delta + keys.length) % keys.length
    const type = fit?.type || keys[index]
    label.textContent = 'Chargement…'
    try {
      const next = await actor72(type, 'studio', fit?.team)
      if (stopped || stamp !== id) {
        next.userData.dispose()
        return
      }
      if (model) {
        stage.remove(model)
        model.userData.dispose()
      }
      model = next
      if (type === 'knight' || fit?.team) model.userData.equip(items)
      stage.add(model)
      stage.rotation.y = fit?.bag ? -0.36 : 0.37
      label.textContent = cast[type]
      play()
    } catch {
      if (stamp === id) label.textContent = 'Figurine indisponible'
    }
  }
  const [prev, next] = d.querySelectorAll('div > div > button')
  prev.onclick = () => load(-1)
  next.onclick = () => load(1)
  menu.onchange = play
  d.querySelector('#play81').onclick = play
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    drag = e.clientX
  }
  canvas.onpointermove = (e) => {
    if (drag !== null) {
      stage.rotation.y += (e.clientX - drag) * 0.021
      drag = e.clientX
      dirty = true
    }
  }
  canvas.onlostpointercapture = () => (drag = null)
  const zoom = d.querySelector('#zoom83')
  let portrait = false
  zoom.onclick = () => {
    portrait = !portrait
    zoom.textContent = portrait ? '−' : '＋'
    zoom.setAttribute('aria-pressed', String(portrait))
    camera.position.set(0, 0.925, portrait ? 1.62 : 2.88)
    camera.lookAt(0, portrait ? 0.816 : 0.565, 0)
    dirty = true
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    renderer.setPixelRatio(Math.min(2.5, Math.max(2, devicePixelRatio)))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.zoom = Math.min(1, camera.aspect * 1.28)
    camera.updateProjectionMatrix()
    dirty = true
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  function stop() {
    if (stopped) return
    document.body.classList.remove('inStudio81')
    stopped = true
    cancelAnimationFrame(frame)
    observer.disconnect()
    d.removeEventListener('close', stop)
    model?.userData.dispose()
    if (model) stage.remove(model)
    stage.children.forEach((o) => {
      o.geometry.dispose()
      o.material.map?.dispose()
      o.material.dispose()
    })
    clearLight()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  d.addEventListener('close', stop)
  d.querySelector('#back81').onclick = () => {
    stop()
    back()
  }
  function draw(ms) {
    if (!canvas.isConnected || !d.open) return stop()
    frame = requestAnimationFrame(draw)
    if (
      document.hidden ||
      !model ||
      (!dirty && (+speed.value === 0 || (reduced && menu.value === 'idle')))
    )
      return
    model.userData.tick(+speed.value * Math.min(0.06, (ms - last) / 1000))
    renderer.render(scene, camera)
    last = ms
    dirty = false
  }
  if (fit) {
    prev.parentElement.hidden = true
    prev.parentElement.style.display = 'none'
    canvas.style.height = 'clamp(145px,32dvh,310px)'
    menu.hidden = true
    d.querySelector('#play81').hidden = true
    speed.parentElement.style.display = 'none'
    d.querySelector('#back81').textContent = 'Annuler'
    d.querySelector('p').textContent =
      'Glissez pour tourner · Ornements sans bonus'
    fit.mount(
      d,
      (look, reload) => {
        items = look
        if (reload) return load(0)
        model?.userData.equip(items)
        dirty = true
      },
      () => {
        stop()
        back()
      },
    )
  }
  if (fit?.bag && reduced) d.classList.add('still89')
  load(0)
  resize()
  frame = requestAnimationFrame(draw)
}
