import * as T from 'three'
import {
  figure,
  updateFigure,
  disposeFigure,
  dyes,
  locks,
  faces,
} from './figures.js'
import { read } from './save.js'

// Every item is indexed by slot; positions are stable save identifiers.
const catalogue = {
  helm: [
    'Casque',
    ['Panache', 'Sans casque', ['Minotaure', 45], ['Couronne', 'completed', 1]],
  ],
  armor: [
    'Armure',
    ['Argent', 'Cuivre', ['Obsidienne', 'level', 4], ['Impériale', 110]],
  ],
  weapon: [
    'Arme',
    ['Épée', 'Marteau', ['Trident', 'wins', 3], ['Sceptre', 65]],
  ],
  shield: ['Écu', ['Étoile', 'Rondache', ['Séraphin', 75]]],
  face: ['Visage', ['Vaillant', 'Audacieux', 'Barbu', ['Rituel', 'wins', 1]]],
  skin: [
    'Peau',
    ['Ivoire', 'Miel', 'Ébène', 'Cuivrée', 'Lilas', 'Azurée'],
    faces,
  ],
  hair: ['Cheveux', ['Mèche', 'Tresses', 'Ondulés', 'Boucles']],
  hairColor: [
    'Teinte',
    ['Châtain', 'Roux', 'Blond', 'Argent', 'Noir', 'Bleu nuit'],
    locks,
  ],
  dye: [
    'Livrée',
    [
      'Saphir',
      'Rubis',
      'Jade',
      ['Améthyste', 15],
      ['Éclipse', 'wins', 7],
      ['Aurore', 40],
    ],
    dyes.map((d) => d[0]),
  ],
  cape: [
    'Cape',
    ['Classique', 'Sans cape', ['Royale', 35], ['Déchirée', 'level', 3]],
  ],
  plinth: ['Socle', ['Jeton', ['Runique', 'level', 2], ['Rouages', 50]]],
  aura: [
    'Aura',
    ['Aucune', ['Braises', 30], ['Givre', 'wins', 5], ['Étoiles', 95]],
  ],
}
const tabs = [
  ['Arsenal', 'helm', 'armor', 'weapon', 'shield'],
  ['Portrait', 'face', 'skin', 'hair', 'hairColor'],
  ['Ornements', 'dye', 'cape', 'plinth', 'aura'],
]
const icons = {
  helm: 'M4 13V9a8 8 0 0116 0v9l-6 4v-9l5-3M5 10l5 3v9l-6-4v-5M12 1v8',
  armor:
    'M8 3Q12 9 16 3L22 7L19 10L17 20L12 22L7 20L5 10L2 7ZM6 10L12 14L18 10M12 14V22',
  weapon: 'M4 20L10 14M4 12L12 20M8 12L18 2L22 2L22 6L12 16ZM2 18L6 22',
  shield: 'M12 2Q9 5 3 5Q3 17 12 22Q21 17 21 5Q15 5 12 2ZM12 7V17M8 11H16',
  face: 'M4 9Q4 2 12 2Q20 2 20 9Q20 17 12 22Q4 17 4 9ZM7 10L10 11M14 11L17 10M10 16H14',
  hair: 'M2 19Q2 1 12 2Q22 1 22 19Q15 16 14 9Q10 16 2 19ZM7 10L13 4',
  cape: 'M8 3H16L19 11L22 20Q12 24 2 20L5 11ZM10 7L8 21M14 7L16 21M7 5H17',
  plinth:
    'M2 10Q2 3 12 3Q22 3 22 10Q22 16 12 16Q2 16 2 10ZM2 10V15Q2 21 12 21Q22 21 22 15V10M12 16V21',
  aura: 'M12 1L15 9L22 12L15 15L12 23L9 15L2 12L9 9ZM3 3L5 5M19 19L21 21M21 3L19 5M5 19L3 21',
}
const icon = (path) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>'
const left = icon('M15 5L8 12L15 19')
const right = icon('M9 5L16 12L9 19')
const lock = icon('M5 10H19V21H5ZM8 10V6a4 4 0 0 1 8 0V10M12 14V17')
const amber = icon(
  'M12 2L19 9L17 18L12 22L7 18L5 9ZM5 9H19M12 2L9 10L12 22L15 9Z',
)
const check = icon('M4 12L10 18L21 6')

function item(profile, slot, index) {
  const [title, options, palette] = catalogue[slot]
  const entry = options[index] || options[0]
  const [name, type, limit] = Array.isArray(entry) ? entry : [entry]
  const id = slot + '/' + index
  const price =
    typeof type === 'number' && !profile.cosmetics.includes(id) ? type : 0
  const blocked = typeof type === 'string' && (profile[type] || 0) < limit
  const goal = {
    level: 'Niveau ' + limit,
    wins: limit + ' victoire' + (limit > 1 ? 's' : ''),
    completed: '1 expédition gagnée',
  }[type]
  const color = palette
    ? '#' + palette[index].toString(16).padStart(6, '0')
    : null
  return { name, title, id, price, blocked, goal, color }
}

export function quote(profile, look) {
  const list = Object.keys(catalogue).map((slot) =>
    item(profile, slot, look[slot] || 0),
  )
  const paid = list.filter((e) => e.price)
  const cost = paid.reduce((n, e) => n + e.price, 0)
  const blocked = list.find((e) => e.blocked)
  return { paid, cost, blocked, ok: !blocked && cost <= profile.amber }
}
export function equip(profile, look) {
  const cart = quote(profile, look)
  if (!cart.ok) return false
  profile.amber -= cart.cost
  profile.cosmetics.push(...cart.paid.map((e) => e.id))
  profile.look = { ...look }
  return true
}

function turntable(canvas) {
  const settings = read('options', {})
  const reduced =
    settings.reduced ?? matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !settings.low,
  })
  renderer.setPixelRatio(Math.min(devicePixelRatio, settings.low ? 1 : 2))
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 60)
  scene.add(new T.HemisphereLight(0xfff7fc, 0x9476ae, 1.54))
  function light(c, i, x, y, z) {
    const l = new T.DirectionalLight(c, i)
    l.position.set(x, y, z)
    scene.add(l)
  }
  light(0xffdcad, 2.38, -4, 9, 4)
  light(0x72bcff, 2.45, 3, 4, -6)
  const base = new T.Group()
  for (const [y, r, h, c] of [
    [-0.21, 1.28, 0.1, 0x160e1c],
    [-0.135, 1.13, 0.05, 0xc28335],
    [-0.078, 1.1, 0.078, 0x362337],
    [-0.024, 1.06, 0.033, 0xffce75],
    [-0.012, 1, 0.023, 0x201829],
  ]) {
    const disc = new T.Mesh(
      new T.CylinderGeometry(r, r + 0.03, h, 64),
      new T.MeshStandardMaterial({
        color: c,
        metalness: 0.33,
        roughness: 0.43,
      }),
    )
    disc.position.y = y
    base.add(disc)
  }
  scene.add(base)
  let model,
    frame = 0,
    last = 0,
    dirty = true,
    yaw = -0.22,
    angle = yaw,
    zoom = false,
    start
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    const y = Math.max(1.78, (1.56 * h) / w) / (zoom ? 1.58 : 1),
      x = (y * w) / h
    Object.assign(cam, { left: -x, right: x, top: y, bottom: -y })
    const focus = zoom ? 1.77 : 0.91
    cam.position.set(0, focus + 13, 10)
    cam.lookAt(0, focus, 0)
    cam.updateProjectionMatrix()
    dirty = true
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  function animate(ms) {
    frame = requestAnimationFrame(animate)
    if (document.hidden || !model || ms - last < (settings.low ? 32 : 15))
      return
    if (
      !dirty &&
      Math.abs(yaw - angle) < 0.001 &&
      (reduced || model.children.length < 3)
    )
      return
    last = ms
    angle += (yaw - angle) * (reduced || start ? 1 : 0.2)
    model.rotation.y = angle
    updateFigure(model, reduced ? 0 : ms / 1000)
    renderer.render(scene, cam)
    dirty = false
  }
  resize()
  frame = requestAnimationFrame(animate)
  canvas.onpointerdown = (e) => {
    start = { x: e.clientX, yaw: angle, id: e.pointerId }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (start?.id === e.pointerId)
      yaw = start.yaw + (e.clientX - start.x) * 0.019
  }
  canvas.onlostpointercapture = () => {
    start = null
  }
  return {
    show(look) {
      if (model) {
        scene.remove(model)
        disposeFigure(model)
      }
      model = figure(0, look)
      scene.add(model)
      dirty = true
    },
    turn(radians) {
      yaw += radians
    },
    orient(back) {
      yaw = back ? Math.PI - 0.35 : -0.22
    },
    zoom() {
      zoom = !zoom
      resize()
      return zoom
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      disposeFigure(scene)
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

export function openWorkshop(profile, onSave, onClose) {
  if (document.querySelector('.rf-workshop')) return
  const root = document.createElement('div')
  root.className = 'rf-workshop'
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-modal', 'true')
  root.setAttribute('aria-label', 'Atelier de figurines')
  root.innerHTML = `
    <div class="ws-page">
      <div class="ws-top">
        <button data-act="back" aria-label="Quitter sans enregistrer">${left}</button>
        <div>Atelier<small>Figurine du héros</small></div>
        <span>${amber} ${profile.amber}</span>
      </div>
      <div class="ws-show">
        <div class="ws-halo"></div>
        <canvas aria-label="Faites glisser pour tourner la figurine"></canvas>
        <button data-act="left" aria-label="Tourner à gauche">${left}</button>
        <button data-act="right" aria-label="Tourner à droite">${right}</button>
        <button data-act="zoom" aria-label="Zoom" aria-pressed="false">${icon('M19 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0M17 16L23 22M7 10H15M11 6V14')}</button>
        <button data-act="reset" aria-label="Annuler tous les changements">${icon('M4 4V10H10M4 10a8.5 8.5 0 1 1 .4 6')}</button>
        <span>Tournez du doigt</span>
      </div>
      <div class="ws-gear">
        <div class="ws-tabs"></div>
        <div class="ws-slots"></div>
        <div class="ws-items"></div>
        <div class="ws-note" aria-live="polite"></div>
        <div class="ws-bottom">
          <button data-act="back">Annuler</button>
          <button data-act="save">Équiper</button>
        </div>
      </div>
    </div>`
  document.body.append(root)
  const $ = (sel) => root.querySelector(sel)
  const view = turntable($('canvas'))
  let draft = { ...profile.look },
    group = 0,
    slot = 'helm'
  const initial = document.activeElement
  function selectSlot(key) {
    slot = key
    view.orient(key === 'cape')
  }
  function repaint(rebuild = true) {
    if (rebuild) view.show(draft)
    const cart = quote(profile, draft)
    $('.ws-tabs').innerHTML = tabs
      .map(
        ([label], i) =>
          `<button data-group="${i}" aria-pressed="${i === group}">${label}</button>`,
      )
      .join('')
    $('.ws-slots').innerHTML = tabs[group]
      .slice(1)
      .map(
        (key) =>
          `<button data-slot="${key}" aria-pressed="${slot === key}">${catalogue[key][0]}</button>`,
      )
      .join('')
    const list = $('.ws-items')
    list.classList.toggle('ws-many', catalogue[slot][1].length > 4)
    list.innerHTML = catalogue[slot][1]
      .map((_, i) => {
        const entry = item(profile, slot, i)
        const selected = (draft[slot] || 0) === i
        const detail = entry.blocked
          ? lock + ' ' + entry.goal
          : entry.price
            ? amber + ' ' + entry.price
            : selected
              ? 'Sélectionné'
              : 'Disponible'
        return `<button data-item="${i}" aria-pressed="${selected}">
      ${entry.color ? '<i style="background:' + entry.color + '"></i>' : icon(icons[slot])}
      <span>${entry.name}<small>${detail}</small></span>
      ${selected ? '<b>' + check + '</b>' : ''}
      </button>`
      })
      .join('')
    const save = $('[data-act="save"]')
    save.disabled = !cart.ok
    save.innerHTML = cart.cost
      ? 'Acheter et équiper ' + amber + ' ' + cart.cost
      : 'Équiper'
    const hint = cart.blocked
      ? cart.blocked.name + ' · ' + cart.blocked.goal
      : !cart.ok
        ? 'Il manque ' + (cart.cost - profile.amber) + ' ambres'
        : cart.cost
          ? cart.paid.map((e) => e.name).join(' · ')
          : group === 1
            ? 'Modifier le portrait retire le casque fermé.'
            : 'Apparence uniquement · Aucun bonus en combat'
    $('.ws-note').textContent = hint
    $('.ws-note').classList.toggle('ws-warning', !cart.ok)
  }
  function close() {
    document.removeEventListener('keydown', keys, true)
    view.dispose()
    root.remove()
    initial?.focus()
    onClose?.()
  }
  function keys(e) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      close()
    }
    if (e.key === 'Tab') {
      const btns = [...root.querySelectorAll('button:enabled')]
      const idx = btns.indexOf(document.activeElement)
      e.preventDefault()
      btns[(idx + (e.shiftKey ? -1 : 1) + btns.length) % btns.length].focus()
    }
  }
  document.addEventListener('keydown', keys, true)
  root.onclick = (e) => {
    const button = e.target.closest('button')
    if (!button || button.disabled) return
    const { act, group: g, slot: k, item: n } = button.dataset
    if (g !== undefined) {
      group = Number(g)
      selectSlot(tabs[group][1])
      repaint(false)
      $('[data-group="' + g + '"]').focus()
    } else if (k) {
      selectSlot(k)
      repaint(false)
      $('[data-slot="' + k + '"]').focus()
    } else if (n !== undefined) {
      if (group === 1 && ![1, 3].includes(draft.helm)) draft.helm = 1
      draft[slot] = Number(n)
      repaint()
      $('[data-item="' + n + '"]').focus()
    } else if (act === 'left' || act === 'right') {
      view.turn(((act === 'left' ? -1 : 1) * Math.PI) / 3)
    } else if (act === 'zoom') {
      const zoom = view.zoom()
      button.setAttribute('aria-pressed', zoom)
      button.innerHTML = icon(
        'M19 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0M17 16L23 22M7 10H15' +
          (zoom ? '' : 'M11 6V14'),
      )
    } else if (act === 'reset') {
      draft = { ...profile.look }
      view.orient(slot === 'cape')
      repaint()
    } else if (act === 'save') {
      if (equip(profile, draft)) {
        onSave?.(profile)
        close()
      }
    } else if (act === 'back') close()
  }
  repaint()
  $('[data-act="back"]').focus()
}
