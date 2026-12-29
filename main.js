import { stage } from './scene.js'
import { audio } from './audio.js'
import { read, write } from './save.js'
import {
  create,
  move,
  card,
  cards,
  aim,
  intent,
  resolve,
  help,
} from './rules.js'
const $ = (s) => document.querySelector(s),
  btn = (s, f) => ($(s).onclick = f)
const opts = {
  music: 32,
  sound: 55,
  air: 26,
  buzz: true,
  low: false,
  reduced: matchMedia('(prefers-reduced-motion)').matches,
  fast: false,
  ...read('options', {}),
}
const sound = audio(opts),
  view = stage($('canvas'), opts),
  dialog = $('dialog')
let { s, history } = read('state', { s: create(), history: [] }),
  selected = 0,
  busy = false
const names = ['Action', 'Élément', 'Propriété']
const icon = (d) => '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>'
$('#settings').innerHTML = icon(
  'M10 2h4l.7 2.8 2 .9 2.6-1.1 2.1 3.6-2 2.1v3.4l2 2.1-2.1 3.6-2.6-1.1-2 .9L14 22h-4l-.7-2.8-2-.9-2.6 1.1-2.1-3.6 2-2.1v-3.4l-2-2.1 2.1-3.6 2.6 1.1 2-.9Z M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
)
$('#hour').innerHTML = icon(
  'M5 2h14M5 22h14M7 2v4q0 3 5 6-5 3-5 6v4M17 2v4q0 3-5 6 5 3 5 6v4M8 6h8M8 19l4-3 4 3',
)
$('#next').innerHTML = $('#prev').innerHTML = icon(
  'M20 5v6h-6M20 11a8 8 0 1 0-2 7',
)
$('#undo').innerHTML = icon('M9 5l-6 6 6 6M4 11h10q7 0 7 8') + ' Annuler'
const heart = icon('M12 21 3 12C-3 3 8 0 12 7c4-7 15-4 9 5Z')
$('#hand').innerHTML = cards
  .map(
    (c, i) =>
      '<button class="card" style="--pos:' +
      (i % 2) * 100 +
      '% ' +
      (i > 1 ? 100 : 0) +
      '%" aria-label="' +
      c.name +
      ', ' +
      c.cost +
      ' PA"><b>' +
      c.cost +
      '</b><span>' +
      c.name +
      '</span></button>',
  )
  .join('')
const hand = [...document.querySelectorAll('.card')]
const bar = (u, after = u) =>
  '<span class="bar" style="--life:' +
  (u.hp * 100) / u.max +
  '%;--forecast:' +
  (Math.min(u.hp, after.hp) * 100) / u.max +
  '%">' +
  u.hp +
  ' / ' +
  u.max +
  (u.shield ? '  ◈ ' + u.shield : '') +
  '</span>'
function paint(units = s.units) {
  const after = busy ? units : resolve(s).next.units
  units.forEach((u, i) => {
    let el = $('#u' + i),
      e = intent(s, i)
    el.hidden = !u.hp
    el.classList.toggle('mark', s.target === i)
    el.innerHTML =
      '<i>' +
      (i + 1) +
      '</i><strong>' +
      u.name +
      '</strong>' +
      (i ? bar(u, after[i]) : '') +
      '<em>' +
      e.label +
      (e.property === 'Zone' && e.action !== 'Vide' && e.label !== 'Éliminé'
        ? ' · Zone'
        : e.action === 'Bouclier' && e.target !== i
          ? ' → ' + (e.target + 1)
          : '') +
      '</em>' +
      (u.status ? '<small>' + u.status + '</small>' : '')
    el.title = e.detail
  })
  $('#health').innerHTML = heart + bar(units[0], after[0])
}
function draw() {
  view.show(s, selected)
  paint()
  $('#turn').innerHTML =
    s.turn +
    (s.curse ? '<span id="curse">Malédiction −' + s.curse + '</span>' : '')
  $('#ap').innerHTML =
    [1, 2, 3]
      .map((n) => '<i class="' + (s.ap < n ? 'empty' : '') + '"></i>')
      .join('') +
    s.ap +
    ' PA'
  hand.forEach((el, i) => {
    el.classList.toggle('active', s.used === i)
    el.disabled = busy || s.used !== null || s.ap < cards[i].cost
  })
  $('#ring').textContent = names[selected]
  $('#settings').disabled = $('#info').disabled = $('#ring').disabled = busy
  $('#undo').disabled = busy || !history.length
  $('#prev').disabled = $('#next').disabled = busy || !s.ap
  $('#go').textContent = busy ? 'Accélérer' : 'Résoudre'
  if (s.result) end()
}
function save() {
  write('state', { s, history })
}
function apply(next, fx = 'move') {
  if (!next || busy) return
  history.push(s)
  s = next
  sound.play(fx)
  save()
  draw()
  if (!$('#lesson').hidden) lesson(1)
}
function turn(d) {
  apply(move(s, selected, d))
}
btn('#prev', () => turn(-1))
btn('#next', () => turn(1))
btn('#ring', () => {
  selected = (selected + 1) % 3
  draw()
})
btn('#undo', () => {
  if (history.length && !busy) {
    s = history.pop()
    save()
    draw()
    sound.play('move')
  }
})
function modal(title, body) {
  $('article').innerHTML = '<h2>' + title + '</h2>' + body
  dialog.showModal()
  dialog.scrollTop = 0
}
btn('#close', () => dialog.close())
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}
function inspect(i) {
  if (busy) return
  let u = s.units[i],
    e = intent(s, i)
  modal(
    u.name,
    '<b>' +
      e.action +
      ' · ' +
      e.element +
      ' · ' +
      e.property +
      '</b><p>' +
      e.detail +
      '</p><p>' +
      u.hp +
      ' PV · Protection ' +
      u.shield +
      ' · Soins ' +
      u.doses +
      '</p><p>Fin du tour · ' +
      resolve(s).next.units[i].hp +
      ' PV</p>' +
      u.status,
  )
}
function target(i) {
  if (!i || s.target === i) return inspect(i)
  if (!busy && s.units[i].hp) {
    history = history.map((q) => aim(q, i))
    s = aim(s, i)
    save()
    draw()
    sound.play('tap')
  }
}
for (let i = 0; i < 3; i++) {
  let el = $('#u' + i),
    timer,
    held
  el.onpointerdown = () => {
    held = false
    timer = setTimeout(() => {
      held = true
      inspect(i)
    }, 480)
  }
  el.onpointerup =
    el.onpointercancel =
    el.onpointerleave =
      () => clearTimeout(timer)
  el.onclick = () => {
    if (!held) target(i)
  }
}
let gesture
const cv = $('canvas')
function point(e) {
  let b = cv.getBoundingClientRect(),
    x = ((e.clientX - b.left) / b.width - 0.5) * 14,
    y = ((e.clientY - b.top) / b.height - 0.5) * 14
  return { x, y, r: Math.hypot(x, y / 0.832) }
}
cv.onpointerdown = (e) => {
  if (busy || gesture) return
  const { x, y, r } = point(e),
    unit = [
      [0, 4.87],
      [-3.92, -3.95],
      [3.92, -3.95],
    ].findIndex(([a, b]) => Math.hypot(x - a, y - b) < 1.02)
  if (unit < 0 && (r < 0.93 || r > 4.72)) return
  cv.setPointerCapture(e.pointerId)
  const ring = r > 3.25 ? 0 : r > 2.1 ? 1 : 2
  if (unit < 0 && selected !== ring) {
    selected = ring
    draw()
  }
  gesture = {
    x,
    y,
    unit,
    id: e.pointerId,
    start: e.timeStamp,
    detail: () => {
      gesture.held = true
      if (unit >= 0) return inspect(unit)
      let k = (Math.round((Math.atan2(x, -y / 0.832) * 4) / Math.PI) + 8) % 8
      modal(
        names[ring],
        ' <b>' +
          s.rings[ring][k] +
          '</b><p>' +
          s.rings.map((row) => row[k]).join(' · ') +
          '</p>' +
          help,
      )
    },
  }
}
cv.onpointermove = (e) => {
  if (!gesture || gesture.id !== e.pointerId || gesture.held) return
  let { x, y, unit } = gesture,
    p = point(e),
    delta = (x * p.y - y * p.x) / Math.hypot(x, y)
  if (unit < 0 && Math.abs(delta) > 0.34) {
    gesture.held = true
    turn(Math.sign(delta))
  }
}
cv.onpointerup = cv.onpointercancel = (e) => {
  if (!gesture || gesture.id !== e.pointerId) return
  if (e.type === 'pointerup') {
    cv.onpointermove(e)
    if (!gesture.held && e.timeStamp - gesture.start >= 480) gesture.detail()
  }
  if (e.type === 'pointerup' && !gesture.held && gesture.unit >= 0)
    target(gesture.unit)
  gesture = null
}
hand.forEach(
  (el, i) =>
    (el.onclick = () => {
      const c = cards[i],
        enemy = c.kind === 'enemy'
      function choose(k) {
        let q = card(s, i, k)
        let targets = enemy ? [1, 2].filter((j) => s.units[j].hp) : [0, 1, 2]
        modal(
          c.name + ' · ' + c.cost + ' PA',
          '<p>' +
            c.desc +
            '</p>' +
            targets
              .map(
                (j) =>
                  '<button id="pick' +
                  j +
                  '" ' +
                  (k === j
                    ? 'style="border-color:white;background:#583d2b"'
                    : '') +
                  '>' +
                  (enemy ? s.units[j].name : names[j]) +
                  '</button>',
              )
              .join('') +
            '<p>' +
            s.units
              .map((u, j) =>
                u.hp
                  ? u.name +
                    ' · ' +
                    intent(s, j).label +
                    ' → <b>' +
                    intent(q, j).label +
                    '</b>'
                  : '',
              )
              .filter(Boolean)
              .join('<br>') +
            '</p><button class="primary" id="use">Jouer la carte</button>',
        )
        targets.forEach((j) => btn('#pick' + j, () => choose(j)))
        btn('#use', () => {
          dialog.close()
          if (!enemy) selected = k
          apply(q, 'move')
        })
      }
      choose(enemy ? s.target : selected)
    }),
)
function lesson(n) {
  const box = $('#lesson')
  box.hidden = n > 1
  if (n > 1) return write('intro', true)
  box.innerHTML =
    (n
      ? '<b>Visez une figurine.</b> Maintenez son intention pour voir le calcul. Vous jouez en premier.'
      : '<b>Tournez un anneau.</b> Un cran coûte 1 PA et change les actions des deux camps.') +
    '<br>' +
    (n ? '' : '<button id="skip">Passer</button>') +
    '<button id="learn">' +
    (n ? 'Compris' : 'Suite ›') +
    '</button>'
  if (!n) btn('#skip', () => lesson(2))
  btn('#learn', () => lesson(n + 1))
}
btn('#info', () =>
  modal('Les anneaux', help + '<button id="guide">Revoir le tutoriel</button>'),
)
$('article').addEventListener('click', (e) => {
  if (e.target.id === 'guide') {
    dialog.close()
    lesson(0)
  }
})
function restart(variant) {
  if (busy) return
  dialog.close()
  s = create(variant)
  history = []
  selected = 0
  save()
  draw()
}
const again =
  '<button class="primary" id="again">Recommencer</button><button id="variant">Autre configuration</button>'
function wire() {
  btn('#again', () => restart(s.variant))
  btn('#variant', () => restart((s.variant + 1) % 3))
}
btn('#settings', () => {
  if (busy) return
  modal(
    'Réglages',
    Object.entries({
      music: 'Musique',
      sound: 'Bruitages',
      air: 'Ambiance',
      fast: 'Actions rapides',
      low: 'Mode allégé · 30 i/s',
      reduced: 'Mouvements réduits',
      buzz: 'Vibrations',
    })
      .map(
        ([k, name]) =>
          '<label>' +
          name +
          '<input id="' +
          k +
          '" ' +
          (typeof opts[k] === 'boolean'
            ? 'type="checkbox" ' + (opts[k] ? 'checked' : '')
            : 'type="range" value="' + opts[k] + '"') +
          '></label>',
      )
      .join('') +
      again +
      '<p>MaDeC Games · 1.0.0</p>',
  )
  wire()
  for (let el of document.querySelectorAll('input'))
    el.oninput = () => {
      opts[el.id] = el.type === 'range' ? +el.value : el.checked
      write('options', opts)
      sound.levels()
    }
})
function end() {
  modal(
    s.result,
    '<p>Tour ' + s.turn + ' · ' + s.units[0].hp + ' PV restants</p>' + again,
  )
  wire()
}
const hues = {
  Feu: '#ff7328',
  Glace: '#adffff',
  Eau: '#42adff',
  Foudre: '#ffec50',
  Terre: '#d19b64',
  Ombre: '#bd76ff',
  Soin: '#68ffaa',
  Bouclier: '#fff0af',
}
// The trail joins the actual source and destination, including secondary hits.
function trail(e, c, d) {
  if (opts.reduced || e.actor < 0 || e.action === 'Vide') return
  const coords = [
    [50, 97],
    [11, 11],
    [89, 11],
  ]
  let [x, y] = coords[e.actor],
    [a, b] = coords[e.target]
  let path =
    'M' +
    x +
    ' ' +
    y +
    ' Q' +
    ((a + x) / 2 + 11) +
    ' ' +
    (y + b) / 2 +
    ' ' +
    a +
    ' ' +
    b
  if (e.action === 'Bouclier' || e.action === 'Soin') {
    path = 'M' + (a - 9) + ' ' + b + 'a9 9 0 1 1 18 0a9 9 0 1 1 -18 0'
  } else if (e.element === 'Foudre') {
    path = 'M' + x + ' ' + y
    for (let k = 1; k <= 12; k++)
      path +=
        ' L' +
        (x + ((a - x) * k) / 12 + ((k % 2) * 2 - 1) * (k === 12 ? 0 : 3)) +
        ' ' +
        (y + ((b - y) * k) / 12)
  }
  if (
    e.target &&
    e.actor === 0 &&
    e.units[3 - e.target].hp < s.units[3 - e.target].hp
  ) {
    const [u, v] = coords[3 - e.target]
    path += ' Q50 27 ' + u + ' ' + v
  }
  $('#effect').innerHTML =
    '<svg class="trail" style="--c:' +
    c +
    ';--time:' +
    d +
    'ms" viewBox="0 0 100 100"><path pathLength="100" d="' +
    path +
    '"/></svg>'
}
function burst(i, diff, c, d, element) {
  let [x, y] = [
      [50, 96],
      [11, 11],
      [89, 11],
    ][i],
    pos = 'left:' + x + '%;top:' + y + '%;--time:' + d + 'ms;--c:' + c + ';'
  let html =
    '<b style="' +
    pos +
    '--x:-50%;--y:-70px;--a:0deg">' +
    (diff > 0 ? '+' : '') +
    diff +
    '</b>'
  if (!opts.reduced)
    for (let j = 0; j < 20; j++) {
      const size = 20 + Math.random() * 65,
        a = j * 2.4
      html +=
        '<i style="' +
        pos +
        '--x:' +
        Math.cos(a) * size +
        'px;--y:' +
        (element === 'Feu' ? -size : Math.sin(a) * size) +
        'px;--a:' +
        a +
        'rad;' +
        ({
          Foudre: 'height:32px;width:2px',
          Ombre: 'border-radius:50%;filter:blur(4px);width:20px',
          Eau: 'border-radius:50%',
          Glace: 'clip-path:polygon(50% 0,100% 100%,0 100%);height:18px',
          Feu: 'border-radius:80% 0',
        }[element] || '') +
        '"></i>'
    }
  $('#effect').insertAdjacentHTML('beforeend', html)
}
let skip = false
btn('#go', async () => {
  if (busy) {
    skip = true
    return
  }
  if (s.result) return end()
  lesson(2)
  busy = true
  skip = false
  draw()
  let { next, events } = resolve(s),
    units = s.units
  write('state', { s: next, history: [] })
  sound.play('go')
  for (let e of events) {
    let d = skip ? 70 : opts.fast || opts.reduced ? 285 : 730,
      c = hues[e.action] || hues[e.element]
    view.play(e, d, c)
    trail(e, c, d)
    await new Promise((r) => setTimeout(r, d * 0.42))
    sound.play(hues[e.action] ? e.action : e.element)
    e.units.forEach((u, i) => {
      let diff = u.hp - units[i].hp,
        guard = u.shield - units[i].shield
      if (diff || guard > 0) burst(i, diff || guard, c, d * 0.8, e.element)
    })
    units = e.units
    paint(units)
    await new Promise((r) => setTimeout(r, d * 0.58))
    $('#effect').innerHTML = ''
  }
  $('#effect').innerHTML = ''
  busy = false
  s = next
  history = []
  draw()
  if (s.result) sound.play(s.result)
})
draw()
if (!read('intro', false) && !s.result) lesson(0)
if (location.protocol !== 'file:' && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch(console.warn)
