import { tracker, summary, clearRecords } from './compare.js'
import { audio } from '../audio.js'
import { stage } from './scene.js'
import {
  cards,
  wheels,
  wheelNames,
  spent,
  valid,
  create,
  rotate,
  resolve,
  encounters,
} from './engine.js'
import { detail, modal, sign } from './cards.js'
import { builder } from './builder.js'
const metrics = tracker(4)
const $ = (q) => document.querySelector(q),
  btn = (q, f) => ($(q).onclick = f)
const key = 'ringfall4.prototype.1'
const initial = () => ({
  sets: [0, 1, 2].map((i) => ({ name: wheelNames[i], ids: wheels[i].slice() })),
  index: 0,
  encounter: 0,
  shift: 0,
  opts: {
    fast: false,
    reduced: matchMedia('(prefers-reduced-motion:reduce)').matches,
    low: false,
    sound: 65,
    air: 20,
    music: 36,
    buzz: true,
  },
  run: null,
  tutorial: true,
})
function load() {
  try {
    const x = JSON.parse(localStorage.getItem(key))
    if (x?.sets?.length === 3 && x.sets.every((w) => valid(w.ids))) return x
  } catch {}
  return initial()
}
const data = load(),
  opts = data.opts,
  sound = audio(opts, '../')
let view,
  busy = false,
  ghost = 0,
  gesture = null,
  noticeTimer,
  finishAnim,
  quick = false
const arrow = (n) => (n > 0 ? '↻ ' : '↺ ') + Math.abs(n)
const spinPath =
  '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.2"><path d="M27 13A11.5 11.5 0 1 0 25 23M27 5v8h-8"/></svg>'
$('#left').innerHTML = $('#right').innerHTML = spinPath
$('.prefs').innerHTML =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 6h4m4 0h12M2 12h12m4 0h4M2 18h6m4 0h10"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></svg>'
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    notice('Sauvegarde locale indisponible')
  }
}
function notice(msg) {
  clearTimeout(noticeTimer)
  $('#notice').textContent = msg
  noticeTimer = setTimeout(() => ($('#notice').textContent = ''), 1700)
}
function screen(id) {
  $('#overlay').close()
  for (const name of ['menu', 'builder', 'fight'])
    $('#' + name).hidden = name !== id
  if (id !== 'fight') sound.score(null)
}
function menu() {
  screen('menu')
  const e = encounters[data.encounter],
    r = data.run,
    active = r && !r.base.result
  $('#resume').hidden = !active
  $('#portal').classList.toggle('hasRun', !!active)
  if (active) $('#resume').textContent = 'Reprendre · Tour ' + r.base.turn
  $('#start').textContent = active ? 'Nouveau combat' : 'Entrer dans la Crypte'
  $('#start').classList.toggle('primary', !active)
  $('#choose').innerHTML =
    `<small>Rencontre 0${data.encounter + 1} / 03</small>${e.name}`
  $('#story').textContent = e.desc
  $('#options').textContent =
    data.sets[data.index].name +
    ' · ' +
    (data.shift === 0
      ? 'Départ classique'
      : data.shift === -1
        ? 'Départ aléatoire'
        : 'Départ ' + arrow(data.shift)) +
    ' ›'
}
function select(n) {
  data.encounter = (n + encounters.length) % encounters.length
  save()
  menu()
  sound.play('tap')
}
btn('#earlier', () => select(data.encounter - 1))
btn('#later', () => select(data.encounter + 1))
btn('#choose', () => select(data.encounter + 1))
btn('#edit', () => {
  screen('builder')
  builder($('#builder'), {
    sets: data.sets,
    index: data.index,
    onBack: menu,
    onSave(sets, index) {
      data.sets = sets
      data.index = index
      save()
      menu()
      notice('Roue enregistrée')
    },
  })
})
btn('#options', () => {
  const d = modal(
    'Préparation',
    '<label>Roue enregistrée<select id="set"></select></label><label>Position de départ<select id="shift"></select></label><p>Le décalage initial s’applique aux huit cartes. Votre roue enregistrée reste intacte.</p><button class="primary" id="ready">Choisir</button>',
  )
  data.sets.forEach((s, i) => $('#set').add(new Option(s.name, i)))
  ;[
    'Classique',
    '↻ 1',
    '↻ 2',
    '↻ 3',
    '↻ 4',
    '↻ 5',
    '↻ 6',
    '↻ 7',
    'Aléatoire',
  ].forEach((s, i) => $('#shift').add(new Option(s, i === 8 ? -1 : i)))
  $('#set').value = data.index
  $('#shift').value = data.shift
  btn('#ready', () => {
    data.index = +$('#set').value
    data.shift = +$('#shift').value
    save()
    d.close()
    menu()
  })
})
function prefs() {
  const sliders = { music: 'Musique', sound: 'Bruitages', air: 'Ambiance' }
  const flags = {
    fast: 'Animations rapides',
    reduced: 'Mouvements réduits',
    low: 'Mode allégé',
    buzz: 'Vibrations',
  }
  const d = modal(
    'Réglages',
    Object.entries({ ...sliders, ...flags })
      .map(
        ([k, label]) =>
          `<label>${label}<input data-pref="${k}" ${k in sliders ? 'type="range" min="0" max="100" value="' + opts[k] + '"' : 'type="checkbox" ' + (opts[k] ? 'checked' : '')}></label>`,
      )
      .join('') +
      '<button id="analysis">Comparer mes tours III et IV</button><button id="teach">Réactiver le tutoriel du duel</button><p>Prototype IV · Les parties, cartes et réglages de Ringfall III restent séparés.</p>',
  )
  d.querySelectorAll('input').forEach(
    (input) =>
      (input.oninput = () => {
        opts[input.dataset.pref] =
          input.type === 'range' ? +input.value : input.checked
        save()
        sound.levels()
        view?.resize()
      }),
  )
  btn('#analysis', () => {
    modal(
      'Mes tours',
      summary() +
        '<p>Sur cet appareil, les 50 derniers tours de chaque version. Durée médiane avant validation, hors arrière-plan. Moyenne des changements de plan et des plans distincts affichés, départ compris. Aucun envoi en ligne.</p><button id="clearStats">Effacer ces mesures</button>',
    )
    btn('#clearStats', () => {
      clearRecords()
      d.close()
    })
  })
  btn('#teach', () => {
    data.tutorial = true
    save()
    d.close()
    notice('Guide activé pour le premier tour du duel')
  })
}
btn('.prefs', prefs)
function begin(replay = false) {
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]
  const base = replay
    ? data.run.start
    : create(
        data.sets[data.index].ids,
        data.encounter,
        seed,
        data.shift === -1 ? seed % 8 : data.shift,
      )
  data.run = { start: base, base, offset: 0, target: 1, history: [], log: [] }
  save()
  enter()
}
btn('#start', () => {
  if (!data.run || data.run.base.result) return begin()
  modal(
    'Nouveau combat',
    '<p>La partie en cours sera remplacée. Vos roues enregistrées seront conservées.</p><button class="primary" id="confirm">Commencer</button>',
  )
  btn('#confirm', () => begin())
})
btn('#resume', enter)
function enter() {
  screen('fight')
  metrics.reset()
  if (!view) view = stage($('canvas'), opts)
  view.resize()
  ghost = 0
  paint()
  if (!opts.reduced) {
    view.assemble()
    sound.play('assembly')
  }
}
btn('#back', () => {
  if (!busy && !gesture) menu()
})
function reset() {
  if (busy) return
  modal(
    'Recommencer',
    '<p>Reprendre au premier tour avec les mêmes cartes et les mêmes événements ?</p><button id="restart" class="primary">Rejouer</button>',
  )
  btn('#restart', () => begin(true))
}
function guide() {
  if (busy || gesture) return
  const { base } = data.run
  modal(
    'La Crypte',
    `<p>${encounters[base.encounter].desc}</p>
 <p>Votre carte est en bas. Chaque figurine joue la carte face à elle. Touchez une dalle pour lire son effet, un ennemi pour le viser.</p>
 <p><b>Dalles éteintes · ×</b> Après chaque tour, les cartes sous les figurines s’éteignent pour les deux camps. Laissez une carte devant un siège libre pendant une résolution pour la réactiver.</p>
 <p>Tournez de zéro à deux crans. Gardez le doigt sur une flèche pour essayer. La flèche entre les PV indique la vie prévue.</p>
 <p>Vous jouez en premier, puis les ennemis vivants dans l’ordre indiqué. La protection expire juste avant la prochaine action de son créateur. Égalité après ${base.limit} tours sans vainqueur.</p>
 <p>◆ Cible · ◈ Protection. Pendant un glissement, l’écart de PV compare le nouveau plan au précédent. Relâchez la flèche en dehors pour abandonner l’essai.</p><button id="report">Détail du tour</button><button id="tryAgain">Recommencer</button><button id="settings">Réglages</button>`,
  )
  btn('#settings', prefs)
  btn('#tryAgain', reset)
  btn('#report', report)
}
btn('#help', guide)
btn('#turn', guide)
function plan() {
  const r = data.run
  const s = rotate(r.base, r.offset + ghost)
  return { s, ...resolve(s, r.target) }
}
function cardLabel(s, id) {
  return spent(s, id)
    ? '<span class="unlit">× ' + cards[id].name + ' · inactive</span>'
    : sign(id) + ' ' + cards[id].name
}
function report() {
  if (busy || gesture || data.run?.base.result) return
  const { s, next, events, notes } = plan()
  modal(
    'Tour ' + s.turn,
    events
      .map(
        (e) =>
          `<p><b>${s.units[e.actor].name} · ${cards[e.card].name}</b><br>${s.units[e.target].name} · ${e.label}</p>`,
      )
      .join('') +
      `<p>${next.result || notes.join(' · ') || 'Les cartes restent en place.'}</p>` +
      (next.result
        ? ''
        : '<h3>Prochain alignement</h3>' +
          next.units
            .filter((u) => u.hp)
            .map(
              (u) => `<p>${u.name} · ${cardLabel(next, next.ids[u.slot])}</p>`,
            )
            .join('')) +
      '<button id="timeline">Tours précédents</button>',
  )
  btn('#timeline', () =>
    modal(
      'Journal',
      data.run.log
        .map(
          (t, i) =>
            '<p><b>Tour ' + (i + 1) + '</b><br>' + t.join('<br>') + '</p>',
        )
        .join('') || '<p>Aucun tour joué.</p>',
    ),
  )
}
btn('#forecast', report)

function info(s, next, i, current = null, acted = false) {
  const u = s.units[i],
    v = next.units[i],
    id = s.ids[u.slot],
    target = data.run.target === i
  const life = current || u
  const shield = life.shield
  const delta = v.hp - u.hp
  const guard = v.shield !== u.shield && !current ? ' → ' + v.shield : ''
  const forecast = !current && delta ? ' → ' + v.hp : ''
  return `<button class="unit ${i && target ? 'aimed' : ''}" data-unit="${i}" aria-pressed="${!!target}">
 <span class="who">${i ? (target ? '◆ ' : '') + (i + 1) + ' · ' + u.name : '1 · Vous'} <strong>${life.hp}${forecast} PV</strong></span>
 <span class="life" style="--before:${(life.hp * 100) / u.max}%;--after:${((current || v).hp * 100) / u.max}%"></span>
 <span class="what">${!life.hp ? 'Vaincu' : !current && !v.hp && i && !acted ? 'Éliminé avant son action' : cardLabel(s, id)}${shield || guard ? '<small> ◈ ' + shield + guard + '</small>' : ''}</span></button>`
}
function showStats(s, next, snapshot, events = []) {
  $('#rivals').innerHTML = s.units
    .map((u, i) => (i && u.hp ? info(s, next, i, snapshot?.[i], events.some(e => e.actor === i)) : ''))
    .join('')
  $('#player').innerHTML = info(s, next, 0, snapshot?.[0])
  document.querySelectorAll('[data-unit]').forEach(
    (el) =>
      (el.onclick = () => {
        if (busy || gesture || data.run?.base.result) return
        const i = +el.dataset.unit,
          r = data.run
        if (i && i !== r.target) {
          r.target = i
          sound.play('tap')
          save()
          paint()
        } else detail(s.ids[s.units[i].slot], s)
      }),
  )
}
function instructions(s, next, notes) {
  const r = data.run
  const scheduled = s.upcoming
  const suffix = notes.join(' · ')
  const first =
    !s.result &&
    data.tutorial &&
    s.encounter === 0 &&
    s.turn === 1 &&
    r.base.ids.every((id, i) => id === wheels[0][i])
  const event = 'Fin T' + scheduled.turn + ' · Roue ' + arrow(scheduled.steps)
  let line = suffix || event
  if (
    suffix &&
    s.turn !== scheduled.turn &&
    next.upcoming.turn === scheduled.turn
  )
    line = event + ' · ' + suffix
  if (s.turn === scheduled.turn && !suffix) line = 'Fin du tour · Roue immobile'
  if (s.turn === scheduled.turn && suffix) line = 'Fin du tour · ' + suffix
  if (next.result) line = next.result + ' prévue'
  if (s.result) line = s.result
  if (first && !ghost)
    line =
      r.offset === 1
        ? '8 dégâts − 4 soins. Touchez Résoudre.'
        : r.offset
          ? 'Observez les PV. Essayez aussi ↻ depuis le départ.'
          : 'Vous jouez en bas, le Squelette en haut. Essayez ↻.'
  if (!s.result && !next.result && spent(s, s.ids[4])) {
    line = '× Carte éteinte · tournez la roue · ' + line
  }
  if (ghost) {
    const baseline = resolve(rotate(r.base, r.offset), r.target).next
    const diff = next.units[0].hp - baseline.units[0].hp
    const loss = next.units
      .slice(1)
      .reduce((n, u, i) => n + baseline.units[i + 1].hp - u.hp, 0)
    const change = (n) => (n > 0 ? '+' : '') + n
    line =
      'Écart ' +
      arrow(ghost) +
      ' · Vous ' +
      change(diff) +
      ' PV · Ennemis ' +
      change(-loss) +
      ' PV'
  }
  $('#forecast').textContent = line
  $('#forecast').classList.toggle('hint', first || !!ghost)
  $('#forecast').classList.toggle('due', s.turn === scheduled.turn)
  $('#right').classList.toggle('hint', first && !r.offset && !ghost)
}
function paint(delta = 0) {
  const r = data.run,
    { s, next, notes, events } = plan()
  view.show(s, delta)
  sound.score(s)
  $('#fight').classList.toggle('ghost', !!ghost)
  $('#turn').innerHTML =
    'La Crypte <span>· Tour ' + s.turn + ' / ' + s.limit + '</span>'
  instructions(s, next, notes)
  showStats(s, next, null, events)
  const offset = r.offset + ghost,
    rem = 2 - Math.abs(offset)
  if (!s.result) metrics.observe(offset + '/' + r.target, !!ghost)
  $('#budget').innerHTML =
    `<span>${[1, 2].map((n) => (n <= rem ? '◆' : '◇')).join(' ')}</span>${rem} cran${rem > 1 ? 's' : ''}`
  $('#undo').disabled = !r.history.length
  $('#left').classList.toggle('limit', offset <= -2)
  $('#right').classList.toggle('limit', offset >= 2)
  $('#go').textContent = busy ? 'Accélérer' : spent(s, s.ids[4]) ? 'Passer' : 'Résoudre'
  if (s.result) {
    $('#go').textContent = 'Bilan'
    result()
  }
}
function rotateTo(n) {
  const r = data.run
  if (Math.abs(n) > 2) {
    notice('Deux crans maximum · revenez en arrière')
    return
  }
  if (n === r.offset) return
  r.history.push(r.offset)
  r.history = r.history.slice(-24)
  const delta = n - r.offset
  r.offset = n
  save()
  sound.play('move')
  paint(delta)
}
btn('#undo', () => {
  if (busy || gesture || data.run?.base.result) return
  const r = data.run
  if (!r.history.length) return
  const delta = r.offset
  r.offset = r.history.pop()
  save()
  sound.play('move')
  paint(r.offset - delta)
})
function peek(n) {
  const r = data.run
  if (Math.abs(n + r.offset) > 2 || n === ghost) return
  const delta = n - ghost
  ghost = n
  paint(delta)
  if (n) sound.play('tap')
}
for (const dir of [-1, 1]) {
  const el = $(dir < 0 ? '#left' : '#right')
  let timer
  el.onpointerdown = (e) => {
    if (busy || gesture || data.run?.base.result) return
    el.setPointerCapture(e.pointerId)
    gesture = { id: e.pointerId }
    timer = setTimeout(() => peek(dir), 230)
  }
  el.onpointercancel =
    el.onlostpointercapture =
    el.onpointerup =
      (e) => {
        if (e.pointerId !== gesture?.id) return
        clearTimeout(timer)
        gesture = null
        const b = el.getBoundingClientRect()
        if (
          e.type === 'pointerup' &&
          e.clientX >= b.left &&
          e.clientX <= b.right &&
          e.clientY >= b.top &&
          e.clientY <= b.bottom
        ) {
          if (ghost) commitGhost()
          else rotateTo(data.run.offset + dir)
        } else peek(0)
      }
  el.onclick = (e) => {
    if (!e.detail && !busy && !gesture && !data.run.base.result)
      rotateTo(data.run.offset + dir)
  }
}
function commitGhost() {
  const r = data.run
  r.history.push(r.offset)
  r.history = r.history.slice(-24)
  r.offset += ghost
  ghost = 0
  save()
  sound.play('move')
  paint()
}
const cv = $('canvas')
function angle(e) {
  const b = cv.getBoundingClientRect()
  return Math.atan2(
    (e.clientX - b.left) / b.width - 0.5,
    (0.5 - (e.clientY - b.top) / b.height) * 1.55,
  )
}
cv.onpointerdown = (e) => {
  if (busy || gesture || data.run?.base.result) return
  const slot = view.hit(e.clientX, e.clientY)
  if (slot < 0) {
    const b = cv.getBoundingClientRect()
    const x = (e.clientX - b.left) / b.width,
      y = (e.clientY - b.top) / b.height
    if (y < 0.3)
      for (const [i, u] of data.run.base.units.entries()) {
        if (!i || !u.hp) continue
        if (Math.abs(x - { 7: 0.1, 0: 0.5, 1: 0.9 }[u.slot]) < 0.17) {
          $('[data-unit="' + i + '"]').click()
          break
        }
      }
    return
  }
  cv.setPointerCapture(e.pointerId)
  gesture = { id: e.pointerId, slot, start: angle(e), drag: false }
  view.focus(slot)
}
cv.onpointermove = (e) => {
  if (!gesture || gesture.id !== e.pointerId || gesture.slot == null) return
  const a = angle(e) - gesture.start
  const change = Math.atan2(Math.sin(a), Math.cos(a)) / (Math.PI / 4)
  if (Math.abs(change) > 0.27) gesture.drag = true
  const n = Math.sign(change) * Math.min(2, Math.floor(Math.abs(change) + 0.67))
  const x = Math.max(-2, Math.min(2, data.run.offset + n))
  if (n && x === data.run.offset && !gesture.warn) {
    notice('Deux crans maximum')
    gesture.warn = true
  }
  peek(x - data.run.offset)
}
cv.onpointerup =
  cv.onpointercancel =
  cv.onlostpointercapture =
    (e) => {
      if (gesture?.id !== e.pointerId) return
      if (e.type === 'pointerup') cv.onpointermove(e)
      const g = gesture
      gesture = null
      view.focus(-1)
      if (e.type !== 'pointerup') return peek(0)
      if (ghost) commitGhost()
      else if (!g.drag) detail(plan().s.ids[g.slot], data.run.base)
    }
function pause(ms) {
  return new Promise((resolve) => {
    const timer = setTimeout(done, ms)
    function done() {
      clearTimeout(timer)
      finishAnim = null
      resolve()
    }
    finishAnim = done
  })
}
async function play() {
  if (busy) {
    quick = true
    finishAnim?.()
    return
  }
  if (gesture) return
  const r = data.run
  if (r.base.result) return result()
  const { s, next, events, steps, notes } = plan()
  metrics.finish()
  busy = true
  quick = false
  $('#fight').classList.add('busy')
  $('#go').textContent = 'Accélérer'
  if (s.encounter === 0 && r.start.ids.every((id, i) => id === wheels[0][i]))
    data.tutorial = false
  r.base = next
  r.target = next.units[r.target]?.hp
    ? r.target
    : Math.max(
        1,
        next.units.findIndex((u, i) => i && u.hp),
      )
  r.history = []
  r.offset = 0
  r.log.push([
    ...events.map(
      (e) =>
        s.units[e.actor].name + ' · ' + cards[e.card].name + ' · ' + e.label,
    ),
    ...notes,
  ])
  save()
  sound.play('go')
  sound.score(s, true)
  try {
    for (const e of events) {
      const c = e.paused
        ? { kind: 'skip', name: 'Carte éteinte' }
        : cards[e.card]
      const duration = quick
        ? 40
        : e.paused
          ? 220
          : opts.reduced
            ? 215
            : opts.fast
              ? 365
              : 740
      $('#forecast').textContent = s.units[e.actor].name + ' · ' + c.name
      view.act(e.actor, e.target, c.kind, duration, e.units)
      await pause(duration * 0.34)
      $('#strike').textContent = e.label
      sound.play(
        {
          heal: 'Soin',
          guard: 'Bouclier',
          move: 'move',
          skip: 'Vide',
          attack: e.card === 0 ? 'Feu' : 'Terre',
        }[c.kind],
        { action: c.shatter ? 'Marteau' : 'Épée' },
      )
      showStats(s, next, e.units)
      await pause(quick ? 20 : duration * 0.66)
      $('#strike').textContent = ''
    }
    if (steps) sound.accent('fracture')
  } finally {
    busy = false
    $('#fight').classList.remove('busy')
    paint(steps)
  }
}
btn('#go', play)
function result() {
  const s = data.run.base
  sound.play(s.result === 'Égalité' ? 'tap' : s.result)
  modal(
    s.result,
    `<p>${encounters[s.encounter].name} · ${s.turn} tour${s.turn === 1 ? '' : 's'} · ${s.units[0].hp} PV restants</p>${s.result === 'Égalité' ? '<p>La limite des douze tours est atteinte.</p>' : ''}<button id="restart" class="primary">Rejouer</button><button id="another">Changer de rencontre</button><button id="timeline">Voir le journal</button>`,
  )
  btn('#restart', () => begin(true))
  btn('#another', menu)
  btn('#timeline', () =>
    modal(
      'Journal',
      data.run.log
        .map(
          (t, i) =>
            '<p><b>Tour ' + (i + 1) + '</b><br>' + t.join('<br>') + '</p>',
        )
        .join(''),
    ),
  )
}
if ('serviceWorker' in navigator)
  navigator.serviceWorker
    .register('../sw.js', { scope: '../' })
    .catch(() => notice('Mode hors connexion indisponible'))
menu()
