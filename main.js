import { tracker } from './v4/compare.js'
import { legend, cardIcon } from './legend.js'
import { turntable } from './workshop.js'
import { openCombos, comboName } from './combos.js'
import {
  display,
  glyph,
  triad,
  lineHero,
  describeTip,
  compare,
} from './alignment.js'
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
const compareTurns = tracker(3)
const $ = (s) => document.querySelector(s),
  btn = (s, f) => ($(s).onclick = f)
const opts = {
  music: 55,
  sound: 55,
  air: 26,
  buzz: true,
  assist: true,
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
  busy = false,
  mode = '',
  pending = null,
  focusTimer,
  diffTimer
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

function renderHand() {
  const ids = s.deck?.slice(0, 4) || [0, 1, 2, 3]
  $('#hand').innerHTML = ids
    .map((i) => {
      let c = cards[i]
      return `<button data-card="${i}" class="card rank${c.rarity} ${s.used === i ? 'active' : ''}" style="${imageStyle(i)}" aria-label="${c.name}, ${c.cost} PA, ${c.desc}" ${busy ? 'disabled' : ''}><b>${c.cost}</b><span><strong>${c.name}</strong><small>${faces[i]}</small><em title="${c.kind === 'ring' ? 'Anneau' : 'Ennemi'}">${cardIcon(c.kind === 'ring')}</em></span></button>`
    })
    .join('')
  document.querySelectorAll('.card').forEach((el, k) => {
    const id = ids[k]
    el.onclick = () => {
      if (!busy && !mode) chooseCard(id)
    }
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
            Math.hypot(x - (i === 1 ? -4.14 : 4.14), y + 3.65) < 1.53)
        )
          return i
      }
    } else if (r >= 0.9 && r <= 4.78) return r > 3.25 ? 0 : r > 2.1 ? 1 : 2
    return -1
  }
  bindDrop(el, {
    locate,
    preview(k) {
      clearTimeout(diffTimer)
      clearTimeout(focusTimer)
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
      paint((q || s).units, q || s, q ? s : null)
      view.show(q || s, q && !enemy ? k : selected, p.look)
      view.focus?.(q && !enemy ? k : -1)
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
        planCard(id, k)
      } else {
        draw()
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
function paint(units = s.units, state = s, previous = null) {
  const projection = mode === 'future'
  const n = busy || projection ? state : resolve(state).next
  const after =
    busy || projection ? units : units.map((u, i) => byIdentity(n, u, i))
  const sequence = order(state)
  const prevNext = previous && resolve(previous).next
  units.forEach((u, i) => {
    const el = $('#u' + i),
      e = intent(state, i),
      tip = i
        ? null
        : lineHero(state, e, selected, opts.assist && !busy && !mode)
    if (!i) view.hint(tip?.count ? tip.r : -1, tip?.slot)
    const special = comboName(e)
    el.hidden = !u.hp
    el.classList.toggle('mark', state.target === i)
    const old = previous && intent(previous, i)
    const value = e.label.replace(e.action, '').trim()
    const actual = e.label.startsWith(e.action)
    const change =
      old && old.label !== e.label && old.label.startsWith(old.action)
    const first = change
      ? '<span class="was">' +
        glyph(old.action) +
        old.label.replace(old.action, '') +
        ' → </span>'
      : ''
    const outcome = actual
      ? glyph(e.action) +
        ' ' +
        value +
        (e.action === 'Bouclier' && e.target !== i
          ? ' → ' + (sequence.indexOf(e.target) + 1)
          : '')
      : e.label
    const label = i ? u.name : describeTip(tip) || special || ''
    const stateText =
      u.status || (!projection && after[i].status ? '→ ' + after[i].status : '')
    const delta = previous
      ? byIdentity(prevNext, previous.units[i], i).hp - after[i].hp
      : 0
    const advantage = delta * (i ? 1 : -1)
    const note = advantage
      ? '<span class="gain" data-positive="' +
        (advantage > 0) +
        '">' +
        (advantage > 0 ? '✓' : '!') +
        ' ' +
        (delta > 0 ? '−' : '+') +
        Math.abs(delta) +
        ' PV</span>'
      : ''
    el.innerHTML =
      '<i>' +
      e.order +
      '</i>' +
      (label ? '<strong>' + label + '</strong>' : '') +
      (i ? bar(u, after[i]) : '') +
      (i && !change
        ? '<span class="subGlyphs">' +
          glyph(e.element) +
          glyph(e.property) +
          '</span>'
        : '') +
      '<em aria-label="' +
      e.label +
      '">' +
      first +
      outcome +
      '</em>' +
      (!i ? '<span id="health">' + bar(u, after[i]) + '</span>' : '') +
      (note || (stateText ? '<small>' + stateText + '</small>' : ''))
    el.title = display(
      [
        u.name,
        e.action,
        e.element,
        e.property,
        e.label,
        rule(state, i),
        e.detail,
      ].join(' · '),
    )
    el.setAttribute('aria-label', el.title)
    el.classList.toggle('notable', !!special || !!tip)
    if (!i && !busy && state === s) {
      const last = el.dataset.special
      el.dataset.special = special
      if (
        last !== undefined &&
        special &&
        special !== last &&
        !s.result &&
        !opts.reduced &&
        !$('#lesson').offsetHeight
      )
        moment(special, 'align', opts.fast ? 450 : 950)
    }
    el.dataset.speed = e.order < sequence.indexOf(0) + 1 ? 'fast' : 'normal'
  })
  if (!busy)
    $('#go').title =
      s.used == null ? 'Défausse · ' + cards[s.deck[0]].name : 'Résoudre'
}
function resetMode() {
  clearTimeout(focusTimer)
  clearTimeout(diffTimer)
  mode = ''
  pending = null
  delete $('main').dataset.mode
  delete $('#board').dataset.ring
  for (const i of [1, 2]) $('#u' + i).classList.remove('dropTarget')
  $('#context').hidden = true
  delete $('main').dataset.aim
  view?.focus?.(-1)
}
function draw(previous = null) {
  if (!busy && !s.result)
    compareTurns.observe(
      JSON.stringify([s.rings, s.target, s.used, s.cardTarget]),
    )
  resetMode()
  sound.score(s, busy)
  view.show(s, selected, p.look)
  const banner = $('#forecast')
  const compact =
    s.upcoming?.kind === 'fracture' && !s.upcoming.cancelled
      ? (s.turn === s.upcoming.turn
          ? 'Après ce tour'
          : 'Fin du tour ' + s.upcoming.turn) +
        ' · Rotation · ' +
        s.upcoming.label
      : s.upcoming
        ? announcement(s)
            .replace('Fracture temporelle', 'Fracture')
            .replace('Inversion des pôles', 'Inversion')
            .replace('Engrenage grippé', 'Blocage')
            .replace('Fin du tour', 'Ce tour')
        : ''
  const current = s.active?.label || forecast(s)
  const arrow = icon(
    'M2 12Q12 -2 22 12Q12 26 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  )
  banner.innerHTML =
    arrow +
    '<b>' +
    display((exchange(s) ? '↔ ' : '') + (compact || current)) +
    '</b>'
  banner.setAttribute(
    'aria-label',
    'Aperçu du prochain tour · ' + display(compact || current),
  )
  $('#detail').disabled = busy
  banner.dataset.due = s.upcoming?.turn === s.turn
  banner.title = 'Prévision du plateau'
  banner.disabled = busy
  $('#forecast').hidden = false
  $('#menu span').textContent = boards[s.board].name
  $('#menu small').textContent = s.active
    ? display(s.active.title)
    : s.boss
      ? 'Phase ' + (s.phase === 2 ? 'II' : 'I')
      : ''
  $('#menu').title = 'Menu principal'
  $('#menu').disabled = busy
  $('main').classList.toggle('resolving', busy)
  paint(s.units, s, previous)
  if (previous)
    diffTimer = setTimeout(() => {
      if (!busy && !mode) paint()
    }, 1450)
  $('#turn').innerHTML =
    s.turn +
    (s.curse
      ? '<span id="curse" title="Malédiction">☽ −' + s.curse + '</span>'
      : '')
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
  $('#prev').disabled = $('#next').disabled = busy
  $('#controls').classList.toggle(
    'unavailable',
    s.ap < price(s, selected) || !legalRotation(s, selected),
  )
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
  draw(history.at(-1))
  if (!$('#lesson').hidden)
    lesson(fx === 'card' ? 3 : Math.max(1, +$('main').dataset.lesson))
}
function focusRing() {
  clearTimeout(focusTimer)
  $('main').dataset.mode = 'rotate'
  view.focus?.(selected)
  focusTimer = setTimeout(() => {
    if (!mode) {
      delete $('main').dataset.mode
      view.focus?.(-1)
    }
  }, 1300)
}
function turn(d) {
  if (busy || mode || s.result) return
  if (!legalRotation(s, selected)) return moment('Couronne gelée', 'lock', 850)
  const next = move(s, selected, d)
  if (!next) {
    moment('Il faut ' + price(s, selected) + ' PA', 'denied', 780)
    return
  }
  apply(next)
  focusRing()
}
btn('#prev', () => turn(-1))
btn('#next', () => turn(1))
btn('#ring', () => {
  selected = (selected + 1) % 3
  draw()
  if ($('main').dataset.lesson === '0') lesson(0)
  focusRing()
})
btn('#undo', () => {
  if (history.length && !busy && !mode && !$('#heldCard')) {
    s = history.pop()
    save()
    draw()
    if (!$('#lesson').hidden) lesson(history.length ? 1 : 0)
    sound.play('move')
  }
})
function modal(title, body) {
  $('article').innerHTML = '<h2>' + title + '</h2>' + display(body)
  dialog.showModal()
  dialog.scrollTop = 0
}
btn('#close', () => dialog.close())
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}
function inspect(i) {
  if (busy || mode) return
  let u = s.units[i],
    e = intent(s, i),
    final = byIdentity(resolve(s).next, u, i)
  modal(
    u.name,
    triad(e) +
      '<b>' +
      (comboName(e) ? comboName(e) + ' · ' : '') +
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
      '</p><button id="seeFigure">Examiner la figurine</button>' +
      (i === 1 && s.boss
        ? '<p>' + talents[s.board][0] + ' · ' + talents[s.board][2] + '</p>'
        : ''),
  )
  btn('#seeFigure', () => portrait(i))
}
function portrait(i) {
  const u = s.units[i]
  modal(
    u.name,
    '<canvas id="portrait34" aria-label="Faites glisser pour tourner la figurine"></canvas><div class="poseTools"><button id="poseLeft" aria-label="Tourner à gauche">↶</button><button id="poseZoom">Zoom</button><button id="poseRight" aria-label="Tourner à droite">↷</button><button id="poseBack">Calcul</button></div>',
  )
  const model = turntable($('#portrait34'))
  model.show(p.look, u.identity || i, s.board, s.boss)
  const dispose = () => model.dispose()
  dialog.addEventListener('close', dispose, { once: true })
  btn(
    '#poseZoom',
    () => ($('#poseZoom').textContent = model.zoom() ? 'Reculer' : 'Zoom'),
  )
  btn('#poseLeft', () => model.turn(-Math.PI / 3))
  btn('#poseRight', () => model.turn(Math.PI / 3))
  btn('#poseBack', () => {
    dialog.removeEventListener('close', dispose)
    dispose()
    inspect(i)
  })
}
function target(i) {
  if (mode === 'future') return
  if (mode === 'card') {
    if (pending.enemy && i) planCard(pending.id, i)
    return
  }
  if (i && !$('#lesson').hidden && +$('main').dataset.lesson < 3) {
    if (s.target === i) return lesson(2)
  }
  if (busy) return
  if (!i || s.target === i) return inspect(i)
  if (!busy && s.units[i].hp) {
    history = history.map((q) => aim(q, i))
    s = aim(s, i)
    save()
    draw()
    if (!$('#lesson').hidden && +$('main').dataset.lesson < 3) lesson(2)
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
function compareRing(r, slot) {
  if (busy || s.result || mode) return
  selected = r
  draw()
  compare(s, r, modal, apply, () => openCombos(p, s, modal), slot)
}
document
  .querySelectorAll('#alignment button')
  .forEach((el, i) => (el.onclick = () => compareRing(i)))
let gesture
const cv = $('canvas')
function point(e) {
  let b = cv.getBoundingClientRect(),
    x = ((e.clientX - b.left) / b.width - 0.5) * 14,
    y = ((e.clientY - b.top) / b.height - 0.5) * 14
  return { x, y, r: Math.hypot(x, y / 0.832) }
}
cv.onpointerdown = (e) => {
  if (busy || gesture || s.result || mode === 'future' || $('#heldCard')) return
  const { x, y, r } = point(e),
    unit = [
      [0, 4.87],
      [-4.14, -3.65],
      [4.14, -3.65],
    ].findIndex(([a, b]) => Math.hypot(x - a, y - b) < 1.02)
  if (unit < 0 && (r < 0.93 || r > 4.72)) return
  cv.setPointerCapture(e.pointerId)
  const ring = r > 3.25 ? 0 : r > 2.1 ? 1 : 2
  if (mode === 'card') {
    if (pending.enemy && unit > 0 && s.units[unit].hp)
      planCard(pending.id, unit)
    if (!pending.enemy && unit < 0) planCard(pending.id, ring)
    return
  }
  if (unit < 0 && selected !== ring) {
    selected = ring
    draw()
  }
  if (unit < 0) focusRing()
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
      compareRing(ring, k)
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
            '</div><div class="approval"><button id="onBoard">Sur le plateau</button><button class="primary" id="use">Jouer · ' +
            c.cost +
            ' PA</button></div>'
          : '<p>' + reason + '</p>') +
        '</div>',
    )
    const art = $('.playCard .art')
    art.insertAdjacentHTML(
      'beforeend',
      '<button class="enlarge" aria-label="Agrandir l’illustration" aria-expanded="false">⤢</button>',
    )
    art.onclick = () => {
      const big = art.classList.toggle('expanded')
      art.querySelector('button').setAttribute('aria-expanded', big)
      art.querySelector('button').textContent = big ? '−' : '⤢'
    }
    targets.forEach((j) => btn('#pick' + j, () => choose(j)))
    if (q) {
      btn('#onBoard', () => {
        dialog.close()
        planCard(i, k)
      })
    }
    if (q)
      btn('#use', () => {
        dialog.close()
        if (!enemy) selected = k
        apply(q, 'card')
      })
  }
  const first = enemy ? s.target : selected
  choose(
    card(s, i, first) ? first : ([0, 1, 2].find((k) => card(s, i, k)) ?? first),
  )
}
function lesson(n) {
  const box = $('#lesson'),
    main = $('main')
  box.hidden = n >= 5
  delete main.dataset.coach
  if (box.hidden) {
    delete main.dataset.lesson
    return write('intro32', true)
  }
  const h = intent(s, 0),
    first = s.units[1]
  const alive = [1, 2].filter((i) => s.units[i].hp)
  const other = alive.find((i) => i !== s.target) ?? alive[0]
  const named = (i) =>
    ({ Gobelin: 'le Gobelin', Squelette: 'le Squelette' })[s.units[i].name] ||
    s.units[i].name
  const targetName = named(other)
  const next = resolve(s).next
  const left = move(s, 0, -1)
  const opening =
    s.turn === 1 &&
    s.board === 0 &&
    selected === 0 &&
    first.name === 'Squelette' &&
    intent(s, 1).action === 'Épée' &&
    left &&
    intent(left, 1).action === 'Vide'
  const trial = card(s, 2, s.target)
  const entrave = trial && resolve(trial).next.units[0].hp > next.units[0].hp
  const canPlay = s.deck
    .slice(0, 4)
    .find((id) => [0, 1, 2].some((k) => card(s, id, k)))
  const e = s.upcoming
  const rotate = e?.kind === 'fracture' && !e.cancelled

  if (n === 0 && !move(s, selected, -1)) n = 1
  if (n === 2 && (s.used != null || canPlay == null)) n = 3
  const steps = [
    [
      'Battez les deux ennemis',
      opening
        ? 'Touchez ↺ à gauche d’Action pour priver le Squelette de son attaque.'
        : 'Vous êtes en bas. Tournez un anneau avec ↺ et observez les trois actions.',
      'prev',
    ],
    [
      intent(s, 1).action === 'Vide' && first.hp
        ? first.name + ' sur Vide · il passe'
        : display([h.action, h.element, h.property].join(' · ')),
      'Les anneaux sont partagés. Touchez ' + targetName + ' pour le viser.',
      'u' + other,
    ],
    [
      'Une carte par tour',
      entrave
        ? 'Glissez Entrave sur ' +
          named(s.target) +
          ' puis confirmez pour réduire son attaque.'
        : 'Touchez une carte, choisissez sa cible puis Jouer. Les gemmes indiquent vos PA.',
      entrave ? 'entrave' : 'hand',
    ],
    [
      'Vos PV · ' + s.units[0].hp + ' → ' + next.units[0].hp,
      'Les numéros donnent l’ordre. Touchez Résoudre pour jouer ce tour.',
      'go',
    ],
    [
      rotate ? 'Rotation après le tour ' + e.turn : 'Prévoir le prochain tour',
      rotate
        ? e.label + ' · La roue tournera seule. Aperçu montre le prochain tour.'
        : 'Touchez le bandeau pour voir la suite sans dépenser de PA.',
      'forecast',
    ],
  ]
  if (
    n === 1 &&
    history.length === 1 &&
    s.turn === 1 &&
    s.board === 0 &&
    h.action === 'Soin' &&
    h.label === 'Soin 0' &&
    intent(history[0], 0).action === 'Épée'
  ) {
    steps[n] = [
      'Un soin sans effet',
      'Vos PV sont déjà au maximum. Touchez Annuler pour récupérer votre PA.',
      'undo',
    ]
  }
  const [title, desc, coach] = steps[n]
  main.dataset.lesson = n
  main.dataset.coach = coach
  box.innerHTML = `<div aria-live="polite"><b>${n + 1}/5 · ${title}</b>${desc}</div><div><button id="learn">${n === 4 ? 'Aperçu' : n === 2 ? 'Sans carte' : 'Symboles'}</button><button id="skip">${n === 4 ? 'Terminer' : 'Passer'}</button></div>`
  btn('#skip', () => lesson(5))
  btn('#learn', () => {
    if (n === 4) {
      lesson(5)
      preview()
    } else if (n === 2) lesson(3)
    else legend(modal, s)
  })
}
btn('#info', () =>
  modal(
    'Les anneaux',
    '<button id="combatLegend">Pictogrammes</button><button id="guide">Tutoriel</button><button id="openCombo">Combinaisons</button><button id="logView">Journal</button><button id="deckNow">Pioche</button><h3>' +
      boards[s.board || 0].name +
      '</h3>' +
      boards[s.board || 0].desc +
      '<p>' +
      roles[s.role || 0].join(' · ') +
      '</p>' +
      help,
  ),
)
$('article').addEventListener('click', (e) => {
  if (e.target.id === 'combatLegend') legend(modal, pending?.q ?? s)
  if (e.target.id === 'openCombo') openCombos(p, s, modal)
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
    selected = 0
    draw()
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
  compareTurns.reset()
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
    delete $('main').dataset.coach
  }
}
function start(journey, variant = 0, chapter = null) {
  run = journey
  reward = null
  log = []
  selected = 0
  delete $('#u0').dataset.special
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
  if (mode) draw()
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
      assist: 'Conseils de combinaison',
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
      if (el.id === 'assist' && !fromHome) draw()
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
function traceGlyphs(e, d, c) {
  const a = (s.units[e.actor].slot * Math.PI) / 4
  const disc = document.createElement('span')
  disc.className = 'channel'
  const ratio =
    cv.getBoundingClientRect().height /
    $('#board').getBoundingClientRect().height /
    1.4
  disc.style.setProperty('--tone', c)
  for (const [j, r] of [1.53, 2.7, 3.87].entries()) {
    const flash = document.createElement('i')
    flash.style.left = 50 + r * 10 * Math.sin(a) + '%'
    flash.style.top = 50 - r * 8.32 * ratio * Math.cos(a) + '%'
    flash.style.animationDuration = d * 0.4 + 'ms'
    flash.style.animationDelay = d * 0.085 * j + 'ms'
    disc.append(flash)
  }
  $('#board').append(disc)
  setTimeout(() => disc.remove(), d)
}
function trail(e, c, d) {
  if (opts.reduced || e.actor < 0 || e.action === 'Vide') return
  const coords = [
    [50, 97],
    [9, 14],
    [91, 14],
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
      [9, 14],
      [91, 14],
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
  if (mode || $('#heldCard')) return
  if (busy) {
    skip = true
    return
  }
  if (s.result) return end()
  compareTurns.finish()
  const teaching = !$('#lesson').hidden
  lesson(5)
  busy = true
  skip = false
  draw()
  let { next, events } = resolve(s),
    units = s.units
  cycle(s, next)
  const seen = new Set(s.seen || [])
  const heroEvent = events.find((e) => e.actor === 0)
  const special = heroEvent && comboName(heroEvent)
  next.combos = [
    ...new Set([...(s.combos || []), ...(special ? [special] : [])]),
  ]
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
    const actor = $('#u' + e.actor)
    if (actor) actor.classList.add('acting')
    if (!opts.reduced && e.actor >= 0 && e.action !== 'Vide')
      traceGlyphs(e, d, c)
    view.play(e, d, c)
    trail(e, c, d)
    await new Promise((r) => setTimeout(r, d * 0.42))
    sound.play(hues[e.action] ? e.action : e.element, e)
    if (!skip && !e.actor && special) moment(special, 'align', d)
    else if (e.reaction && !skip) moment(e.reaction, 'reaction', d)
    e.units.forEach((u, i) => {
      let diff = u.hp - units[i].hp,
        guard = u.shield - units[i].shield
      if (diff || guard > 0) burst(i, diff || guard, c, d * 0.8, e.element)
    })
    units = e.units
    paint(units)
    const blocked = e.detail.match(/(\d+) absorbés/)
    if (blocked) {
      const target = $('#u' + e.target)
      target.querySelector('small')?.remove()
      target.insertAdjacentHTML(
        'beforeend',
        '<small>Parade · ' + blocked[1] + '</small>',
      )
    }
    await new Promise((r) => setTimeout(r, d * 0.58))
    actor?.classList.remove('acting')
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
  if (!busy) {
    resetMode()
    ui.home()
  }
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
function openForecast() {
  const source = pending?.q ?? s,
    n = resolve(source).next
  modal(
    boards[s.board].name,
    previewBoard(n) + terrainGuide(s.board, source, n),
  )
}
function planCard(id, k) {
  const q = card(s, id, k),
    c = cards[id],
    enemy = c.kind === 'enemy'
  if (!q) {
    moment('Cible indisponible', 'denied', 650)
    return
  }
  resetMode()
  mode = 'card'
  pending = { id, k, enemy, q }
  $('main').dataset.aim = enemy ? 'enemy' : 'ring'
  $('main').dataset.mode = 'card'
  const active = enemy ? selected : k
  view.show(q, active, p.look)
  if (!enemy) {
    $('#board').dataset.ring = k
    view.focus?.(k)
  }
  paint(q.units, q, s)
  for (const i of [1, 2])
    $('#u' + i).classList.toggle('dropTarget', enemy && k === i)
  const banner = $('#context')
  banner.hidden = false
  const targets = enemy ? [1, 2].filter((j) => s.units[j].hp) : [0, 1, 2]
  banner.innerHTML =
    '<b>' +
    c.name +
    ' · ' +
    c.cost +
    ' PA · reste ' +
    q.ap +
    ' PA</b><div>' +
    targets
      .map(
        (j) =>
          '<button data-aim="' +
          j +
          '" ' +
          (card(s, id, j) ? '' : 'disabled') +
          ' aria-pressed="' +
          (j === k) +
          '">' +
          (enemy ? s.units[j].name : names[j]) +
          '</button>',
      )
      .join('') +
    '</div><span>' +
    display(
      !changesOutcome(s, q)
        ? 'Aucun changement prévu'
        : announcement(q) !== announcement(s)
          ? announcement(q)
          : c.desc,
    ) +
    '</span><div><button id="cancelPlan">Annuler</button><button class="primary" id="confirmPlan">Jouer · ' +
    c.cost +
    ' PA</button></div>'
  for (const el of banner.querySelectorAll('[data-aim]'))
    el.onclick = () => planCard(id, +el.dataset.aim)
  btn('#cancelPlan', () => draw())
  btn('#confirmPlan', () => {
    if (!enemy) selected = k
    apply(q, 'card')
  })
}
function preview() {
  if (mode) {
    draw()
    return
  }
  const n = resolve(s).next
  if (n.result) return openForecast()
  resetMode()
  mode = 'future'
  $('main').dataset.mode = mode
  view.show(n, selected, p.look)
  view.preview?.(s, n)
  paint(n.units, n)
  $('#forecast b').textContent = 'Aperçu · Tour ' + n.turn + ' · Revenir'
  const box = $('#context')
  box.hidden = false
  const event = n.lastEvent?.turn === s.turn ? n.lastEvent : null
  const headline = event
    ? event.title +
      ' · ' +
      (event.kind === 'mutation'
        ? 'Propriété ' + (event.slot + 5) + ' → ' + n.rings[2][event.slot + 4]
        : event.label)
    : announcement(s) || forecast(n)
  const projected =
    (event
      ? ''
      : s.upcoming?.cancelled
        ? 'Événement annulé. '
        : 'Aucun événement à cette résolution. ') + forecast(n)
  box.innerHTML =
    '<b>' +
    display(headline) +
    '</b><span>' +
    display(projected) +
    '</span><div><button id="rulesNow">Détail</button><button class="primary" id="backNow">Revenir au tour ' +
    s.turn +
    '</button></div>'
  btn('#rulesNow', openForecast)
  btn('#backNow', () => draw())
}
btn('#forecast', preview)
btn('#detail', openForecast)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mode && !dialog.open) draw()
})
ui.home()
startUpdates()
