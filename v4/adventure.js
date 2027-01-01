import { question, wayJournal } from './travelPanel.js'
import { explore11, record11 } from './visit11.js'
import { journal10, dialogue10, plate, evidence } from './pages10.js'
import { route10, available } from './saga10.js'
import { jewelBox } from './stones98.js'
import { region, survey, slot98, gift } from './journey98.js'
import { remembrance } from './memory99.js'
import { smith } from './smith97.js'
import { grow, findTile } from './khaatys.js'
import { pending, trail } from './life93.js'
import { campfire } from './camp93.js'
import { team } from './team90.js'
import { active, party } from './company90.js'
import { sky } from './sky88.js'
import { speaker, roadside, roadBlocked } from './stories87.js'
import { panel, standing, badge } from './encounters87.js'
import { appearance } from './fitting85.js'
import { bag89 } from './bag89.js'
import { forgeOpen } from './loot89.js'
import {
  migrate,
  remaining,
  limit,
  used,
  clock,
  capacity,
  supplies,
  caravan,
  recover,
  sleep,
  extend,
  land,
} from './travel76.js'
import { world72 } from './world72.js'
import { modal } from './cards.js'
import {
  activity,
  routes75,
  direction,
  journey74,
  describe,
  act,
  stats,
  items,
  equip,
  quests,
  objective,
} from './ashes.js'

const icons = {
  sac: 'M8 7V5a4 4 0 018 0v2M5 8Q12 4 19 8L21 19Q12 24 3 19ZM7 13h10v5H7zM12 12v3',
  livre: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  centre:
    'M12 1V6M12 18v5M1 12h5M18 12h5M12 4a8 8 0 100 16 8 8 0 000-16M12 10l2 2-2 2-2-2Z',
  tour: 'M3 11a9 9 0 119 10M3 4v7h7',
  or: 'M12 2a10 10 0 100 20 10 10 0 000-20M12 6l4 6-4 6-4-6Z',
  lieu: 'M12 22S4 14 4 10a8 8 0 1116 0q0 4-8 12ZM12 7a3 3 0 100 6 3 3 0 000-6',
}
const icon = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  icons[k] +
  '"/></svg>'
const $ = (s) => document.querySelector(s)
const wait = (t) => new Promise((r) => setTimeout(r, t))
export function openWorld(
  w,
  opts,
  save,
  sound,
  leave,
  battle,
  restart,
  profile,
) {
  migrate(w)
  const root = $('#overland')
  root.innerHTML = `<canvas aria-label="Carte des Marches"></canvas>
 <div class="crest72"><button id="leave72" aria-label="Menu">‹</button><div><span id="region73"></span><small id="day72"></small></div><button id="guide72" aria-label="Guide">?</button></div>
 <button id="track72"></button>
 <div id="moving12"><span id="pace12" aria-live="polite"></span><button id="paceNext12"></button><button id="stop12">Arrêter</button></div>
 <div class="lens72"><button aria-label="Zoom avant">+</button><button aria-label="Zoom arrière">−</button><button aria-label="Tourner">${icon('tour')}</button><button aria-label="Recentrer">${icon('centre')}</button></div>
 <div id="note72" role="status"></div>
 <div class="dock72"><div id="paths76"></div><div id="place72" aria-live="polite"></div>
 <div class="time76"><button id="camp76"></button><button id="team90">Équipe</button><button id="rules75">Règles ›</button></div>
 <div class="bar72"><button id="quests72">${icon('livre')}Journal</button><button class="primary" id="march"></button><button id="bag72">${icon('sac')}Sac</button></div></div>`
  let selected = w.continueTo ?? null,
    mode = w.trip76?.mode || 'Rapide',
    via = w.trip76?.via ?? null,
    picking = false,
    stopover = null,
    planned = [],
    busy = false,
    timer,
    goal
  const map = world72(root.querySelector('canvas'), select, opts)
  const sheet = (title, html) => modal(title, html, 'ashSheet')
  function exit(fn) {
    clearTimeout(timer)
    map.destroy()
    root.replaceChildren()
    root.classList.remove('marching', 'into72')
    fn()
  }
  function note(msg) {
    clearTimeout(timer)
    $('#note72').textContent = msg
    timer = setTimeout(() => ($('#note72').textContent = ''), 3500)
  }
  const speeds = ['Marche', '×3', 'Instantané']
  let speed = w.pace12 ?? (opts.fast ? 1 : 0),
    stop = false
  const changeSpeed = () => {
    speed = (speed + 1) % 3
    w.pace12 = speed
    save()
    $('#paceNext12').textContent = speeds[speed]
    if (!busy) render()
  }
  $('#paceNext12').onclick = changeSpeed
  $('#stop12').onclick = $('#stop12').onpointerdown = () => {
    stop = true
    $('#stop12').textContent = 'Arrêt…'
  }
  function render() {
    $('#team90').textContent = party[active(w)]?.name || 'Équipe'
    const g = stats(w),
      q = objective(w),
      here = selected == null || selected === w.pos,
      id = selected ?? w.pos,
      options = here ? [] : routes75(w, id, via),
      preview = options.find((o) => o.name === mode) || options[0],
      route = preview?.taken || [],
      d = describe(w, id)
    planned = route
    stopover = preview?.stopover ?? null
    const paths = $('#paths76')
    paths.replaceChildren()
    const chip = (text, action, active = false) => {
      const b = document.createElement('button')
      b.textContent = text
      b.onclick = action
      b.setAttribute('aria-pressed', active)
      paths.append(b)
    }
    const redraw = () => {
      render()
      map.framePath(planned)
    }
    if (!here && !w.surface) {
      for (const o of options)
        chip(
          o.name + '\n' + o.total + ' h',
          () => {
            mode = o.name
            picking = false
            redraw()
          },
          o === preview,
        )
      if (options.length || via != null)
        chip(
          via != null ? '− Étape' : picking ? 'Annuler' : '+ Étape',
          () => {
            if (via != null) via = null
            else picking = !picking
            redraw()
          },
          picking || via != null,
        )
    }
    if (!here && preview && !opts.reduced) {
      const b = document.createElement('button')
      b.id = 'speed12'
      b.textContent = speeds[speed]
      b.setAttribute('aria-label', 'Changer la vitesse · ' + speeds[speed])
      b.onclick = changeSpeed
      paths.append(b)
    }
    $('#camp76').textContent =
      (pending(w) > 0 ? 'Camp ↑ · ' : 'Camp · ') +
      supplies(w) +
      '/' +
      capacity(w) +
      ' provisions'
    root.classList.toggle('night76', used(w) >= limit(w) && !!w.overtime)
    sound.place(w.surface ? 'depths' : 'overland')
    $('#region73').textContent = w.surface
      ? 'La prison de verre'
      : (w.k97 ? region(w) : 'Marches') + ' · ' + sky(w).weather
    goal = q.goal
    map.show(
      {
        ...structuredClone(w),
        look: appearance(w, profile),
        goal,
        danger: !!preview?.contact,
      },
      preview?.stop ?? selected,
      preview?.taken ?? route,
    )
    $('#day72').innerHTML =
      'Jour ' +
      w.day +
      ' · ' +
      clock(w) +
      ' · ' +
      remaining(w) +
      ' h libres' +
      ' · <b>' +
      w.hp +
      '/' +
      g.max +
      ' PV</b> ' +
      icon('or') +
      ' ' +
      w.gold
    $('#track72').innerHTML =
      icon('lieu') +
      '<span><b>' +
      q.title +
      '</b><small>' +
      q.text +
      '</small></span>'
    const quest = quests(w).find((q) => q.goal === id && !q.done)
    const title = w.seen.includes(id)
      ? d.title
      : quest?.title || 'Terres inexplorées'
    let hint = w.surface
      ? 'Touchez une salle, même éloignée.'
      : 'Touchez une destination, même dans la brume.'
    if (here && !w.surface && w.cells[w.pos].site?.key === 'home' && !w.tale)
      hint = 'Explorez le village pour rencontrer Maëlle.'
    if (here && w.surface && w.pos === 0 && !w.keyUsed)
      hint = 'Touchez la cage ou la forge pour comparer.'
    if (here && available(w, w.cells[id].site?.key))
      hint = 'Rencontre · ' + available(w, w.cells[id].site.key)[3]
    if (!here) {
      if (!preview)
        hint =
          w.cells[id].terrain === 'water'
            ? 'Rivière · passez par un pont.'
            : 'Montagne · choisissez une autre destination.'
      else {
        const enemy = w.enemies.find((u) => u.name === preview.contact)
        const danger = preview.contact
          ? enemy && w.seen.includes(enemy.pos)
            ? enemy.role + ' · ' + preview.contact
            : 'Patrouille dans la brume'
          : null
        const end =
          danger ||
          (preview.halt
            ? 'Halte · repos ou nuit'
            : preview.unknown
              ? 'Arrivée · brume'
              : 'Arrivée')
        hint =
          end +
          ' à ' +
          (6 + used(w) + preview.hours) +
          ' h · ' +
          route.length +
          ' case' +
          (route.length === 1 ? '' : 's')
        if (!danger && !preview.halt && stopover != null && !preview.discovery)
          hint =
            'Visite · ' +
            describe(w, stopover).title +
            ' à ' +
            (6 + used(w) + preview.hours) +
            ' h'
        if (danger)
          hint +=
            ' · combat +1 h' +
            (preview.effect ? ' · ' + preview.effect : '') +
            (w.overtime && used(w) + preview.hours >= limit(w)
              ? ' · −1 PV après combat'
              : '')
        if (preview.discovery)
          hint =
            'Rencontre en chemin · ' +
            preview.hours +
            ' h · ' +
            route.length +
            ' cases'
        if (preview.loss) hint += ' · −' + preview.loss + ' PV'
        if (w.surface) hint += ' · ' + preview.hours + ' h'
        if (via != null) hint += ' · via ' + describe(w, via).title
      }
    }

    if (picking) hint = 'Touchez une case de passage sur la carte.'
    if (here && !remaining(w)) hint = 'Journée terminée · ouvrez le camp.'
    if (here && !w.surface && remaining(w) && !d.actions.length)
      hint = '1 h par case · Forêt 2 h · Marais et col 3 h'
    $('#place72').innerHTML = '<b>' + title + '</b><small>' + hint + '</small>'
    $('#march').textContent = here
      ? d.actions.length
        ? 'Explorer'
        : goal == null
          ? 'Journal'
          : 'Vers l’objectif'
      : route.length
        ? preview.contact
          ? 'Affronter'
          : preview.halt
            ? 'Vers la halte'
            : stopover != null
              ? 'Vers la visite'
              : 'Voyager'
        : preview?.halt
          ? 'Halte'
          : 'Retour'
    $('#march').onclick = here
      ? d.actions.length
        ? visit
        : goal == null
          ? journal
          : () => track(goal)
      : route.length
        ? () => walk(route)
        : preview?.halt
          ? camp
          : reset
    if (!here && route.length && w.continueTo === selected && !preview.contact)
      $('#march').textContent = 'Reprendre'
    if (picking) {
      $('#march').textContent = 'Annuler l’étape'
      $('#march').onclick = () => {
        picking = false
        render()
      }
    }
    return preview?.stop
  }
  function reset() {
    if (w.continueTo != null) {
      delete w.continueTo
      delete w.trip76
      save()
    }
    mode = 'Rapide'
    via = null
    picking = false
    selected = null
    render()
    map.center()
  }
  function select(id) {
    if (busy || !w.cells[id]) return
    sound.play('tap')
    if (picking) {
      if (id === selected || id === w.pos || !routes75(w, selected, id).length)
        return note('Choisissez une autre case accessible.')
      via = id
      picking = false
      render()
      map.framePath(planned)
      return
    }
    if (id === w.pos) {
      reset()
      if (describe(w).actions.length) visit()
      return
    }
    if (selected === id && planned.length) {
      walk(planned)
      return
    }
    mode = 'Rapide'
    via = null
    picking = false
    if (w.continueTo != null) {
      delete w.continueTo
      delete w.trip76
      save()
    }
    selected = id
    render()
    if (planned.length > 2) map.framePath(planned)
  }
  function track(id) {
    if (w.saga && !w.surface) {
      route10(w, id)
      save()
    }
    if (id == null) return journal()
    if (id === w.pos) return visit()
    mode = 'Rapide'
    via = null
    picking = false
    if (w.continueTo != null) {
      delete w.continueTo
      delete w.trip76
      save()
    }
    selected = id
    render()
    map.framePath(planned)
  }
  async function encounter() {
    busy = true
    root.dataset.battle = w.fight.name
    root.classList.add('into72')
    map.action('attack')
    sound.play('go')
    await wait(opts.reduced ? 20 : opts.fast ? 440 : 820)
    exit(battle)
  }
  function crossroads() {
    question(w, stats(w).max, (n) => {
      const msg = act(w, 'road12-' + n)
      save()
      render()
      if (w.fight) return encounter()
      if (planned.length) map.framePath(planned)
      else map.center(w.pos)
      if (msg) note(msg)
    })
  }
  async function walk(route) {
    if (busy || !route.length) return
    busy = true
    stop = false
    const target = selected,
      plannedVisit = stopover,
      messages = []
    let cursor = 0,
      visitStop = false
    root.classList.add('marching')
    $('#stop12').textContent = 'Arrêter'
    $('#paceNext12').textContent = speeds[speed]
    $('#paceNext12').hidden = !!opts.reduced
    sound.play('move')
    try {
      while (cursor < route.length && !stop) {
        const instant = opts.reduced || speed === 2
        const leg = instant ? route.slice(cursor) : [route[cursor]]
        $('#pace12').textContent =
          cursor + 1 + ' / ' + route.length + ' · ' + remaining(w) + ' h'
        if (!instant) await map.walk(leg, [], speed, cursor + 1 < route.length)
        const result = journey74(w, leg)
        if (!result.taken.length) break
        cursor += result.taken.length
        trail(w, result.taken)
        if (result.msg) messages.push(result.msg)
        if (result.taken.includes(via)) via = null
        visitStop = w.pos === plannedVisit
        if (w.pos !== target) {
          w.continueTo = target
          w.trip76 = { mode: visitStop ? 'Rapide' : mode, via }
        } else {
          delete w.continueTo
          delete w.trip76
        }
        save()
        if (!instant) {
          map.progress(w)
          $('#day72').textContent =
            'Jour ' +
            w.day +
            ' · ' +
            clock(w) +
            ' · ' +
            remaining(w) +
            ' h libres · ' +
            w.hp +
            ' PV'
          $('#region73').textContent = w.surface
            ? 'La prison de verre'
            : (w.k97 ? region(w) : 'Marches') + ' · ' + sky(w).weather
        }
        if (w.fight || w.road12?.pending || result.halt || visitStop || instant)
          break
      }
    } finally {
      busy = false
      root.classList.remove('marching')
      selected = w.continueTo ?? null
      mode = w.trip76?.mode || 'Rapide'
      via = w.trip76?.via ?? null
      picking = false
      render()
    }
    const msg = messages.join(' · ')
    if (w.fight) {
      map.center(w.pos)
      return encounter()
    }
    if (w.road12?.pending) {
      map.center(w.pos)
      return crossroads()
    }
    if (stop && cursor < route.length) {
      map.center(w.pos)
      note('Halte · Reprendre pour poursuivre')
      return
    }
    if (w.continueTo != null) {
      map.framePath(planned)
      if (visitStop) return visit()
      return camp()
    }
    map.center(w.pos)
    if (msg) note(msg)
    else if (active(w) && cursor > 1 && !describe(w).actions.length) {
      const id = active(w)
      const lines = {
        maelle: ['Je surveille la route.', 'Le guet connaît ce passage.'],
        ysee: ['Regarde les traces dans la boue.', 'Le vent couvre nos pas.'],
        nox: [
          'La lanterne tient encore.',
          'Même les ombres ont peur de la nuit.',
        ],
      }
      note(party[id].name + ' · ' + lines[id][(w.day + w.pos) % 2])
    }
    if (describe(w).actions.length) visit(msg)
    else if (roadside(w)) stopOnRoad()
  }
  function stopOnRoad() {
    const [title, line, a, b] = roadside(w)
    const disabled = roadBlocked(w)
    const box = sheet(
      title,
      '<p>' +
        line +
        '</p><button id="take87" ' +
        (disabled ? 'disabled' : '') +
        '>' +
        a +
        '</button><button id="pass87">' +
        b +
        '</button>',
    )
    for (const [sel, id] of [
      ['#take87', 'story-a'],
      ['#pass87', 'story-b'],
    ])
      box.querySelector(sel).onclick = () => {
        const result = act(w, id)
        save()
        box.close()
        render()
        note(result)
      }
  }
  function visit(arrival = '') {
    const site = w.cells[w.pos].site
    const person = speaker(w, site?.key)
    if (person)
      sound.cue(['maelle', 'merchant', 'maelle', 'traveller'][person[0]])
    else if (site?.kind === 'mill') sound.cue('merchant')
    else if (site?.key === 'cart' || site?.kind === 'camp')
      sound.cue('traveller')
    const d = describe(w)
    const quote = d.text.match(/^« (.+?) » — ([^·]+)(.*)$/)
    const intro =
      w.saga?.wins.king && site?.key === 'king'
        ? plate(5, 'Avant Janus') +
          '<p>Dernière halte. Après ce duel, tu ne pourras plus retourner en ville.</p>' +
          evidence(w)
        : w.saga && site?.key === 'home' && !w.tale
          ? plate(0, 'Maëlle · Le bol de trop') +
            '<p>« Ce bol bleu… Je l’ai offert à ta sœur. Pourquoi son nom a-t-il disparu du guet ? Orme réparait la cloche cette nuit. Ysée a vu ses ravisseurs près de la malle. »</p>'
          : person
            ? panel(
                w,
                person,
                quote?.[3]?.replace(/^· /, '') || '',
                opts.reduced,
              )
            : quote
              ? '<blockquote class="speech86"><strong>' +
                quote[2].trim() +
                '</strong>' +
                quote[1] +
                '</blockquote>' +
                (quote[3] ? '<p>' + quote[3].replace(/^· /, '') + '</p>' : '')
              : '<p>' + d.text + '</p>'
    const box = sheet(
      d.title,
      intro +
        (typeof arrival === 'string' && arrival
          ? '<small>' + arrival + '</small>'
          : '') +
        '<p>' +
        w.hp +
        '/' +
        stats(w).max +
        ' PV · ' +
        w.gold +
        ' or</p>' +
        d.actions
          .map((a) =>
            ['story-armor', 'story-weapon'].includes(a.id)
              ? {
                  ...a,
                  label: a.label.replace(
                    'sur la pièce portée',
                    '· ' + items[w.equipped[a.id.slice(6)]].name,
                  ),
                }
              : a,
          )
          .map(
            (a, i) =>
              '<button data-visit="' +
              a.id +
              '" ' +
              (a.disabled ? 'disabled' : '') +
              ' class="' +
              (i ? '' : 'primary') +
              '">' +
              (a.id.startsWith('story-')
                ? a.label
                    .split(' · ')
                    .map((part, i) =>
                      i === 0 ? part : (i === 1 ? '<small>' : ' · ') + part,
                    )
                    .join('') + (a.label.includes(' · ') ? '</small>' : '')
                : a.label) +
              '</button>',
          )
          .join(''),
    )
    if (w.k97 && !w.surface && ['village', 'shrine'].includes(site?.kind)) {
      const btn = document.createElement('button')
      btn.id = 'shop98'
      btn.textContent =
        site.kind === 'village'
          ? 'Marchand de runes · 7 or'
          : 'Runes · offrande et amélioration'
      btn.onclick = () =>
        jewelBox(
          w,
          () => {
            save()
            render()
          },
          () => $('#astro97').click(),
        )
      box.append(btn)
    }
    if (forgeOpen(w)) {
      const smith = document.createElement('button')
      smith.textContent = 'Forge et recyclage · ' + (w.metal || 0) + ' métal'
      smith.onclick = () => bag(true)
      box.querySelector('[data-visit]').before(smith)
    }
    const stock = box.querySelectorAll('[data-visit^="buy"]')
    if (stock.length) {
      const shop = document.createElement('details')
      shop.className = 'shop87'
      shop.innerHTML =
        '<summary>Échoppe · ' + stock.length + ' articles</summary>'
      stock[0].before(shop)
      shop.append(...stock)
    }
    box.querySelectorAll('[data-visit]').forEach(
      (b) =>
        (b.onclick = () => {
          if (b.dataset.visit === 'coach') {
            const fare = act(w, 'coach')
            if (fare) {
              box.close()
              reset()
              save()
              sound.play('move')
              note(fare)
            }
            return
          }
          if (b.dataset.visit === 'tour11')
            return explore11(
              w,
              opts,
              sound,
              () => {
                save()
                render()
              },
              visit,
            )
          if (b.dataset.visit === 'scene10')
            return dialogue10(
              w,
              (n) => {
                const msg = act(w, 'choose10-' + n)
                save()
                box.close()
                render()
                sound.play('card')
                note(msg)
              },
              visit,
            )
          const before = w.bag.slice()
          let msg = act(w, b.dataset.visit)
          survey(w)
          if (w.k97 && w.tale?.end && !w.k97.claimed.includes('orme'))
            msg += ' · ' + gift(w, 0, 'orme')
          if (w.k97) {
            if (b.dataset.visit === 'open' && w.bag.length > before.length) {
              grow(w, 'chest' + w.pos, 10)
              msg += findTile(w, 0)
                ? ' · Astrolabe · nouvelle dalle dans la réserve'
                : ' · Astrolabe · +1 cuivre'
            }
            if (msg && b.dataset.visit.startsWith('story-') && !w.fight)
              grow(w, b.dataset.visit, 15)
          }
          if (
            b.dataset.visit.startsWith('link10-') ||
            ['up', 'down', 'story-tunnel'].includes(b.dataset.visit)
          ) {
            reset()
            delete w.trip76
          }
          save()
          box.close()
          render()
          if (
            b.dataset.visit.startsWith('link10-') ||
            ['up', 'down', 'story-tunnel'].includes(b.dataset.visit)
          )
            map.center()
          if (w.fight) return encounter()
          map.action('interact')
          sound.play('tap')
          const item = w.bag.find((id) => !before.includes(id))
          if (
            item != null &&
            (b.dataset.visit === 'open' || b.dataset.visit.startsWith('story-'))
          ) {
            const m = items[item],
              on = w.equipped[slot98(w, item, m.slot)] === item
            const reward = sheet(
              'Butin',
              '<section class="prize87 ' +
                (opts.reduced ? 'still' : '') +
                '">' +
                badge(m, w) +
                '<h3>' +
                m.name +
                '</h3><p>' +
                msg +
                '</p>' +
                (on ? '' : compare(w, item)) +
                '</section>' +
                (!on
                  ? '<button id="put87">Équiper à la place de ' +
                    items[w.equipped[slot98(w, item, m.slot)]].name +
                    '</button>'
                  : '') +
                '<button class="primary" id="continue87">' +
                (speaker(w, site.key) && describe(w).actions.length
                  ? 'Poursuivre la rencontre'
                  : 'Continuer') +
                '</button>',
            )
            if (!on)
              reward.querySelector('#put87').onclick = () => {
                const result = equip(w, item)
                save()
                render()
                reward.close()
                note(result)
              }
            reward.querySelector('#continue87').onclick = () => {
              reward.close()
              if (speaker(w, site.key) && describe(w).actions.length) visit()
            }
            sound.play('card')
            return
          }
          note(msg)
          if (b.dataset.visit === 'story-start') track(objective(w).goal)
          if (
            [
              'story-arms',
              'story-scout',
              'story-guard',
              'story-shelter',
              'story-alone',
            ].includes(b.dataset.visit)
          )
            track(objective(w).goal)
        }),
    )
  }
  function journal() {
    const box = sheet(
      w.saga && !w.surface ? 'Le carnet de Lise' : 'Journal de route',
      (w.saga && !w.surface ? journal10(w) + wayJournal(w) + record11(w) : '') +
        standing(w) +
        (w.hoard
          ? '<p>Galerie du passeur · Barque ↔ Frêne creux · 2 h</p>'
          : '') +
        (active(w) ? '<p>Allié · ' + party[active(w)].name + '</p>' : '') +
        (!w.surface && !w.depths?.cells[6].site.done
          ? '<button data-goal="' +
            w.cells.find((c) => c.site?.key === 'home').id +
            '">La prison de verre<small>Donjon sous Brumelande · Voir le chemin</small></button>'
          : '') +
        quests(w)
          .filter(
            (q) =>
              w.surface ||
              (!q.main10 && (q.done || q.title !== 'La prison de verre')),
          )
          .map(
            (q, i) =>
              (i === 6 && !w.surface ? '<h3>Quêtes annexes</h3>' : '') +
              (q.done
                ? '<p>✓ ' + q.title + '</p>'
                : '<button data-goal="' +
                  q.goal +
                  '">' +
                  q.title +
                  '<small>' +
                  q.text +
                  ' ' +
                  direction(w, q.goal) +
                  '</small></button>'),
          )
          .join(''),
    )
    box.querySelectorAll('[data-goal]').forEach(
      (b) =>
        (b.onclick = () => {
          box.close()
          track(+b.dataset.goal)
        }),
    )
  }
  function compare(w, id) {
    const current = stats(w),
      out = stats({
        ...w,
        equipped: { ...w.equipped, [slot98(w, id, items[id].slot)]: id },
      })
    const changes = [
      ['attack', 'Attaque'],
      ['guard', 'Garde'],
      ['max', 'PV max.'],
    ]
      .filter(([key]) => current[key] !== out[key])
      .map(([key, title]) => title + ' ' + current[key] + ' → ' + out[key])
    return changes.length
      ? '<small class="diff87">' + changes.join(' · ') + '</small>'
      : ''
  }
  function bag(forge = false) {
    bag89(w, profile, save, sound, render, forge)
  }
  $('#leave72').onclick = () => exit(leave)
  $('#track72').onclick = () => track(goal)
  $('#quests72').onclick = journal
  $('#bag72').onclick = () => bag()
  function camp() {
    const max = stats(w).max
    const { gain, hours } = recover(w, max)
    const c = w.cells[w.pos]
    const button = (key, title, desc) =>
      '<button data-camp="' +
      key +
      '">' +
      title +
      '<small>' +
      desc +
      '</small></button>'
    const next = structuredClone(w)
    if (remaining(w)) activity(next)
    const box = sheet(
      'Halte · ' + clock(w),
      '<small>' +
        sky(w).weather +
        (w.surface
          ? ''
          : ' · Demain à l’aube · ' +
            sky({ ...w, day: w.day + 1, spent: 0, overtime: false }).weather) +
        '</small>' +
        '<p>' +
        remaining(w) +
        ' h disponibles · ' +
        supplies(w) +
        '/' +
        capacity(w) +
        ' provisions<br>Caravane à ' +
        (caravan(w) === 'east' ? 'Rochebrune' : 'Brumelande') +
        ' · 1 or la provision</p>' +
        button(
          'sleep',
          supplies(w) ? 'Bivouac · −1 provision' : 'Dormir sans provisions',
          'Demain à 6 h · ' + hours + ' h de marche · +' + gain + ' PV',
        ) +
        (c.site?.kind === 'village'
          ? button(
              'visit',
              'Entrer au village',
              'Ravitaillement et auberge · ' + w.gold + ' or en poche',
            )
          : '') +
        (!w.overtime && remaining(w) <= 2
          ? button(
              'night',
              'Prolonger de 4 h',
              '−1 PV par heure supplémentaire · ennemis fortifiés',
            )
          : '') +
        (remaining(w)
          ? button(
              'wait',
              'Attendre · 1 h',
              next.fight
                ? 'Combat contre ' + next.fight.name + ' · +1 h'
                : 'Laisser passer une patrouille',
            ) +
            (!w.surface && !c.searched
              ? button(
                  'search',
                  'Fouiller · 1 h',
                  next.fight
                    ? 'Interception · combat +1 h'
                    : 'Vue sur 3 cases' +
                        (land(c) === 'marsh' || c.site?.kind === 'ruin'
                          ? ' · provision si place'
                          : ' '),
                )
              : '')
          : ''),
    )
    campfire(
      box,
      w,
      profile,
      opts,
      sound,
      () => {
        save()
        render()
      },
      (msg) => {
        save()
        render()
        map.framePath(planned)
        note(msg)
      },
    )
    box.querySelectorAll('[data-camp]').forEach(
      (b) =>
        (b.onclick = () => {
          box.close()
          const key = b.dataset.camp
          if (key === 'visit') return visit()
          const msg =
            key === 'sleep'
              ? sleep(w, stats(w).max)
              : key === 'night'
                ? extend(w)
                  ? 'Marche nocturne autorisée'
                  : ''
                : activity(w, key === 'search')
          save()
          render()
          map.framePath(planned)
          if (!w.fight) map.action(key === 'sleep' ? 'guard' : 'interact')
          if (w.fight) return encounter()
          note(msg)
        }),
    )
  }
  $('#team90').onclick = () => {
    if (!busy)
      team(w, sound, () => {
        save()
        render()
      })
  }
  $('#camp76').onclick = camp
  const rules =
    '<p><b>6 h au départ · 12 h par jour</b><br>1 h par case · 2 h en forêt · 3 h au col ou dans les marais. Attendre, fouiller et combattre prennent chacun 1 h. Les combats engagés se terminent même après le crépuscule.</p><p><b>Un trajet, une confirmation</b><br>Touchez une destination ou choisissez une quête. Rapide minimise les heures, Prudent contourne les circuits ennemis, Exploration privilégie la brume et les lieux découverts encore intacts. Une visite prévue en Exploration permet de fouiller le lieu, puis de reprendre le voyage. Avec + Étape, touchez un point de passage. La durée totale exclut les pauses et combats. Le tracé s’arrête au premier combat ou avant de manquer de temps.</p><p><b>Camp et provisions</b><br>Un bivouac coûte une provision et rend 25 % des PV, 37,5 % en forêt. Sans provisions, 10 % et 8 h de marche. Auberge pour 4 or, soins complets. La caravane alterne chaque matin entre les villages. Fouillez ruines et marais pour vous ravitailler.</p><p><b>À la nuit tombée</b><br>Prolongez de 4 h depuis le camp. Chaque heure au-delà du budget coûte 1 PV, sans perdre le dernier. Les ennemis débutent avec 3 de protection. De jour, les sentinelles et les combats de pont donnent 4 de protection à l’adversaire. La forêt donne +1 à vos attaques, les marais +2 à vos gardes.</p><p>Les points orange annoncent le prochain mouvement dans l’heure. Les patrouilles bougent toutes les 2 h, sauf la garde nocturne qui attend la nuit. Le col révèle 5 cases, la prairie 3. Traversez les rivières par les ponts.</p>'
  $('#rules75').onclick = () => sheet('Déplacements', rules)
  if (w.k97) {
    const button = $('#rules75')
    button.id = 'astro97'
    button.textContent = 'Astrolabe'
    button.onclick = () =>
      smith(w, () => {
        save()
        render()
      })
  }
  $('#guide72').onclick = () => {
    sheet(
      w.surface ? 'La prison de verre' : 'Les Marches',
      (w.surface
        ? '<p>La clé ouvre une seule serrure. Décidez du sort des mineurs puis affrontez le Prévôt. L’escalier permet de repartir à tout moment. ' +
          (w.k97
            ? 'Une défaite met fin à cette vie.'
            : 'En cas de défaite, vos choix sont conservés.') +
          '</p>'
        : '<p>À Brumelande, choisissez Explorer pour rencontrer Maëlle et descendre dans la prison. Les rencontres de route peuvent interrompre le trajet une fois par jour. Touchez Marche pour changer de vitesse, Arrêter pour finir le pas en cours, puis Reprendre pour continuer. Les mouvements réduits rendent la marche instantanée. Après une première visite à Rochebrune, la diligence relie les villages en 2 h pour 4 or. Lumière et météo changent sans modifier les coûts.</p><p>Le journal affiche votre réputation. Après le retour d’Orme, améliorez votre équipement à la forge. ' +
          (w.k97 ? 'Les runes se changent dans Astrolabe → Runes.' : '') +
          ' La vente retire son amélioration. Un cadeau déjà obtenu rapporte sa valeur de revente.</p>') +
        rules +
        '<p>Faites glisser la carte pour explorer. Pincez pour zoomer. Les villages permettent de récupérer vos PV et de vendre votre butin. Équipez-le dans le sac.</p><p>Combattez avec votre roue active et vos sorts. Retrouvez les trois ' +
        (w.saga ? 'preuves du carnet' : 'sceaux') +
        ' pour défier Janus. Votre progression est enregistrée automatiquement.</p><button id="again72">Nouvelle aventure</button>',
    )
    $('#again72').onclick = () => {
      sheet(
        'Repartir à zéro ?',
        w.k97
          ? '<p>Retraite · +' +
              remembrance(w, 'Retraite') +
              ' XP de profil (20 %). Les runes de voyage, les dalles trouvées et les améliorations disparaîtront.</p><button id="yes72">Terminer cette vie</button>'
          : '<p>Vous perdrez votre équipement et vos quêtes des Marches. Votre collection et vos autres modes seront conservés.</p><button id="yes72">Effacer les Marches et repartir</button>',
      )
      $('#yes72').onclick = () => exit(restart)
    }
  }
  root
    .querySelectorAll('.lens72 button')
    .forEach(
      (b, i) =>
        (b.onclick = [
          () => map.zoom(1),
          () => map.zoom(-1),
          () => map.rotate(1),
          reset,
        ][i]),
    )
  render()
  if (planned.length) map.framePath(planned)
  if (w.road12?.pending) crossroads()
}
