import { beginSaga } from './saga10.js'
import { finale10, page10 } from './pages10.js'
import { pins98 } from './journey98.js'
import { survey } from './journey98.js'
import { closeLife } from './memory99.js'
import { home97 } from './home97.js'
import { shared } from './fusion94.js'
import { actionTime, introTime, tempo94 } from './tempo94.js'
import { bonds, summon } from './life93.js'
import { party } from './company90.js'
import { badge as lootBadge } from './loot89.js'
import { items as travelItems } from './ashes.js'
import { decorate } from './emblems86.js'
import { converge } from './convergence.js'
import { classWeapon, tagName } from './techniques.js'
import { ashRun, settleAsh } from './ashCombat.js'
import { openWorld } from './adventure.js'
import { newWorld } from './ashes.js'
let roaming = false
import { forecastAction, compareSheet, compact, arithmetic } from './readout.js'
import { atlas65 } from './atlas65.js'
import { changes, hitNumbers } from './feedback.js'
import { boardTitle, boardControls, coreInfo } from './coreUI.js'
import { sandbox, laboratory, equipment } from './lab.js'
import { runeForge } from './runeForge.js'
import { runes, runeSVG } from './runes.js'
import { eventLabel, glyphs, rules } from './boards.js'
import { paintPower } from './powerUI.js'
import { eliteName, arts, eliteText } from './valor.js'
import { hunts, awaken, intention, traitText } from './instinct.js'
import { record, recipeGrid } from './chronicle.js'
import { recipes, states, followUp } from './reactions.js'
import { archive, paintHand } from './grimoire.js'
import { enchant, manage } from './hand.js'
import { heroes, spells, affinity, affinityBonus } from './magic.js'
import { academy, school, lessons, arrangeLesson } from './academy.js'
import { ascentRules } from './ascend.js'
import { illuminate, lessonCue } from './lessonLight.js'
import { introduction, lessonHint, coach } from './mentor.js'
let teaching = false
import { profile, award, collection, earn } from './profile.js'
import { relics } from './cartography.js'
import { camp, landscape } from './camp.js'
import { sites, conclude, score } from './expedition.js'
let travelling = false
import { daily } from './daily.js'
import {
  applicationSettings,
  install,

  atMenu,
} from '../application.js'
import { tools, jewel, draft, seats } from './tactics.js'
let mode = '',
  future = false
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
  maneuver,
  resolve,
  encounters,
} from './engine.js'
import { detail, modal, sign } from './cards.js'
import { builder } from './builder.js'
const fights = [...encounters, ...hunts]
const encounterOf = (s) => fights[s.duel ?? s.encounter]
const metrics = tracker(4)
const $ = (q) => document.querySelector(q),
  btn = (q, f) => ($(q).onclick = f)
const key = 'ringfall4.spatial.1'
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
  gear: ['swap', 'jump'],
  tutorial: true,
})
function load() {
  try {
    const x = JSON.parse(localStorage.getItem(key))
    if (x?.sets?.length === 3 && x.sets.every((w) => valid(w.ids))) return x
    const old = JSON.parse(localStorage.getItem('ringfall4.prototype.1'))
    if (old?.sets?.length === 3 && old.sets.every((w) => valid(w.ids)))
      return { ...initial(), sets: old.sets, index: old.index, opts: old.opts }
  } catch {}
  return initial()
}
let challenge = false
function currentRun() {
  if (roaming) return data.ashes.run
  return teaching
    ? data.lesson
    : travelling
      ? data.trip.fight
      : challenge
        ? data.challenge
        : data.run
}
window.addEventListener('storage', (e) => {
  if (e.key === key && e.newValue === null) location.reload()
})
let data = load(),
  liveData = null
const opts = data.opts,
  sound = audio(opts)
opts.assistance ??= data.profile?.lessons?.length ? 'standard' : 'discovery'
const levels = {
  discovery: 'Découverte',
  standard: 'Standard',
  expert: 'Expert',
}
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
  if (data.sandbox) return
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
  for (const name of [
    'menu',
    'overland',
    'home97',
    'lab',
    'forgeRunes',
    'builder',
    'fight',
    'road',
    'collection',
    'school',
    'library',
  ])
    $('#' + name).hidden = name !== id
  if (id !== 'fight') sound.score(null)
  sound.place(id)
  if (id !== 'menu') arena(false)
}
function arena(open) {
  $('#home86').hidden = open
  $('#arena86').hidden = !open
  $('#menu').scrollTop = 0
}
btn('#combat86', () => {
  arena(true)
  sound.cue('blade')
})
btn('#return86', () => arena(false))
function menu() {
  roaming = false
  teaching = false
  challenge = false
  travelling = false
  sound.realm(0)
  if (data.sandbox) return labHome()
  screen('menu')
  const p = profile(data)
  const first =
    !p.lessons?.length &&
    !data.run &&
    !data.trip &&
    opts.assistance !== 'expert'
  $('#firstFight').hidden = !first
  $('#adventure').innerHTML =
    'Aventure<small>' +
    (data.ashes
      ? 'Reprendre les Marches · Jour ' + data.ashes.day
      : 'Khaatys · Le coffre de Lise') +
    '</small>'
  $('#runeMenu').textContent = 'Runes'
  $('#portal').classList.toggle('first65', first)
  $('#learn').textContent = p.lessons?.length
    ? 'Campagne · ' + p.lessons.length + ' / 15'
    : 'Campagne · 15 leçons'
  $('#vault').innerHTML =
    'Collection <small>' +
    (p.packs
      ? p.packs + ' coffre' + (p.packs > 1 ? 's' : '')
      : 'Niv. ' + p.level) +
    '</small>'
  const t = data.trip
  $('#journey').innerHTML =
    '<small>' +
    heroes[p.hero].name +
    ' · ' +
    (t ? (t.map?.length || 5) + ' combats' : '5 ou 10 combats') +
    '</small>' +
    (t
      ? ['lost', 'won'].includes(t.phase)
        ? 'Voir le bilan'
        : 'Reprendre · ' + (t.trail.length + 1) + ' / ' + (t.map?.length || 5)
      : 'Expédition')

  decorate()
  atMenu()
  const e = fights[data.encounter],
    r = currentRun(),
    active = r && !r.base.result
  $('#resume').hidden = !active
  $('#portal').classList.toggle('hasRun', !!active)
  if (active) $('#resume').textContent = 'Reprendre · Tour ' + r.base.turn
  $('#start').textContent = active
    ? 'Nouveau combat'
    : data.encounter >= 4
      ? 'Affronter · ' + e.name
      : 'Lancer le combat'
  $('#start').classList.add('primary')
  $('#choose').innerHTML =
    `<small>Rencontre 0${data.encounter + 1} / ${String(fights.length).padStart(2, '0')}</small>${e.name}`
  $('#story').textContent = e.desc
  $('#options').textContent =
    data.sets[data.index].name +
    ' · ' +
    (data.shift === 0
      ? 'Départ classique'
      : data.shift === -1
        ? 'Départ aléatoire'
        : 'Départ ' + arrow(data.shift)) +
    ' · Reliques ›'
}
function select(n) {
  data.encounter = (n + fights.length) % fights.length
  save()
  menu()
  sound.play('tap')
}
function explore() {
  if (!data.ashes) {
    screen('home97')
    sound.place('overland')
    home97(
      data,
      (k) => {
        data.ashes = newWorld(crypto.getRandomValues(new Uint32Array(1))[0])
        k.lifeId = crypto.randomUUID?.() || String(data.ashes.seed)
        data.ashes.k97 = k
        beginSaga(data.ashes)
        save()
        explore()
      },
      menu,
      sound,
    )
    return
  }
  const w = data.ashes
  survey(w)
  save()
  if (w.run || w.fight) {
    roaming = true
    ashRun(data)
    save()
    enter()
    return
  }
  roaming = false
  screen('overland')
  sound.realm(0)
  openWorld(
    w,
    opts,
    save,
    sound,
    menu,
    explore,
    () => {
      if (w.k97) closeLife(w, data.profile, 'Retraite')
      data.ashes = null
      save()
      explore()
    },
    data.profile,
  )
}
btn('#adventure', () => {
  sound.cue('map')
  if ((data.ashes && !data.ashes.k97) || data.marches94) {
    const classic = data.marches94 || data.ashes
    const box = modal(
      'Aventure',
      '<p>Les deux voyages ont des sauvegardes séparées. Seule votre collection est commune.</p><button class="primary" id="new97">' +
        (data.ashes?.k97 ? 'Reprendre Khaatys' : 'Ouvrir le coffre de Lise') +
        '</button><button id="old94">Marches classiques · Jour ' +
        classic.day +
        '</button>',
    )
    $('#old94').onclick = () => {
      box.close()
      if (data.ashes?.k97) data.khaatys97 = data.ashes
      data.ashes = classic
      delete data.marches94
      explore()
    }
    $('#new97').onclick = () => {
      box.close()
      data.marches94 = classic
      if (!data.ashes?.k97) data.ashes = data.khaatys97 || null
      delete data.khaatys97
      save()
      explore()
    }
    return
  }
  explore()
})
function travel() {
  const t = data.trip
  if (t?.phase === 'fight') {
    if (!t.fight.base.result) {
      travelling = true
      return enter()
    }
    data.trip = conclude(t)
    if (data.trip.phase === 'won') {
      data.travelBest = Math.max(data.travelBest || 0, score(data.trip))
      if (!data.solar && !data.opts.look)
        data.opts.look = { armor: 3, dye: 1, shield: 2 }
      data.solar = true
    }
    save()
  }
  travelling = false
  screen('road')
  sound.realm(0)
  camp(
    data,
    () => {
      travelling = true
      enter()
    },
    menu,
    save,
    sound,
  )
}
function books(back = menu, tab = 0) {
  screen('library')
  archive(
    data,
    save,
    back,
    sound,
    () => {
      screen('collection')
      collection(data, save, sound, () => books(back), 1)
    },
    tab,
  )
}
btn('#book', () => books())
$('#road').addEventListener('click', (e) => {
  if (e.target.closest('#prepBook')) books(travel, 1)
})
function lessonStart(i, restart = false) {
  teaching = true
  if (restart || data.lesson?.base.lesson !== i || data.lesson.base.result) {
    data.lesson = school(i, data)
    if (opts.assistance === 'expert') data.lesson.skip = true
  }
  if (
    i === 11 &&
    !data.lesson.arranged &&
    !data.lesson.skip &&
    !data.lesson.history.length &&
    data.lesson.base.turn === 1
  )
    return arrangeLesson(
      data.lesson,
      () => {
        save()
        enter()
      },
      opts.reduced,
    )
  save()
  enter()
}
function learn() {
  teaching = false
  challenge = false
  travelling = false
  screen('school')
  academy(data, save, lessonStart, menu)
}
function forge() {
  screen('forgeRunes')
  runeForge(data, save, sound, menu)
}
function labHome() {
  screen('lab')
  roaming = teaching = travelling = challenge = false
  sound.realm(0)
  laboratory(data, {
    leave() {
      const previous = trials.pop()
      ;({ data, liveData, teaching, challenge, travelling, roaming } = previous)
      if (previous.fromFight) return enter()
      menu()
    },
    reset() {
      data = sandbox(liveData)
      trials.at(-1)?.setup?.(data)
      labHome()
    },
    wheel: () => $('#edit').click(),
    book: () => books(),
    pack: () => $('#vault').click(),
    forge() {
      if (data.profile.runeId >= 0 && data.profile.runeId != null)
        data.profile.runeLevels[data.profile.runeId] = data.cfg.lv
      screen('forgeRunes')
      runeForge(data, save, sound, () => {
        data.cfg.lv = data.profile.runeLevels[data.profile.runeId] || 1
        labHome()
      })
    },
    draw() {
      screen('collection')
      collection(data.packTest, () => {}, sound, labHome)
    },
    trip() {
      data.gear = data.cfg.gear.slice()
      travel()
    },
    learn,
    start(base) {
      data.gear = data.cfg.gear.slice()
      base.relicLimit = data.gear.length
      begin(false, { base })
    },
  })
}
const trials = []
function openLab(setup, fromFight = false) {
  trials.push({
    liveData,
    data,
    fromFight,
    teaching,
    challenge,
    travelling,
    roaming,
    setup,
  })
  liveData = data
  data = sandbox(data)
  setup?.(data)
  labHome()
}
function openAtlas(fromFight = false) {
  atlas65((setup) => openLab(setup, fromFight), fromFight ? guide : null)
}
btn('#labMenu', () => openLab())
btn('#fieldGuide', () => openAtlas())
btn('#firstFight', () => lessonStart(0))
btn('#runeMenu', forge)
btn('#learn', learn)
btn('#journey', travel)
btn('#vault', () => {
  screen('collection')
  collection(data, save, sound, menu)
})
btn('#earlier', () => select(data.encounter - 1))
btn('#later', () => select(data.encounter + 1))
btn('#choose', () => select(data.encounter + 1))
btn('#edit', () => {
  screen('builder')
  builder($('#builder'), {
    sets: data.sets,
    owned: data.profile.owned,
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
    '<label>Roue enregistrée<select id="set"></select></label><label>Position de départ<select id="shift"></select></label><h3>Deux reliques · un usage chacune</h3><div id="gear"></div><button class="primary" id="ready">Choisir</button>',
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
  const gear = data.gear.slice()
  for (const [type, [name, desc]] of Object.entries(tools)) {
    const b = document.createElement('button')
    b.innerHTML = jewel(type) + '<small>' + desc + '</small>'
    b.dataset.tool = type
    b.setAttribute('aria-pressed', gear.includes(type))
    b.onclick = () => {
      if (gear.includes(type)) gear.splice(gear.indexOf(type), 1)
      else if (gear.length < 2) gear.push(type)
      else {
        gear.shift()
        gear.push(type)
      }
      for (const el of $('#gear').children)
        el.setAttribute('aria-pressed', gear.includes(el.dataset.tool))
      $('#ready').disabled = gear.length !== 2
    }
    $('#gear').append(b)
  }
  btn('#ready', () => {
    data.gear = gear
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
    quietVoices: 'Couper les voix des personnages',

    fixedCamera: 'Caméra fixe en combat',
    reduced: 'Mouvements réduits',
    low: 'Mode allégé',
    buzz: 'Vibrations',
  }
  const d = modal(
    'Réglages',
    '<label class="mode65">Assistance<select id="assistance">' +
      Object.entries(levels)
        .map(
          ([v, n]) =>
            '<option value="' +
            v +
            '" ' +
            (opts.assistance === v ? 'selected' : '') +
            '>' +
            n +
            '</option>',
        )
        .join('') +
      '</select></label><p id="modeHelp"></p><label class="mode65">Rythme des combats<select id="tempo94"><option value="slow">Lent</option><option value="normal">Posé</option><option value="fast">Rapide</option></select></label>' +
      Object.entries({ ...sliders, ...flags })
        .map(
          ([k, label]) =>
            `<label>${label}<input data-pref="${k}" ${k in sliders ? 'type="range" min="0" max="100" value="' + opts[k] + '"' : 'type="checkbox" ' + (opts[k] ? 'checked' : '')}></label>`,
        )
        .join('') +
      '<button id="analysis">Statistiques des tours</button><button id="teach">Réactiver le tutoriel du duel</button><div id="appOptions"></div><button id="wipe">Réinitialiser le jeu</button>',
  )
  const tempo = d.querySelector('#tempo94')
  tempo.value = tempo94(opts)
  tempo.onchange = () => {
    opts.fast = tempo.value === 'fast'
    opts.slow94 = tempo.value === 'slow'
    save()
  }
  function assist() {
    $('#modeHelp').textContent = {
      discovery: 'Guidage, calculs et suggestions de combos.',
      standard: 'Intentions et faiblesses utiles. Calculs au toucher.',
      expert: 'Roue épurée. Détails au toucher et guidage facultatif.',
    }[opts.assistance]
  }
  assist()
  $('#assistance').onchange = (e) => {
    opts.assistance = e.target.value
    assist()
    if (teaching) currentRun().skip = opts.assistance === 'expert'
    save()
    if (!$('#fight').hidden) paint()
    else if (!$('#menu').hidden)
      d.addEventListener(
        'close',
        () => {
          if (!$('#menu').hidden) menu()
        },
        { once: true },
      )
  }
  d.querySelectorAll('input').forEach(
    (input) =>
      (input.oninput = () => {
        opts[input.dataset.pref] =
          input.type === 'range' ? +input.value : input.checked
        save()
        $('#fight').classList.toggle('lowMotion', opts.reduced)
        sound.levels()
        view?.resize()
      }),
  )
  if (data.solar) {
    const wear = document.createElement('button')
    wear.textContent =
      opts.look?.armor === 3
        ? 'Reprendre l’armure d’acier'
        : 'Équiper l’armure du soleil'
    wear.onclick = () => {
      opts.look = opts.look?.armor === 3 ? {} : { armor: 3, dye: 1, shield: 2 }
      save()
      d.close()
      if (!$('#fight').hidden) paint()
    }
    $('#appOptions').before(wear)
  }
  applicationSettings(modal)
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
  $('#wipe').hidden = !!data.sandbox
  btn('#wipe', () => {
    modal(
      'Tout effacer ?',
      `<p>Sur ce navigateur, vous perdrez vos combats, votre campagne, vos roues, votre grimoire, vos cartes, vos coffres, votre ambre, vos tenues, vos statistiques et vos réglages. Le jeu restera installé.</p><p>Cette suppression est définitive.</p><button class="primary" id="keep">Annuler et tout garder</button><button id="erase">Effacer ma progression</button>`,
    )
    btn('#keep', prefs)
    btn('#erase', () => {
      try {
        localStorage.removeItem('ringfall4.prototype.1')
        clearRecords()
        localStorage.removeItem(key)
        location.reload()
      } catch {
        notice('Effacement impossible sur ce navigateur')
      }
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
btn('#daily', () => {
  const { day, base, path } = daily()
  const resume = data.challenge?.day === day && !data.challenge.base.result
  const best =
    data.best?.day === day
      ? '<p>Votre record · ' +
        data.best.turn +
        ' tours avec ' +
        data.best.hp +
        ' PV.</p>'
      : ''
  modal(
    'Défi du jour',
    `<p>Abattez l’Assassin et le Vagabond en <b>${path.length} tours maximum</b>. Les deux sont prêts à frapper dès le premier tour.</p><p>Une roue imposée, vos deux reliques et autant d’essais que vous voulez. Votre combat libre est conservé.</p>${best}<button id="launch" class="primary">${resume ? 'Reprendre · Tour ' + data.challenge.base.turn : 'Relever le défi'}</button>`,
  )
  btn('#launch', () => {
    challenge = true
    if (resume) return enter()
    begin(false, { day, base: { ...base, limit: path.length } })
  })
})
function begin(replay = false, trial = null) {
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]
  const base = replay
    ? currentRun().start
    : (trial?.base ??
      create(
        data.sets[data.index].ids,
        fights[data.encounter].mode ?? data.encounter,
        seed,
        data.shift === -1 ? seed % 8 : data.shift,
      ))
  if (!trial && !replay && !challenge) {
    base.tactics = true
    base.alchemy = true
    base.odyssey = true
    enchant(awaken(base, data.encounter), data)
    equipment(base, data.profile)
    base.realm = [0, 1, 2, 3, 4, 5, 0, 2, 4, 3][seed % 10]
    converge(
      base,
      data.sets[data.index].ids,
      seed % 10,
      data.shift === -1 ? seed % 8 : data.shift,
      classWeapon[data.profile.hero] ?? 0,
    )
  }
  const holder = roaming ? data.ashes : data
  holder[challenge ? 'challenge' : 'run'] = {
    day: replay ? currentRun().day : trial?.day,
    gear: replay ? currentRun().gear : data.gear.slice(),
    start: base,
    base,
    offset: 0,
    target: 1,
    history: [],
    log: [],
  }
  save()
  enter()
}
btn('#start', () => {
  if (!currentRun() || currentRun().base.result) return begin()
  modal(
    'Nouveau combat',
    '<p>La partie en cours sera remplacée. Vos roues enregistrées seront conservées.</p><button class="primary" id="confirm">Commencer</button>',
  )
  btn('#confirm', () => begin())
})
btn('#resume', enter)
let end94
function settle94() {
  clearTimeout(end94)
  if (!$('#fight').classList.contains('opening94')) return
  $('#fight').classList.remove('opening94', 'merging94')
  $('#stage .origins94')?.remove()
  view?.settle94()
}
$('#fight').addEventListener(
  'pointerdown',
  (e) => {
    if (!$('#fight').classList.contains('opening94')) return
    if (e.target.closest('#stage')) {
      e.stopImmediatePropagation()
      e.preventDefault()
    }
    settle94()
  },
  true,
)
$('#fight').addEventListener('keydown', settle94, true)
function enter() {
  settle94()
  screen('fight')
  const s = currentRun().base
  $('#fight').classList.toggle('voyage', travelling || teaching)
  $('#fight').classList.toggle('studying', teaching)
  lightCue = null
  $('#fight').classList.toggle('lowMotion', opts.reduced)
  $('#fight').classList.toggle('ritual', !!s.book)
  $('#fight').classList.toggle('crowd', s.units.length > 3)
  $('#fight').classList.toggle('noGear', !currentRun().gear.length)
  $('#fight').setAttribute('style', landscape(s.realm || 0))
  sound.realm(s.realm || 0)

  metrics.reset()
  if (!view) view = stage($('#stage canvas'), opts)
  view.resize()
  future = false
  mode = ''
  view.forecast(false)
  $('#fight').classList.remove('future')
  ghost = 0
  paint()
  if (
    !opts.reduced &&
    !s.result &&
    s.turn === 1 &&
    !currentRun().history.length
  ) {
    const merge = shared(s)
    if (merge) {
      $('#fight').classList.add('merging94')
      $('#stage').insertAdjacentHTML(
        'beforeend',
        `<div class="origins94" data-step="split" role="status">
      <div class="fromFoe">▲ Roue adverse · 3 dalles</div>
      <div class="fromHero">● Votre roue · 3 dalles</div>
      <div class="place94">■ Le lieu ajoute 2 dalles</div>
      <div class="total94"><b>● Vos 3 dalles</b> + <b>▲ 3 adverses</b> + <b>■ 2 du lieu</b></div>
      <div class="outcome94">Chacun joue la dalle devant lui</div>
      </div>`,
      )
    }
    $('#fight').classList.toggle('still94', merge || !!opts.fixedCamera)
    $('#fight').style.setProperty('--arrival94', introTime(opts, merge) + 'ms')
    $('#fight').classList.add('opening94')
    end94 = setTimeout(settle94, introTime(opts, merge))
    view.assemble(merge)
    sound.play('assembly')
  }
}
btn('#back', () => {
  if (!busy && !gesture) {
    if (future) preview()
    if (teaching) return learn()
    menu()
  }
})
function reset() {
  if (roaming && data.ashes.k97) return menu()
  if (teaching) return lessonStart(data.lesson.base.lesson, true)
  if (travelling) {
    modal(
      'Abandonner le voyage ?',
      '<p>Pour conserver votre expédition, revenez au menu avec la flèche. Abandonner efface les améliorations du voyage.</p><button id="surrender">Abandonner l’expédition</button>',
    )
    btn('#surrender', () => {
      data.trip = null
      save()
      menu()
    })
    return
  }
  if (busy) return
  modal(
    'Recommencer',
    '<p>Reprendre au premier tour avec les mêmes cartes et les mêmes événements ?</p><button id="restart" class="primary">Rejouer</button>',
  )
  btn('#restart', () => begin(true))
}
function guide() {
  if (busy || gesture || future) return
  const { base } = currentRun()
  modal(
    teaching
      ? lessons[base.lesson][0]
      : travelling
        ? sites[base.trip].name
        : challenge
          ? 'Défi du jour'
          : base.ash?.name || encounterOf(base).name,
    `<button id="report">Détail du tour</button>${base.crystal || base.core || base.inner || base.rule || base.splitMode ? '<button id="explainCore">Cristal, armes et runes</button>' : ''}<button id="codex">Codex illustré</button><button id="settings">Réglages</button>${base.alchemy ? '<button id="synergies">Livre des synergies</button>' : ''}${teaching ? '<button id="explain">Revoir l’explication</button><button id="bypass">' + (currentRun().skip ? 'Réactiver le guidage' : 'Jouer sans guidage') + '</button>' : ''}<button id="tryAgain">${roaming && data.ashes.k97 ? 'Sauvegarder et quitter' : travelling ? 'Abandonner le voyage' : 'Recommencer'}</button><details><summary>Règles et conseils</summary><p>Touchez l’œil pour comparer les rotations. Un appui long affiche le tableau jusqu’au relâchement.</p><p>${teaching ? lessons[base.lesson][1] : travelling ? sites[base.trip].goal + ' · ' + sites[base.trip].rule + ' Les flèches entre sièges annoncent les déplacements de fin de tour.' : challenge ? 'Même roue pour tous. Les pouvoirs des ennemis sont désactivés dans le défi.' : base.ash ? 'Les Marches de Cendre · Chevalier · Attaques +' + base.ash.attack + ' · Gardes +' + base.ash.guard + (base.ash.ally90 ? ' · ' + party[base.ash.ally90.id].name + ' · ' + party[base.ash.ally90.id].kits[base.ash.ally90.kit][1] : '') + '. Votre santé persiste entre les rencontres.' : !base.instinct && base.encounter !== 3 ? 'Ce combat commencé avant la mise à jour conserve ses anciennes règles.' : encounterOf(base).desc}</p>
    ${
      base.instinct
        ? base.units
            .slice(1)
            .map((u) => traitText(u.name, base.tactics))
            .join('')
        : ''
    }
    ${base.odyssey && base.magic ? '<p><b>✦ ' + arts[base.heroClass][0] + '</b> · ' + arts[base.heroClass][2] + '</p><p>Touchez le blason en haut à gauche de la roue. À 4 points d’élan, préparez votre ultime sans PM. ' + arts[base.heroClass][1] + ' pour gagner 2 points au lieu de 1.</p>' : ''}
    ${travelling && base.eliteType != null ? '<p>' + eliteText(data.trip, base.trip) + '</p>' : ''}
    ${base.magic ? '<p>' + heroes[base.heroClass].name + ' · ' + heroes[base.heroClass].desc + '</p><p>+3 faiblesse · −3 résistance. Contact à un siège, distance à partir de trois. ' + (base.passives?.includes('forbidden') ? 'Un deuxième sort coûte 3 PV.' : 'Un sort par tour.') + ' Une défausse par tour.</p>' : ''}
    ${
      base.ascent
        ? '<details><summary>Ascension ' +
          base.ascent +
          '</summary>' +
          ascentRules
            .slice(0, base.ascent)
            .map((v) => '<p>' + v + '</p>')
            .join('') +
          '</details>'
        : ''
    }
    ${relics(base.passives)}
    ${base.charm ? '<p>' + (base.charm === 'fang' ? 'Croc de verre · +2 PV par attaque qui blesse la cible principale.' : 'Ressort royal · 3 PM au premier tour.') + '</p>' : ''}

 <p>Le losange bleu repère votre chevalier. Chaque figurine joue la carte face à elle. Touchez une dalle pour lire son effet, un ennemi pour le viser.</p>
 <p><b>Dalles éteintes · sablier</b> Après chaque tour, les cartes sous les figurines s’éteignent pour les deux camps. Laissez une carte devant un siège libre pendant une résolution pour la réactiver.</p>
 <p>Deux points de manœuvre. Un point pour tourner la roue d’un cran ou rejoindre un siège voisin marqué +. Glissez le losange ou touchez le siège. Les flèches entre sièges annoncent les mouvements adverses.</p><p>Touchez le bandeau pour voir le prochain tour. Les reliques sont gratuites, chacune une fois par combat. Touchez-en une puis sa cible. Annuler restitue aussi les reliques.</p><p> Gardez le doigt sur une flèche pour essayer. La flèche entre les PV indique la vie prévue.</p>
 <p>Vous jouez en premier, puis les ennemis vivants dans l’ordre indiqué. La protection expire juste avant la prochaine action de son créateur. ${travelling ? 'Objectif à remplir en ' + base.limit + ' tours.' : (challenge ? 'Défi manqué' : base.ash ? 'Retour au village' : 'Égalité') + ' après ' + base.limit + ' tours sans vainqueur.'}</p>
 <p>◆ Cible · ◈ Protection. Pendant un glissement, l’écart de PV compare le nouveau plan au précédent. Relâchez la flèche en dehors pour abandonner l’essai.</p></details>`,
  )
  if ($('#explainCore')) btn('#explainCore', () => coreInfo(plan().s))
  btn('#codex', () => openAtlas(true))
  if (base.alchemy)
    btn('#synergies', () => modal('Synergies', recipeGrid(data.profile)))
  if (teaching) {
    btn('#explain', () => introduction(base.lesson))
    btn('#bypass', () => {
      currentRun().skip = !currentRun().skip
      save()
      $('#overlay').close()
      paint()
    })
  }
  btn('#settings', prefs)
  btn('#tryAgain', reset)
  btn('#report', report)
}
btn('#help', guide)
btn('#turn', guide)
function plan() {
  const r = currentRun()
  const s = draft(r, ghost)
  return { s, ...forecastAction(s, r.target) }
}
function cardLabel(s, id) {
  if (s.mute === id) return 'Éclipse · ' + cards[id].name
  return spent(s, id)
    ? '<span class="unlit">◷ ' + cards[id].name + ' · inactive</span>'
    : sign(id, s) +
        (s.rune === id || s.marks?.includes(id) ? ' ✧ ' : ' ') +
        cards[id].name
}
function report() {
  if (future || busy || gesture || currentRun()?.base.result) return
  const { s, next, events, notes, breakdown } = plan()
  modal(
    'Tour ' + s.turn,
    arithmetic(breakdown) +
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
      currentRun()
        .log.map(
          (t, i) =>
            '<p><b>Tour ' + (i + 1) + '</b><br>' + t.join('<br>') + '</p>',
        )
        .join('') || '<p>Aucun tour joué.</p>',
    ),
  )
}
btn('#forecast', () =>
  $('#fight').classList.contains('guided') ? report() : preview(),
)

function info(s, next, i, current = null, acted = false, event = null) {
  const u = s.units[i],
    v = next.units[i],
    id = s.ids[u.slot],
    target = currentRun().target === i
  const elite = i === 1 ? eliteName(s) : null
  const status = s.alchemy ? states(current || u) : u.wet ? 'Mouillé' : ''
  const face = i && s.encounter === 3
  const factor = i && s.magic ? affinityBonus(s, i) : 0
  const f = affinity(u)
  const tag = (t) => tagName(s, t)
  const tip =
    i && s.magic && f.weak && s.units.length === 2
      ? `<span class="weak"><span class="${factor > 0 ? 'active' : ''}">Faiblesse · ${tag(f.weak)} +3</span> <span class="${factor < 0 ? 'active' : ''}">Résistance · ${tag(f.strong)} −3</span></span>` +
        status
      : i && s.magic && f.weak
        ? '<span class="weak">' +
          (status ? status + ' · ' : '') +
          '<span class="' +
          (factor > 0 ? 'active' : '') +
          '">+3 ' +
          tag(f.weak) +
          '</span> <span class="' +
          (factor < 0 ? 'active' : '') +
          '">−3 ' +
          tag(f.strong) +
          '</span></span>'
        : ''
  const power = current
    ? ''
    : event?.reaction
      ? '✦ ' + recipes[event.reaction].name
      : intention(s, i, next, event)
  const life = current || u
  const shield = life.shield
  const delta = v.hp - u.hp
  const mod = event?.paused ? null : s.inner?.[u.slot]
  const guard = v.shield !== u.shield && !current ? ' → ' + v.shield : ''
  const forecast = !current && delta ? ' → ' + v.hp : ''
  return `<button class="unit ${i && target ? 'aimed' : ''}" data-unit="${i}" aria-pressed="${!!target}">
 <span class="who">${
   i
     ? (target ? '◆ ' : '') + (i + 1) + ' · ' + u.name
     : (s.k97?.gems?.some((g) => g.on)
         ? '<span class="worn79">' +
           pins98(s.k97)
             .map((id) => runeSVG(id))
             .join('') +
           '</span> Vous'
         : s.crystal && s.core
           ? '<span class="worn79">' +
             runeSVG(s.core.id, s.core.level) +
             (s.partner ? runeSVG(s.partner.id, s.partner.level) : '') +
             '</span> Vous'
           : '1 · Vous') + (status ? ' · ' + status : '')
 } ${face ? '' : '<strong>' + life.hp + forecast + ' PV</strong>'}${s.fort === u.slot ? '<small class="fort">Fort −3</small>' : ''}</span>
 ${face ? '' : `<span class="life" style="--before:${(life.hp * 100) / u.max}%;--after:${((current || v).hp * 100) / u.max}%"></span>`}
 <span class="what">${!life.hp ? 'Vaincu' : !current && !v.hp && i && !acted ? 'Éliminé avant son action' : !current && s.hunt && next.result === 'Victoire' && i && !acted ? 'Objectif atteint' : (elite ? '<small>' + elite + ' · </small>' : '') + cardLabel(s, id)}${shield || guard ? '<small> ◈ ' + shield + guard + '</small>' : ''}</span>${mod ? '<span class="modifier">' + glyphs[mod][0] + '</span>' : ''}${tip}${power ? '<span class="instinct">' + power + '</span>' : ''}</button>`
}
function showStats(s, next, snapshot, events = []) {
  $('#rivals').innerHTML = s.units
    .map((u, i) =>
      i && u.hp
        ? info(
            s,
            next,
            i,
            snapshot?.[i],
            events.some((e) => e.actor === i),
            events.find((e) => e.actor === i && !e.blast),
          )
        : '',
    )
    .join('')
  if (s.encounter === 3) {
    const hp = (snapshot || s.units)[1].hp
    const to = next.units[1].hp
    $('#rivals').insertAdjacentHTML(
      'afterbegin',
      '<strong class="shared">' +
        (s.title || 'Janus') +
        ' ' +
        (s.trip ? (s.lastStand ? 'III' : s.enraged ? 'II' : 'I') : '') +
        ' · ' +
        hp +
        (!snapshot && to !== hp ? ' → ' + to : '') +
        ' PV partagés</strong>',
    )
  }
  $('#player').innerHTML = info(s, next, 0, snapshot?.[0])
  document.querySelectorAll('[data-unit]').forEach(
    (el) =>
      (el.onclick = () => {
        if (future || busy || gesture || currentRun()?.base.result) return
        const i = +el.dataset.unit,
          r = currentRun()
        if (i && i !== r.target) {
          r.target = i
          sound.play('tap')
          save()
          paint()
        } else {
          detail(s.ids[s.units[i].slot], s, i)
          if (i && s.magic && affinity(s.units[i]).weak) {
            const f = affinity(s.units[i])
            $('#overlay .relic h2').insertAdjacentHTML(
              'afterend',
              '<p>Faiblesse · ' +
                tagName(s, f.weak) +
                ' +3<br>Résistance · ' +
                tagName(s, f.strong) +
                ' −3</p>',
            )
          }
          if (i && s.alchemy && followUp(s.units[0], s.units[i]))
            $('#overlay .relic h2').insertAdjacentHTML(
              'afterend',
              '<p>✦ ' + followUp(s.units[0], s.units[i]) + '</p>',
            )
          if (i && s.tactics && next.units[i].hp && !next.result) {
            const v = next.units[i]
            const intent = intention(
              s,
              i,
              next,
              events.find((e) => e.actor === i && !e.blast),
            )
            $('#overlay .relic h2').insertAdjacentHTML(
              'afterend',
              '<section class="nextEnemy"><b>' +
                s.units[i].name +
                ' · ' +
                (intent || 'Fin du tour') +
                '</b><br>Tour ' +
                next.turn +
                ' · siège ' +
                (v.slot + 1) +
                ' · ' +
                cardLabel(next, next.ids[v.slot]) +
                '</section>',
            )
          }
          if (i && s.instinct)
            $('#overlay .relic h2').insertAdjacentHTML(
              'afterend',
              traitText(s.units[i].name, s.tactics),
            )
        }
      }),
  )
}
function instructions(s, next, notes, steps) {
  const r = currentRun()
  const scheduled = s.upcoming
  const suffix = notes.filter((n) => !n.startsWith('Corruption · ')).join(' · ')
  const first =
    !s.result &&
    !s.ash &&
    data.tutorial &&
    s.duel == null &&
    s.encounter === 0 &&
    s.turn === 1 &&
    r.base.ids.every((id, i) => id === wheels[0][i])
  const event =
    'Fin T' +
    scheduled.turn +
    (scheduled.engrave != null
      ? ' · ' + cards[scheduled.engrave].name + ' +3'
      : ' · Roue ' + arrow(scheduled.steps))
  let line = suffix || event
  if (
    suffix &&
    s.turn !== scheduled.turn &&
    next.upcoming.turn === scheduled.turn
  )
    line = event + ' · ' + suffix
  if (s.turn === scheduled.turn && !suffix) line = 'Fin du tour · Roue immobile'
  if (s.turn === scheduled.turn && suffix) line = 'Fin du tour · ' + suffix
  if (s.trip) {
    const e = scheduled
    const action = e.blast
      ? 'Explosion · 7 PV'
      : e.ice != null
        ? 'Gel · ' + cards[e.ice].name
        : e.pair
          ? e.pair.map((id) => cards[id].name).join(' ⇄ ')
          : e.engrave != null
            ? cards[e.engrave].name + (s.trip === 'coals' ? ' +4' : ' +3')
            : 'Roue ' + arrow(e.steps)
    line = 'Fin T' + e.turn + ' · ' + action
    const delayed = notes.some((n) => n.startsWith('Événement reporté'))
    if (delayed) line = 'Report au tour ' + next.upcoming.turn
    if (!delayed && e.turn === s.turn && e.steps)
      line = notes.find((n) => n.startsWith('Roue ')) || 'Roue immobile'
    const rotation = notes.find((n) => n.startsWith('Roue '))
    if (rotation && !(e.turn === s.turn && e.steps))
      line = rotation + ' · ' + line
    if (!s.enraged && next.enraged)
      line =
        'Phase II · ' +
        (next.upcoming.ice != null
          ? 'Gel'
          : next.upcoming.blast
            ? 'Explosion'
            : 'Rotation') +
        ' T' +
        next.upcoming.turn
  }
  if (s.upcoming.rule) {
    line = eventLabel(s.upcoming)
    if (
      s.turn === scheduled.turn &&
      next.upcoming.turn === scheduled.turn + 1 &&
      notes.some((n) => n.includes('reporté'))
    )
      line = 'Report · ' + eventLabel(next.upcoming)
    else if (notes.includes('Rotation annulée')) line = 'Rotation annulée'
  }
  if (s.tactics && notes.some((n) => n.startsWith('Horloger ·'))) {
    const total = steps ? 'Roue finale ' + arrow(steps) : 'Roue immobile'
    line =
      s.turn === scheduled.turn && scheduled.steps
        ? total + ' · ' + (rules[s.rule]?.[0] || 'Marée')
        : total + ' · ' + line
  }
  if (s.jam) line = 'Cran 2 PM · ' + line
  if (s.coreMode) line = rules[s.coreMode][0] + ' · ' + line
  if (!s.inner && next.inner) line = 'Phase II · Scission après résolution'
  if (s.inner && s.splitMode === 'boss') line = 'Centre ↺ 1 · ' + line
  if (next.result) line = next.result + ' prévue'

  if (s.result) line = s.result
  if (first && !ghost && !travelling)
    line = r.history.length
      ? 'Comparez les PV, puis résolvez ou annulez.'
      : 'Touchez + pour marcher ou ↻ pour tourner la roue.'
  if (!s.trip && !s.result && !next.result && spent(s, s.ids[s.units[0].slot]))
    line = '◷ Dalle à libérer · ' + line
  if (mode)
    line =
      tools[mode]?.[1] || 'Touchez un siège + pour y déplacer le chevalier.'
  if (ghost) {
    const baseline = resolve(draft(r), r.target).next
    const diff = next.units[0].hp - baseline.units[0].hp
    const loss = next.units
      .slice(1, s.encounter === 3 ? 2 : undefined)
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
  const hint = lessonHint(s, r, next)?.lines[1]
  if (hint && !ghost) line = hint
  $('#forecast').textContent = '◉ ' + line
  $('#forecast').title = 'Voir le prochain tour'
  $('#forecast').classList.toggle('hint', first || !!ghost)
  $('#forecast').classList.toggle('due', s.turn === scheduled.turn)
  $('#right').classList.toggle('hint', first && !r.offset && !ghost)
}
let lightCue = null
function paint(delta = 0) {
  const r = currentRun(),
    { s, next, notes, events, steps, breakdown } = plan()
  const tip = lessonHint(s, r, next)
  const assistance = opts.assistance
  $('#fight').dataset.assist = assistance
  const power = events[0]?.power
  const hints = paintHand(
    s,
    r.target,
    apply,
    () => busy || gesture || future || !!s.result,
  )
  const visuals = {
    ...s,
    assistance,
    intents: events,
    anticipated: next,
    synergy: !!hints?.length && assistance !== 'expert' && !teaching,
  }
  view.show({ ...visuals, aim: r.target, power, look: data.opts.look }, delta)
  boardControls(s, apply)
  $('#call93')?.remove()
  const ally = s.ash?.ally90
  if (ally && !s.result && (!s.called93 || s.called93 === s.turn)) {
    const b = document.createElement('button')
    b.id = 'call93'
    b.textContent = (s.called93 ? '✓ ' : '✦ ') + party[ally.id].name
    $('#stage').append(b)
    b.onclick = () => {
      if (busy || gesture || future) return
      const plan = summon(s),
        q = bonds[ally.id],
        boost = s.ash.trusted
      const effect = boost
        ? {
            maelle: '7 de garde ce tour',
            ysee: '2 PM supplémentaires',
            nox: 'Récupérer jusqu’à 7 PV',
          }[ally.id]
        : q[4]
      const tip = plan
        ? 'PV prévus après ce tour · ' +
          next.units[0].hp +
          ' → ' +
          resolve(plan, r.target).next.units[0].hp
        : s.called93
          ? 'Préparé · Annuler revient sur la dernière action.'
          : 'Vos PV sont déjà au maximum.'
      const d = modal(
        q[3],
        '<p>' +
          party[ally.id].name +
          ' · ' +
          effect +
          '</p><p>' +
          tip +
          '</p><small>Une fois par combat · aucun PM</small>' +
          (plan
            ? '<button class="primary" id="accept93">Appeler ' +
              party[ally.id].name +
              '</button>'
            : ''),
      )
      if (plan)
        d.querySelector('#accept93').onclick = () => {
          d.close()
          apply('call93', 0)
          sound.cue(party[ally.id].voice)
        }
    }
  }
  sound.score(s)
  $('#fight').classList.toggle('ghost', !!ghost)
  $('#turn').innerHTML =
    (s.crystal && !travelling
      ? 'Cœur · ' + s.crystal.name
      : s.ash
        ? 'Les Marches'
        : teaching
          ? lessons[s.lesson][0]
          : travelling
            ? sites[s.trip].name
            : challenge
              ? 'Défi'
              : s.rule || s.lab
                ? boardTitle(s)
                : s.duel != null
                  ? encounterOf(s).name
                  : 'La Crypte') +
    ' <span>· Tour ' +
    s.turn +
    (tip ? '' : ' / ' + s.limit) +
    '</span>'
  $('#objective').textContent = teaching
    ? s.lesson < 4
      ? [
          'Une rotation change les deux actions',
          'Un pas déplace seulement le héros',
          'Exploitez la faiblesse du Squelette',
          'Un sort par tour, sans dépenser de PM',
        ][s.lesson]
      : [
          'Visez le visage le moins protégé',
          'Touchez un ennemi pour le cibler',
          'Marée puis Foudre sur la même cible',
          'Protégez-vous puis frappez',
          'Remontoir réveille une dalle',
          'Les gravures aident aussi Janus',
          'Éliminez le Mage en cinq tours',
          'Feu contre le Vampire · Huit tours',
          'Brisez la garde du Golem',
          'Essayez une attaque de zone',
          'Évitez les sièges marqués',
        ][s.lesson - 4]
    : s.ash
      ? s.ash.name + (s.ash.terrain ? ' · ' + s.ash.terrain : '')
      : travelling
        ? data.trip.trail.length +
          1 +
          '/' +
          (data.trip.map?.length || 5) +
          ' · ' +
          sites[s.trip].goal
        : ''
  $('#fight').classList.toggle('three', r.gear.length === 3)
  instructions(s, next, notes, steps)
  showStats(s, next, null, events)
  const rem = s.points
  position(visuals, next)
  equip(s)
  paintPower(
    s,
    next,
    events,
    r.target,
    apply,
    () => busy || gesture || future || ghost || s.result,
  )
  const guided = tip && !ghost
  const board = $('#fight')
  board
    .querySelectorAll('.taught')
    .forEach((el) => el.classList.remove('taught'))
  board.classList.toggle('guided', !!guided)
  board.classList.toggle(
    'showSwipe',
    !!guided && tip.focus === '[data-spell="0"]' && !opts.reduced,
  )
  if (guided) {
    $(tip.focus)?.classList.add('taught')
    $('#objective').textContent = tip.lines[0]
    $('#forecast').textContent = tip.lines[1]
    $('#forecast').title = 'Comprendre le calcul'
  }
  const advice = teaching && !ghost && coach(s, r, next, events, mode)
  if (breakdown) {
    const action = $('#player .what')
    const shield = action.querySelector('small')?.outerHTML || ''
    const simple =
      assistance === 'discovery' &&
      breakdown.terms.length > 1 &&
      breakdown.terms.length <= 4
    action.innerHTML =
      (simple || shield || s.units.length > 3
        ? ''
        : cards[events[0].card].name + ' · ') +
      compact(breakdown, simple) +
      shield
    action.closest('button').title = 'Voir le calcul des dégâts'
    action.closest('button').onclick = report
  }
  const reaction = events[0]?.reaction
  const goal = $('#objective').textContent
  const obj = $('#objective')
  if (
    s.alchemy &&
    !reaction &&
    !teaching &&
    !s.result &&
    assistance === 'discovery'
  ) {
    const tip = hints?.[0] || followUp(s.units[0], s.units[r.target])
    if (tip && !goal) obj.textContent = tip
  }
  $('#fight').classList.toggle(
    'resonance',
    !!reaction || (!!obj.textContent && !travelling && !teaching),
  )
  if (reaction && !teaching) {
    obj.innerHTML =
      '<button id="resonance">✦ ' +
      recipes[reaction].name +
      ' · ' +
      (recipes[reaction].name.length > 14 && innerWidth < 365
        ? 'Détail'
        : recipes[reaction].formula) +
      '</button>'
    btn('#resonance', () => {
      if (!busy)
        modal(
          'Réaction prévue',
          recipeGrid(data.profile, reaction) +
            (goal ? '<p>' + goal + '</p>' : ''),
        )
    })
  }
  if (!s.result)
    metrics.observe(
      s.ids.join(',') +
        '/' +
        s.units[0].slot +
        '/' +
        s.used.join(',') +
        '/' +
        r.target,
      !!ghost,
    )
  $('#eye').hidden = teaching && s.lesson < 2 && !r.skip
  $('#budget').innerHTML = `<span>${Array.from(
    { length: Math.max(2, r.base.points) },
    (_, i) => i + 1,
  )
    .map((n) => (n <= rem ? '◆' : '◇'))
    .join(' ')}</span>${rem} PM`
  $('#undo').disabled = !r.history.length && !mode
  $('#left').classList.toggle('limit', !rem)
  $('#right').classList.toggle('limit', !rem)
  $('#go').textContent = busy
    ? 'Accélérer'
    : events[0]?.ultimate != null
      ? '✦ Résoudre'
      : spent(s, s.ids[s.units[0].slot]) && s.spell == null
        ? 'Passer'
        : 'Résoudre'
  if (mode) $('#go').textContent = 'Fermer'
  lightCue = lessonCue(s, r, events, advice)
  illuminate(view, lightCue)
  if (s.result) {
    $('#go').textContent = 'Bilan'
    result()
  }
}
function apply(type, n, victim) {
  if (busy || gesture || future) return
  const r = currentRun()
  const s = draft(r)
  const op = { type, n }
  if (type === 'cast' || type === 'discard' || type === 'pin') {
    if (!manage(s, op)) return
    // Le pacte utilise la paire affichée, même après un changement de cible.
    if (s.passives?.includes('forbidden'))
      op.prepared = [s.spell ?? null, s.second ?? null]
    if (victim && victim !== r.target) {
      op.oldTarget = r.target
      r.target = victim
    }
    r.history.push(op)
    mode = ''
    save()
    sound.accent(type === 'cast' ? 'align' : 'swap')
    paint()
    return
  }
  if (type === 'inner' && !maneuver(s, op))
    return notice(
      s.splitMode === 'boss'
        ? 'Le boss contrôle cet anneau'
        : 'PM insuffisants',
    )
  if ((n < 0 && type !== 'turn' && type !== 'inner') || !maneuver(s, op)) {
    notice(
      type === 'turn'
        ? 'Plus de points · Annulez une manœuvre'
        : 'Choisissez un siège éclairé',
    )
    paint()
    return
  }
  if (tools[type] && !r.gear.includes(type)) return
  r.history.push(op)
  if (type === 'turn') r.offset += n
  mode = ''
  save()
  sound.play(type === 'turn' ? 'move' : 'tap')
  paint(type === 'turn' ? n : 0)
}
function showChoices() {
  if (busy || gesture || future || currentRun()?.base.result) return
  if (mode) {
    mode = ''
    paint()
  }
  return compareSheet(currentRun(), (n) => {
    for (let i = 0; i < Math.abs(n); i++) apply('turn', Math.sign(n))
  })
}
let held = false,
  holdTimer,
  holdDialog
const eye = $('#eye')
eye.onpointerdown = (e) => {
  held = false
  eye.setPointerCapture(e.pointerId)
  holdTimer = setTimeout(() => {
    held = true
    holdDialog = showChoices()
  }, 320)
}
eye.onpointerup = eye.onpointercancel = () => {
  clearTimeout(holdTimer)
  if (held) holdDialog?.close()
}
eye.oncontextmenu = (e) => e.preventDefault()
eye.onclick = (e) => {
  if (!held || !e.detail) showChoices()
  held = false
}
function rotateTo(n) {
  const delta = n - currentRun().offset
  if (delta) apply('turn', delta)
}
btn('#undo', () => {
  if (busy || gesture) return
  if (future) return preview()
  if (mode) {
    mode = ''
    return paint()
  }
  const r = currentRun()
  const op = r.history.pop()
  if (!op) return
  if (op.oldTarget) r.target = op.oldTarget
  const d = op.type === 'turn' ? op.n : 0
  r.offset -= d
  save()
  sound.play('move')
  paint(-d)
})
function peek(n) {
  if (
    future ||
    Math.abs(n) * (currentRun().base.jam ? 2 : 1) >
      draft(currentRun()).points ||
    n === ghost
  )
    return
  const delta = n - ghost
  ghost = n
  paint(delta)
  if (n) sound.play('tap')
}
function preview() {
  if (busy || gesture) return
  const { next, steps } = plan()
  if (next.result) return report()
  future = !future
  mode = ''
  $('#fight').classList.toggle('future', future)
  view.forecast(future)
  if (!future) return paint(-steps)
  view.show({ ...next, look: data.opts.look }, steps)
  boardControls(next, apply)
  $('#seats').replaceChildren()
  showStats(next, next)
  $('#forecast').textContent =
    'Aperçu du tour ' + next.turn + ' · Toucher pour revenir'
  $('#forecast').title = 'Retour à la préparation'
  $('#go').textContent = 'Retour'
  $('#turn').innerHTML =
    (teaching
      ? lessons[next.lesson][0]
      : travelling
        ? sites[next.trip].name
        : boardTitle(next)) +
    ' <span>· Tour ' +
    next.turn +
    ' prévu</span>'
}
function position(s, next) {
  if (busy || future || s.result) return
  seats(view, s, next, mode, apply, (i) => {
    if (gesture) return
    if (!i) {
      if (!s.points) return notice('Plus de points de manœuvre')
      mode = mode === 'move' ? '' : 'move'
      paint()
    } else $('[data-unit="' + i + '"]').click()
  })
}
function equip(s) {
  document.querySelectorAll('#belt .charm').forEach((b) => b.remove())
  currentRun().gear.forEach((type, i) => {
    const b = document.createElement('button')
    b.className = 'charm ' + type
    b.dataset.relic = type
    b.innerHTML = jewel(type)
    b.disabled = s.used.includes(type)
    b.setAttribute('aria-pressed', mode === type)
    b.onclick = () => {
      if (busy || gesture || future || currentRun().base.result) return
      if (type === 'wake' && !s.spent.length)
        return notice('Toutes les cartes sont actives')
      mode = mode === type ? '' : type
      paint()
    }
    $('#belt')[i ? 'append' : 'prepend'](b)
  })
}
for (const dir of [-1, 1]) {
  const el = $(dir < 0 ? '#left' : '#right')
  let timer
  el.onpointerdown = (e) => {
    if (future || busy || gesture || currentRun()?.base.result) return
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
          else rotateTo(currentRun().offset + dir)
        } else peek(0)
      }
  el.onclick = (e) => {
    if (!e.detail && !busy && !gesture && !future && !currentRun().base.result)
      rotateTo(currentRun().offset + dir)
  }
}
function commitGhost() {
  const r = currentRun()
  for (let i = 0; i < Math.abs(ghost); i++)
    r.history.push({ type: 'turn', n: Math.sign(ghost) })
  r.offset += ghost
  ghost = 0
  mode = ''
  save()
  sound.play('move')
  paint()
}
const cv = $('#stage canvas')
function angle(e) {
  const b = cv.getBoundingClientRect()
  return Math.atan2(
    (e.clientX - b.left) / b.width - 0.5,
    (0.5 - (e.clientY - b.top) / b.height) * 1.05,
  )
}
cv.onpointerdown = (e) => {
  if (future || busy || gesture || currentRun()?.base.result) return
  if (view.coreHit?.(e.clientX, e.clientY)) return coreInfo(plan().s)
  const inside = view.innerHit?.(e.clientX, e.clientY) ?? -1
  if (inside >= 0) {
    cv.setPointerCapture(e.pointerId)
    gesture = { id: e.pointerId, inside, start: angle(e) }
    return
  }
  const slot = view.hit(e.clientX, e.clientY)
  if (slot < 0) return
  if (mode === 'swap' || mode === 'wake') return apply(mode, slot)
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
  const cap = Math.floor(
      draft(currentRun()).points / (currentRun().base.jam ? 2 : 1),
    ),
    x = currentRun().offset + Math.max(-cap, Math.min(cap, n))
  if (n && x === currentRun().offset && !gesture.warn) {
    notice('Plus de points de manœuvre')
    gesture.warn = true
  }
  peek(x - currentRun().offset)
}
cv.onpointerup =
  cv.onpointercancel =
  cv.onlostpointercapture =
    (e) => {
      if (gesture?.id !== e.pointerId) return
      if (gesture.inside != null) {
        const g = gesture
        gesture = null
        if (e.type !== 'pointerup') return
        const a = angle(e) - g.start,
          delta = Math.atan2(Math.sin(a), Math.cos(a))
        if (Math.abs(delta) < 0.24) return coreInfo(plan().s, g.inside)
        return apply('inner', Math.sign(delta))
      }
      if (e.type === 'pointerup') cv.onpointermove(e)
      const g = gesture
      gesture = null
      view.focus(-1)
      if (e.type !== 'pointerup') return peek(0)
      if (ghost) commitGhost()
      else if (!g.drag) detail(plan().s.ids[g.slot], plan().s)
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
new ResizeObserver(() => {
  if (view && !$('#fight').hidden && !busy && !future) {
    const { s, next, events } = plan()
    position(
      { ...s, intents: events, anticipated: next, assistance: opts.assistance },
      next,
    )
    if (teaching) illuminate(view, lightCue)
  }
}).observe($('#stage'))
async function play() {
  if (future) return preview()
  if (mode) {
    mode = ''
    paint()
    return
  }
  if (busy) {
    quick = true
    finishAnim?.()
    return
  }
  if (gesture) return
  const r = currentRun()
  if (r.base.result) return result()
  const { s, next, events, steps, notes } = plan()
  $('#fight').classList.remove('showSwipe')
  illuminate(view, null)
  const wallet = { ...data.profile }
  if (!data.sandbox) metrics.finish()
  busy = true
  $('#seats').replaceChildren()
  quick = false
  $('#fight').classList.add('busy')
  $('#go').textContent = 'Accélérer'
  if (
    !s.ash &&
    s.duel == null &&
    s.encounter === 0 &&
    r.start.ids.every((id, i) => id === wheels[0][i])
  )
    data.tutorial = false
  if (challenge && next.result === 'Victoire') {
    const best = data.best,
      hp = next.units[0].hp
    if (
      !best ||
      best.day !== r.day ||
      next.turn < best.turn ||
      (next.turn === best.turn && hp > best.hp)
    ) {
      data.best = { day: r.day, turn: next.turn, hp }
      r.record = true
    }
  }
  if (roaming) {
    if (s.called93 === s.turn && events[0] && s.ash.ally90) {
      const id = s.ash.ally90.id
      events[0].call93 = id
      events[0].label = bonds[id][3] + ' · ' + events[0].label
    }
    settleAsh(data, next)
  } else if (teaching && next.result) {
    const done = (data.profile.lessons ||= [])
    const i = s.lesson
    if (next.result === 'Victoire' && !done.includes(i)) {
      done.push(i)
      const chapter = lessons.every(
        (_, j) => Math.floor(j / 5) !== Math.floor(i / 5) || done.includes(j),
      )
      const packs = earn(data.profile, 25) + (chapter ? 1 : 0)
      if (chapter) data.profile.packs++
      r.reward = '+25 XP' + (packs ? ' · +' + packs + ' Ringpack(s)' : '')
    }
  } else if (data.sandbox) {
    r.reward = 'Laboratoire · Aucun gain permanent'
  } else if (next.result && !r.reward) {
    r.reward = award(data, {
      mode: travelling ? 'trip' : challenge ? 'daily' : 'free',
      site: s.trip || String(s.duel ?? s.encounter),
      elite: sites[s.trip]?.elite,
      won: next.result === 'Victoire',
      step: travelling ? data.trip.trail.length + 1 : 1,
      turns: s.turn,
      hp: next.units[0].hp,
      seed: s.seed,
    })
  }
  if (
    travelling &&
    data.trip.oath &&
    s.boss &&
    data.trip.trail.length + 1 === (data.trip.map?.length || 5) &&
    next.result === 'Victoire' &&
    !r.oathPaid
  ) {
    r.oathPaid = true
    data.profile.amber += 20
    r.reward += ' · Serment +20 ambre'
  }
  const bonus = record(
    data,
    travelling ? data.trip : null,
    s,
    next,
    events,
    wallet,
  )
  if (bonus) r.reward += ' · Défi +' + bonus + ' ambre'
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
  let previousUnits = s.units
  try {
    for (const e of events) {
      const c = e.blast
        ? { kind: 'attack', name: 'Déflagration' }
        : e.paused
          ? {
              kind: 'skip',
              name: e.units[e.actor].stunned
                ? 'Retour à la vie'
                : e.label === 'Silence'
                  ? 'Silence'
                  : 'Carte éteinte',
            }
          : e.spellStrike
            ? { kind: 'attack', name: e.spellStrike }
            : cards[e.card]
      const duration = actionTime(opts, e, c.kind, quick)
      $('#forecast').textContent = e.reaction
        ? (!e.actor && data.profile.discoveries?.[e.reaction] === 1
            ? 'Découverte · '
            : '✦ ') + recipes[e.reaction].name
        : s.units[e.actor].name + ' · ' + c.name
      $('#fight').classList.toggle('detonate', !!e.blast && !opts.reduced)
      view.act(
        e.actor,
        e.target,
        c.kind,
        duration,
        e.units,
        e.copy != null
          ? spells[e.copy]
          : !e.actor && !e.blast && s.spell != null
            ? spells[s.second ?? s.spell]
            : null,
        e,
      )
      await pause(duration * 0.42)
      $('#strike').textContent =
        e.ultimate != null
          ? '✦ ' +
            arts[e.ultimate][0] +
            ' · ' +
            e.label.split(' · ').slice(-2).join(' · ')
          : e.label
      sound.impact(s, e, c, duration)
      if (!opts.reduced && !quick)
        hitNumbers(
          $('#stage'),
          view,
          changes(s, previousUnits, e),
          duration * 0.82,
        )
      previousUnits = e.units
      $('#strike').classList.add('hitText')
      showStats(s, next, e.units)
      await pause(quick ? 20 : duration * 0.58)
      $('#strike').classList.remove('hitText')
      $('#strike').textContent = ''
      if (!quick && !opts.reduced && !opts.fast && e !== events.at(-1))
        await pause(opts.slow94 ? 245 : 135)
    }
    if (
      !next.result &&
      (((s.trip || s.rule) && s.upcoming.turn === s.turn) ||
        (next.enraged && !s.enraged) ||
        (!s.inner && next.inner))
    ) {
      const e = s.upcoming
      const phase = next.enraged && !s.enraged
      const name = notes.some((n) => n.includes('reporté'))
        ? 'Événement reporté'
        : !s.inner && next.inner
          ? 'Scission · Le cœur s’ouvre'
          : s.upcoming.rule
            ? rules[s.rule][0]
            : phase
              ? 'Phase II · ' + (s.title || 'Janus') + ' s’éveille'
              : notes.some((n) => n.startsWith('Événement reporté'))
                ? 'Événement reporté'
                : e.pair
                  ? 'Inversion des dalles'
                  : e.ice != null
                    ? 'Givre · ' + cards[e.ice].name
                    : e.engrave != null
                      ? 'Gravure · ' + cards[e.engrave].name
                      : e.blast
                        ? 'Déflagration'
                        : steps
                          ? 'Roue ' + arrow(steps)
                          : 'Roue immobile'
      $('#strike').textContent = name
      sound.accent(
        !s.inner && next.inner
          ? 'split'
          : phase
            ? 'phase'
            : e.ice != null
              ? 'lock'
              : e.pair
                ? 'swap'
                : 'overload',
      )
      if (!opts.reduced)
        $('#stage').animate(
          [
            { filter: 'brightness(1)' },
            { filter: 'brightness(1.38) saturate(1.4)' },
            { filter: 'brightness(1)' },
          ],
          { duration: quick ? 100 : 470 },
        )
      if (!s.inner && next.inner && !quick && !opts.reduced)
        view.split(next, opts.fast ? 270 : 650)
      if ((!s.inner && next.inner) || (!s.enraged && next.enraged))
        sound.score(next, true)
      await pause(quick ? 20 : opts.fast ? 270 : 650)
      $('#strike').textContent = ''
    } else if (steps) sound.accent('fracture')
    if (next.result && next.result !== 'Égalité' && !quick && !opts.reduced) {
      const duration = opts.fast ? 365 : 740
      $('#forecast').textContent = next.result
      view.finale(next.result, duration)
      await pause(duration)
    }
  } finally {
    busy = false
    $('#fight').classList.remove('busy', 'detonate')
    paint(steps)
  }
}
btn('#go', play)
function result() {
  const s = currentRun().base
  sound.play(s.result === 'Égalité' ? 'tap' : s.result)
  if (roaming) {
    if (data.ashes.saga?.pending)
      return finale10(data.ashes, data.profile, save, () => {
        data.ashes = null
        save()
        menu()
      })
    const closed = data.ashes.k97?.dead || data.ashes.k97?.finished
    const d = modal(
      s.result,
      (currentRun().chapter ? page10(currentRun().chapter) : '') +
        (currentRun().loot89 != null && !currentRun().chapter
          ? '<section class="prize87 ' +
            (opts.reduced ? 'still' : '') +
            '">' +
            lootBadge(travelItems[currentRun().loot89], data.ashes) +
            '</section>'
          : '') +
        '<p>' +
        s.ash.name +
        ' · ' +
        s.turn +
        (s.turn === 1 ? ' tour' : ' tours') +
        '</p>' +
        (closed
          ? data.ashes.k97.dead
            ? '<h3>Un coup bref. Deux longs.</h3><p>Dans la maison vide, une page se tourne. Ton nom vient de rejoindre celui de Lise.</p>'
            : '<h3>La cloche de Brumelande</h3><p>Janus tombe. À travers le cuivre de l’Astrolabe, ta sœur répond enfin. « Je me souviens de toi. »</p>'
          : '') +
        '<p>' +
        currentRun().reward +
        '</p><button class="primary" id="toMap">' +
        (closed
          ? 'Retour au menu'
          : data.ashes.saga
            ? 'Reprendre la route'
            : 'Retour aux Marches') +
        '</button>',
    )
    const go = () => {
      d.removeEventListener('close', go)
      if (closed) {
        data.ashes = null
        save()
        menu()
        return
      }
      data.ashes.run = null
      save()
      explore()
    }
    d.addEventListener('close', go, { once: true })
    btn('#toMap', () => d.close())
    return
  }
  if (teaching) {
    const i = s.lesson,
      win = s.result === 'Victoire',
      more = win && i + 1 < lessons.length
    modal(
      win ? 'Leçon réussie' : 'Réessayez',
      '<p>' +
        lessons[i][0] +
        ' · ' +
        s.turn +
        ' tour(s)</p><p>' +
        (currentRun().reward || '') +
        '</p><button class="primary" id="nextLesson">' +
        (more
          ? 'Continuer · ' + lessons[i + 1][0]
          : win
            ? 'Retour au menu'
            : 'Rejouer') +
        '</button><button id="schoolList">Campagne</button>',
    )
    btn('#nextLesson', () =>
      more ? lessonStart(i + 1) : win ? menu() : lessonStart(i, true),
    )
    btn('#schoolList', learn)
    return
  }
  if (travelling) {
    const won = s.result === 'Victoire',
      last = data.trip.trail.length + 1 === (data.trip.map?.length || 5)
    const step = data.trip.trail.length + 1
    modal(
      won
        ? 'Sceau ' + step + ' sur ' + (data.trip.map?.length || 5)
        : 'Expédition perdue',
      `<p>${sites[s.trip].name} · ${s.turn} tours · ${s.units[0].hp} PV</p><p>${won ? (last ? 'Les portes du trésor sont ouvertes.' : '◆ +' + (sites[s.trip].secret ? 5 : sites[s.trip].elite ? 4 : 2) + ' braises · Vos reliques se rechargent.') : s.units[0].hp ? 'Objectif non atteint dans le délai.' : 'Votre héros est tombé.'}</p><p>${currentRun().reward || ''}</p><button class="primary" id="advance">${won ? (last ? 'Ouvrir le coffre' : 'Choisir la prochaine halte') : 'Voir le bilan'}</button>`,
    )
    btn('#advance', travel)
    return
  }
  modal(
    challenge
      ? s.result === 'Victoire'
        ? 'Défi réussi'
        : 'Défi manqué'
      : s.result,
    (currentRun().record ? '<p>Nouveau record du jour !</p>' : '') +
      `<p>${currentRun().reward || ''}</p><p>${encounterOf(s).name} · ${s.turn} tour${s.turn === 1 ? '' : 's'} · ${s.units[0].hp} PV restants</p>${s.result === 'Égalité' ? '<p>La limite de tours est atteinte.</p>' : ''}<button id="restart" class="primary">Rejouer</button><button id="another">Changer de rencontre</button><button id="timeline">Voir le journal</button>`,
  )
  btn('#restart', () => begin(true))
  if (data.sandbox) $('#another').textContent = 'Laboratoire'
  if (challenge) $('#another').textContent = 'Menu'
  btn('#another', menu)
  btn('#timeline', () =>
    modal(
      'Journal',
      currentRun()
        .log.map(
          (t, i) =>
            '<p><b>Tour ' + (i + 1) + '</b><br>' + t.join('<br>') + '</p>',
        )
        .join(''),
    ),
  )
}
btn('#installHome', () => install(modal))
profile(data)
save()
import { welcome } from './prologue.js'
btn('#more105',()=>{
 const extras=$('#extras105')
 extras.hidden=!extras.hidden
 $('#more105').setAttribute('aria-expanded',!extras.hidden)
 if(!extras.hidden) extras.scrollIntoView({block:'nearest'})
})
menu()
welcome(sound,opts)
