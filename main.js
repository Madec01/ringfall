import { order, rule, phaseRules, exchange, byIdentity } from './opponents.js'
import { announcement, price, visibleRings, explain } from './events.js'
import { faces, bindDrop } from './hand.js'
import { chapters, terrainGuide } from './campaign.js'
import { applicationSettings, startUpdates } from './application.js'
import { hall } from './hall.js'
import { profile, battle, cycle, finish, roles } from './journey.js'
import { illustration, imageStyle } from './codex.js'
import { boards, forecast, legalRotation, talents } from './boards.js'
import { stage } from './scene.js'
import { audio } from './audio.js'
import { read, write } from './save.js'
import { move, card, cards, aim, intent, resolve, help } from './rules.js'
const $ = (s) => document.querySelector(s),
  btn = (s, f) => ($(s).onclick = f)
const opts = {
  music: 55,
  sound: 55,
  air: 26,
  buzz: true,
  low: false,
  reduced: matchMedia('(prefers-reduced-motion)').matches,
  fast: false,
  ...read('options', {}),
}
document.body.classList.toggle('calm', opts.reduced)
const sound = audio(opts),
  dialog = $('dialog')
let view
const old = read('state', {})
let {
    s = null,
    history = [],
    p = profile(),
    run = null,
    log = [],
    reward = null,
  } = old,
  selected = 0,
  busy = false
// Upgrade a 1.0 game in place, keeping all offsets and undo snapshots.
for (const q of [s, ...history]) {
  if (q && !q.deck) {
    q.role = 0
    q.board = 0
    q.deck = p.decks[0].slice()
    q.discard = []
    q.seen = []
    q.unhurt = q.units[0].hp === q.units[0].max
    if (q.used === 2) q.effects = { weak: 8 }
  }
}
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
function renderHand() {
  const ids = s.deck?.slice(0, 4) || [0, 1, 2, 3]
  $('#hand').innerHTML = ids
    .map((i) => {
      let c = cards[i]
      return `<button class="card rank${c.rarity} ${s.used === i ? 'active' : ''}" style="${imageStyle(i)}" aria-label="${c.name}, ${c.cost} PA, ${c.desc}" ${busy ? 'disabled' : ''}><b>${c.cost}</b><span><strong>${c.name}</strong><small>${faces[i]}</small><em>${c.kind === 'ring' ? 'Anneau' : 'Ennemi'}</em></span></button>`
    })
    .join('')
  document.querySelectorAll('.card').forEach((el, k) => {
    const id = ids[k]
    el.onclick = () => chooseCard(id)
    if (!busy && !s.result) dropCard(el, id)
  })
}
function dropCard(el, id) {
  const origin = s,
    enemy = cards[id].kind === 'enemy'
  const locate = (e) => {
    const { x, y, r } = point(e)
    if (enemy) {
      for (const i of [1, 2]) {
        const box = $('#u' + i).getBoundingClientRect()
        if (
          s.units[i].hp &&
          ((e.clientX >= box.left &&
            e.clientX <= box.right &&
            e.clientY >= box.top &&
            e.clientY <= box.bottom) ||
            Math.hypot(x - (i === 1 ? -3.92 : 3.92), y + 3.9) < 1.53)
        )
          return i
      }
    } else if (r >= 0.9 && r <= 4.78) return r > 3.25 ? 0 : r > 2.1 ? 1 : 2
    return -1
  }
  bindDrop(el, {
    locate,
    preview(k) {
      if (origin !== s || busy) return
      if (!$('#heldCard')) {
        document.body.insertAdjacentHTML(
          'beforeend',
          '<div id="heldCard"><i style="' + imageStyle(id) + '"></i></div>',
        )
        $('main').dataset.drop = enemy ? 'enemy' : 'ring'
      }
      const q = card(s, id, k),
        c = cards[id]
      const msg =
        s.used !== null
          ? 'Une carte par tour · Annulez pour changer'
          : s.ap < c.cost
            ? 'Il manque ' + (c.cost - s.ap) + ' PA'
            : k < 0
              ? enemy
                ? 'Déposez sur un ennemi'
                : 'Déposez sur une couronne'
              : !q
                ? 'Couronne gelée'
                : (enemy ? s.units[k].name : names[k]) +
                  ' · ' +
                  (s.ap - c.cost) +
                  ' PA restants'
      $('#hero').dataset.hint =
        c.name +
        ' · ' +
        (q && !changesOutcome(s, q) ? 'Aucun changement prévu' : msg)
      for (const i of [1, 2])
        $('#u' + i).classList.toggle('dropTarget', !!q && enemy && i === k)
      paint((q || s).units, q || s)
      if (!enemy) view.show(s, q ? k : selected, p.look)
      if (q && !enemy) $('#board').dataset.ring = k
      else delete $('#board').dataset.ring
    },
    finish(k) {
      $('#heldCard')?.remove()
      delete $('main').dataset.drop
      delete $('#hero').dataset.hint
      delete $('#board').dataset.ring
      for (const i of [1, 2]) $('#u' + i).classList.remove('dropTarget')
      if (busy || origin !== s) return
      const q = card(s, id, k)
      if (q) {
        if (!enemy) selected = k
        apply(q, 'card')
      } else {
        paint()
        view.show(s, selected, p.look)
      }
    },
  })
}
const bar = (u, after = u) =>
  '<span class="bar" style="--life:' +
  (u.hp * 100) / u.max +
  '%;--forecast:' +
  (Math.min(u.hp, after.hp) * 100) / u.max +
  '%">' +
  (u.hp === after.hp
    ? u.hp + ' / ' + u.max
    : u.hp +
      ' → ' +
      after.hp +
      ' (' +
      (after.hp > u.hp ? '+' : '') +
      (after.hp - u.hp) +
      ')') +
  (u.shield ? '  ◈ ' + u.shield : '') +
  '</span>'
function paint(units = s.units, state = s) {
  const n = busy ? state : resolve(state).next
  const after = busy ? units : units.map((u, i) => byIdentity(n, u, i))
  units.forEach((u, i) => {
    let el = $('#u' + i),
      e = intent(state, i)
    el.hidden = !u.hp
    el.classList.toggle('mark', state.target === i)
    el.innerHTML =
      '<i>' +
      e.order +
      '</i><strong>' +
      u.name +
      '</strong>' +
      (i ? bar(u, after[i]) : '') +
      '<em>' +
      e.label +
      (e.property === 'Zone' && e.action !== 'Vide' && e.label !== 'Éliminé'
        ? ' · Zone'
        : e.action === 'Bouclier' && e.target !== i
          ? ' → ' + (order(state).indexOf(e.target) + 1)
          : '') +
      '</em>' +
      (u.status || after[i].status
        ? '<small>' + (u.status || '→ ' + after[i].status) + '</small>'
        : '')
    el.title = rule(state, i) + ' ' + e.detail
    el.dataset.speed = e.order < order(state).indexOf(0) + 1 ? 'fast' : 'normal'
  })
  $('#health').innerHTML = heart + bar(units[0], after[0])
  if (!busy) $('#health').title = 'Fin du tour · ' + after[0].hp + ' PV'
  if (!busy)
    $('#go').title =
      s.used == null ? 'Défausse · ' + cards[s.deck[0]].name : 'Résoudre'
}
function draw() {
  sound.score(s, busy)
  view.show(s, selected, p.look)
  const banner = $('#forecast')
  const compact = s.upcoming
    ? announcement(s)
        .replace('Fracture temporelle', 'Fracture')
        .replace('Inversion des pôles', 'Inversion')
        .replace('Engrenage grippé', 'Blocage')
        .replace('Fin du tour', 'Ce tour')
    : ''
  const context = exchange(s)
    ? 'Jumeaux ↔ · ' + forecast(s)
    : s.active
      ? s.active.title + ' · ' + s.active.label
      : forecast(s)
  banner.innerHTML = '<span>' + context + '</span><b>' + compact + '</b>'
  banner.dataset.due = s.upcoming?.turn === s.turn
  banner.title = 'Prévision du plateau'
  banner.disabled = busy
  $('#forecast').hidden = false
  $('#menu small').textContent = s.boss
    ? '‹ Menu · Phase ' + (s.phase || 1)
    : '‹ Menu principal'
  $('#menu').title = 'Menu principal'
  $('#menu').disabled = busy
  paint()
  $('#turn').innerHTML =
    s.turn +
    (s.curse ? '<span id="curse">Malédiction −' + s.curse + '</span>' : '')
  $('#ap').innerHTML =
    (s.role === 2 && s.turn % 3 === 0 ? [1, 2, 3, 4] : [1, 2, 3])
      .map((n) => '<i class="' + (s.ap < n ? 'empty' : '') + '"></i>')
      .join('') +
    s.ap +
    ' PA'
  renderHand()
  $('#ring').textContent = names[selected]
  $('#ring').dataset.cost = legalRotation(s, selected)
    ? price(s, selected) + ' PA'
    : 'Gel'
  $('#settings').disabled = $('#info').disabled = $('#ring').disabled = busy
  $('#undo').disabled = busy || !history.length
  $('#prev').disabled = $('#next').disabled =
    busy || s.ap < price(s, selected) || !legalRotation(s, selected)
  $('#go').textContent = busy ? 'Accélérer' : 'Résoudre'
  if (s.result) end()
}
function save() {
  write('state', { s, history, p, run, log, reward, ack: true })
}
function apply(next, fx = 'move') {
  if (!next || busy) return
  history.push(s)
  s = next
  sound.play(fx)
  save()
  draw()
  if (!$('#lesson').hidden)
    lesson(fx === 'card' ? 3 : Math.max(1, +$('main').dataset.lesson))
}
function turn(d) {
  if (!legalRotation(s, selected)) return modal('Gel', forecast(s))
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
    e = intent(s, i),
    final = byIdentity(resolve(s).next, u, i)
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
      final.hp +
      ' PV · ' +
      (final.status || 'aucun état') +
      '</p>' +
      (u.status ? 'Actuel · ' + u.status : '') +
      '<p>' +
      rule(s, i) +
      '</p>' +
      (i === 1 && s.boss
        ? '<p>' + talents[s.board][0] + ' · ' + talents[s.board][2] + '</p>'
        : ''),
  )
}
function target(i) {
  if (i && !$('#lesson').hidden && +$('main').dataset.lesson < 3) {
    lesson(2)
    if (s.target === i) return
  }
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
          visibleRings(s)[ring][k] +
          '</b><p>' +
          visibleRings(s)
            .map((row) => row[k])
            .join(' · ') +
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
function changesOutcome(a, b) {
  const snapshot = (q) => {
    const n = resolve(q).next
    return JSON.stringify([
      n.units.map((u) => [
        u.hp,
        u.shield,
        u.wet,
        u.frozen,
        u.doses,
        u.last,
        u.streak,
      ]),
      n.rings,
      n.marks,
      n.curse,
      n.upcoming,
      n.active,
      n.target,
      n.riposte,
    ])
  }
  return snapshot(a) !== snapshot(b)
}
function chooseCard(i) {
  if (s.result) return modal(cards[i].name, illustration(i, true))
  const c = cards[i],
    enemy = c.kind === 'enemy'
  function choose(k) {
    let q = card(s, i, k)
    const endA = resolve(s).next,
      endB = q && resolve(q).next
    const before = s.units.map((u, j) => byIdentity(endA, u, j)),
      after = q && s.units.map((u, j) => byIdentity(endB, u, j))
    let targets = enemy ? [1, 2].filter((j) => s.units[j].hp) : [0, 1, 2]
    let reason =
      s.used !== null
        ? 'Une seule carte par tour.'
        : s.ap < c.cost
          ? 'PA insuffisants.'
          : 'Cette couronne est gelée.'
    modal(
      'Carte · ' + c.cost + ' PA',
      '<div class="playCard">' +
        illustration(i, true) +
        (c.persistent
          ? '<small>Persistante · Retourne sous la pioche.</small><br>'
          : '') +
        targets
          .map(
            (j) =>
              `<button id="pick${j}" class="${k === j ? 'chosen' : ''}">${enemy ? s.units[j].name : names[j]}</button>`,
          )
          .join('') +
        (q
          ? '<div class="compare">' +
            (!changesOutcome(s, q)
              ? '<b>Aucun changement prévu si vous résolvez maintenant.</b>'
              : '') +
            (announcement(s) !== announcement(q)
              ? '<p>' + announcement(q) + '</p>'
              : '') +
            s.units
              .map((u, j) =>
                u.hp
                  ? `<div>${u.name} · ${intent(s, j).label} → <b>${intent(q, j).label}</b>${before[j].hp !== after[j].hp ? `<strong> · ${before[j].hp} → ${after[j].hp} PV</strong>` : ''}</div>`
                  : '',
              )
              .join('') +
            '</div><button class="primary" id="use">Jouer la carte</button>'
          : '<p>' + reason + '</p>') +
        '</div>',
    )
    targets.forEach((j) => btn('#pick' + j, () => choose(j)))
    if (q)
      btn('#use', () => {
        dialog.close()
        if (!enemy) selected = k
        apply(q, 'card')
      })
  }
  choose(enemy ? s.target : selected)
}
function lesson(n) {
  const box = $('#lesson')
  const stages = [
    [
      'Les trois anneaux',
      'Alignez arme, élément et propriété sous votre héros. Tournez une couronne avec les flèches.',
    ],
    [
      'Une roue partagée',
      'Un cran coûte 1 PA et change aussi les intentions ennemies. Touchez un ennemi pour le viser.',
    ],
    [
      'Une carte par tour',
      'Glissez une carte sur un ennemi ou un anneau selon sa cible. Relâchez ailleurs pour annuler.',
    ],
    [
      'Avant de frapper',
      'Les barres montrent les pertes prévues. Annuler rend vos PA. Résoudre lance les actions dans l’ordre 1, 2, 3.',
    ],
    [
      'À vous de jouer',
      'Les anneaux restent en place. Essayez Eau puis Foudre, ou Glace puis Marteau. Touchez ? pour les règles.',
    ],
  ]
  box.hidden = n >= stages.length
  if (box.hidden) {
    delete $('main').dataset.lesson
    return write('intro32', true)
  }
  $('main').dataset.lesson = n
  const [title, desc] = stages[n]
  box.innerHTML = `<div><b>${n + 1}/5 · ${title}</b> ${desc}</div><div><button id="learn">${n === 4 ? 'Compris' : 'Suite'}</button><button id="skip">Passer</button></div>`
  btn('#skip', () => lesson(5))
  btn('#learn', () => lesson(n + 1))
}
btn('#info', () =>
  modal(
    'Les anneaux',
    '<button id="logView">Journal</button><button id="deckNow">Pioche</button><h3>' +
      boards[s.board || 0].name +
      '</h3>' +
      boards[s.board || 0].desc +
      '<p>' +
      roles[s.role || 0].join(' · ') +
      '</p>' +
      help +
      '<button id="guide">Revoir le tutoriel</button>',
  ),
)
$('article').addEventListener('click', (e) => {
  if (e.target.id === 'logView') showLog()
  if (e.target.id === 'deckNow')
    modal(
      'Pioche',
      '<p>' +
        (s.used == null
          ? 'Sans carte jouée, ' + cards[s.deck[0]].name + ' sera défaussée.'
          : cards[s.used].name +
            (cards[s.used].persistent
              ? ' ira sous la pioche.'
              : ' sera défaussée.')) +
        ' La défausse revient en fin de pioche quand il reste moins de quatre cartes.</p>' +
        (s.deck || [0, 1, 2, 3])
          .map(
            (id, i) =>
              '<p>' +
              (i < 4 ? 'Main' : i - 3) +
              ' · ' +
              cards[id].name +
              '</p>',
          )
          .join('') +
        'Défausse · ' +
        (s.discard || []).map((id) => cards[id].name).join(', '),
    )
  if (e.target.id === 'guide') {
    dialog.close()
    lesson(0)
  }
})
function showLog() {
  modal(
    'Journal',
    log
      .map(
        ({ turn, lines }) =>
          '<details><summary>Tour ' +
          turn +
          '</summary>' +
          lines.map((x) => '<p>' + x + '</p>').join('') +
          '</details>',
      )
      .join('') || 'Aucune action résolue.',
  )
}
function resume() {
  dialog.close()
  $('#hall').hidden = true
  $('main').hidden = false
  document.body.dataset.realm = s.board || 0
  sound.realm(s.board || 0)
  if (!view) view = stage($('main canvas'), opts)
  draw()
  if (!read('intro32', false) && !s.result) lesson(0)
  else {
    $('#lesson').hidden = true
    delete $('main').dataset.lesson
  }
}
function start(journey, variant = 0, chapter = null) {
  run = journey
  reward = null
  log = []
  selected = 0
  history = []
  s = run?.camp
    ? null
    : battle(p, run, run ? (run.code + run.step) % 3 : variant, chapter)
  save()
  if (s) {
    resume()
    if (!opts.reduced) {
      view.assemble()
      sound.play('assembly')
    }
  }
}
function restart(variant) {
  if (busy) return
  if (run)
    return modal(
      'Expédition',
      'Revenez au menu pour commencer une autre partie.',
    )
  start(null, variant, s.chapter)
}
const again =
  '<button class="primary" id="again">Recommencer</button><button id="variant">Autre configuration</button>'
function wire() {
  btn('#again', () => restart(s.variant))
  btn('#variant', () => restart((s.variant + 1) % 3))
}
btn('#settings', () => options(false))
function options(fromHome) {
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
      (fromHome
        ? ''
        : (run ? '' : '<p>' + again + '</p>') +
          '<button id="exit">Menu principal</button>') +
      '<section id="appOptions"></section>',
  )
  applicationSettings(modal)
  $('#music')
    .closest('label')
    .insertAdjacentHTML('afterend', '<button class="musicToggle"></button>')
  sound.controls()
  if (!fromHome) {
    if (!run) wire()
    btn('#exit', () => {
      save()
      ui.home()
    })
  }
  for (let el of document.querySelectorAll('article input'))
    el.oninput = () => {
      opts[el.id] = el.type === 'range' ? +el.value : el.checked
      write('options', opts)
      document.body.classList.toggle('calm', opts.reduced)
      sound.levels()
    }
}
function end() {
  const story = s.chapter != null,
    won = s.result === 'Victoire',
    last = story && won && s.chapter === chapters.length - 1
  let proceed = run?.camp
  modal(
    last
      ? 'Les cinq sceaux sont brisés'
      : reward?.final
        ? 'Expédition réussie'
        : s.result,
    `<p>Tour ${s.turn} · ${s.units[0].hp} PV restants</p>
  ${
    reward
      ? `<h3>+${reward.xp} XP · Niveau ${p.level}</h3>
  ${reward.replay ? '<p>Chapitre déjà gagné · XP réduite</p>' : ''}
  ${reward.count ? '<p>+' + reward.count + ' Ringpack' + (reward.count > 1 ? 's' : '') + '</p>' : ''}
  ${reward.discoveries.join(' · ')}`
      : ''
  }
  ${story ? `<p>${last ? 'Orion tombe. La première lumière traverse enfin la Crypte.' : chapters[s.chapter][0] + ' · ' + (s.chapter + 1) + '/5'}</p><button class="primary" id="storyNext">${last ? 'Retour à la campagne' : won ? 'Chapitre suivant' : 'Réessayer'}</button>` : proceed ? '<button id="continue" class="primary">Étape suivante</button>' : !run ? again : ''}
  <button id="exit">Menu principal</button><button id="logView">Journal</button>${p.packs || p.pack ? '<button id="openPacks">Ringpacks</button>' : ''}`,
  )
  if (story)
    btn('#storyNext', () =>
      last ? ui.campaign() : ui.brief(s.chapter + Number(won)),
    )
  else if (!run) wire()
  if (proceed) btn('#continue', ui.camp)
  btn('#exit', () => {
    save()
    ui.home()
  })
  if ($('#openPacks')) btn('#openPacks', () => ui.packs())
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
    '"/><path class="glint" pathLength="100" d="' +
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
    html += '<span class="impactBloom" style="' + pos + '"></span>'
  if (!opts.reduced)
    for (let j = 0; j < (opts.low ? 7 : 13); j++) {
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
let momentTimer
function moment(label, kind, ms) {
  const el = $('#moment')
  clearTimeout(momentTimer)
  el.textContent = label
  el.dataset.kind = kind
  if (!opts.reduced) $('#board').dataset.pulse = kind
  sound.accent(kind, label)
  momentTimer = setTimeout(() => {
    el.textContent = ''
    delete $('#board').dataset.pulse
  }, ms)
}
let skip = false
btn('#go', async () => {
  if (busy) {
    skip = true
    return
  }
  if (s.result) return end()
  const teaching = !$('#lesson').hidden
  lesson(5)
  busy = true
  skip = false
  draw()
  let { next, events } = resolve(s),
    units = s.units
  cycle(s, next)
  const seen = new Set(s.seen || [])
  let hp = s.units[0].hp
  next.unhurt = s.unhurt !== false
  for (let e of events) {
    if (e.units[0].hp < hp) next.unhurt = false
    hp = e.units[0].hp
    if (!e.actor)
      for (let f of [
        'fracture',
        'décharge',
        'brûlure',
        'double',
        'écho',
        'terre',
      ])
        if (e.detail.includes('(' + f + ')')) seen.add(f)
  }
  next.seen = [...seen]
  log.unshift({
    turn: s.turn,
    lines: events.map(
      (e) =>
        (s.units[e.actor]?.name || 'Crypte') +
        ' · ' +
        e.label +
        ' · ' +
        e.detail,
    ),
  })
  const shift = next.lastEvent?.turn === s.turn ? next.lastEvent : null
  const swap =
    !next.result &&
    exchange(s) &&
    next.units[1].identity !== s.units[1].identity
  const phase = next.phase === 2 && s.phase === 1
  if (shift) log[0].lines.push(shift.title + ' · ' + shift.label)
  if (swap) log[0].lines.push('Les jumeaux échangent leurs sièges.')
  if (phase) log[0].lines.push('Phase II · ' + phaseRules[s.board])
  if (next.result) {
    reward = finish(p, next, run)
    if (run) {
      if (next.result === 'Victoire' && !next.boss) {
        run.step++
        run.camp = true
      } else run.finished = true
    }
  }
  write('state', { s: next, history: [], p, run, log, reward })
  sound.play('go')
  for (let e of events) {
    let d = skip ? 70 : opts.fast || opts.reduced ? 285 : 730,
      c = hues[e.action] || hues[e.element]
    view.play(e, d, c)
    trail(e, c, d)
    await new Promise((r) => setTimeout(r, d * 0.42))
    sound.play(hues[e.action] ? e.action : e.element, e)
    if (e.reaction && !skip) moment(e.reaction, 'reaction', d)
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
  if (!s.result && (shift || phase || swap)) {
    const msg = [
      phase && 'Phase II',
      swap && 'Échange des jumeaux',
      shift && shift.title,
    ]
      .filter(Boolean)
      .join(' · ')
    moment(
      msg,
      shift?.kind || (phase ? 'phase' : 'swap'),
      skip ? 300 : opts.fast ? 600 : 1150,
    )
  }
  if (teaching && !s.result) lesson(4)
  if (s.result) sound.play(s.result)
})
const ui = hall({
  p,
  session: () => ({ s, run: run?.finished ? null : run }),
  save,
  start,
  resume,
  modal,
  sound,
  options,
  log: showLog,
})
btn('#menu', () => {
  if (!busy) ui.home()
})
function previewBoard(n) {
  return `<div class="nextBoard"><b>${announcement(s)}</b><p>${explain(s.upcoming)}</p>
 ${s.active ? '<p>Actif · ' + s.active.label + '. ' + explain(s.active) + '</p>' : ''}
 <h3>Ordre de ce tour</h3>${order(s)
   .filter((i) => s.units[i].hp)
   .map((i) => s.units[i].name)
   .join(' → ')}
 ${s.units.map((u, i) => (u.hp && rule(s, i) ? '<p><b>' + u.name + '</b> · ' + rule(s, i) + '</p>' : '')).join('')}
 ${
   n.result
     ? '<p>' + n.result + ' · aucun événement après le combat.</p>'
     : '<h3>Tour ' +
       n.turn +
       ' · après résolution</h3>' +
       (n.lastEvent?.turn === s.turn
         ? '<p>' +
           n.lastEvent.title +
           ' · ' +
           (n.lastEvent.kind === 'mutation'
             ? 'Propriété ' +
               (n.lastEvent.slot + 5) +
               ' → ' +
               n.rings[2][n.lastEvent.slot + 4]
             : n.lastEvent.label) +
           '</p>'
         : '') +
       (n.phase === 2 && s.phase === 1
         ? '<p>Phase II · ' + phaseRules[n.board] + '</p>'
         : '') +
       n.units
         .filter((u) => u.hp)
         .map(
           (u) =>
             '<p><b>' +
             u.name +
             ' · ' +
             u.hp +
             ' PV</b><br>' +
             visibleRings(n)
               .map(
                 (r, i) =>
                   (i === 2
                     ? intent(n, n.units.indexOf(u)).property
                     : r[u.slot]) + (n.marks?.[i][u.slot] ? ' ✦' : ''),
               )
               .join(' · ') +
             '</p>',
         )
         .join('')
 }
 </div>`
}
btn('#forecast', () => {
  const n = resolve(s).next
  modal(boards[s.board].name, previewBoard(n) + terrainGuide(s.board, s, n))
})
ui.home()
startUpdates()
