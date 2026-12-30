import { equipment } from './lab.js'
import { runes } from './runes.js'
import { eliteText } from './valor.js'
import { adapt, recap, challengeChoice } from './chronicle.js'
import { landmarks, visit } from './detours.js'
import { roster } from './instinct.js'
import { heroes } from './magic.js'
import { deadline } from './expedition.js'
import { enchant, initBook } from './hand.js'
import { ascentRules, availableRank } from './ascend.js'
import { regions } from './roads.js'
import {
  scrollMap,
  atlas,
  treasure,
  relics,
  detourPanel,
} from './cartography.js'
import { claim, nextSeed } from './roads.js'
import { cards, wheels, wheelNames } from './engine.js'
import { art, sign, modal, detail } from './cards.js'
import { jewel } from './tactics.js'
import {
  sites,
  forks,
  prices,
  paths,
  service,
  offers,
  embark,
  voyage,
  score,
  charms,
} from './expedition.js'
const $ = (q) => document.querySelector(q)
const list = (q, f) => document.querySelectorAll(q).forEach(f)
const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']
const labels = {
  forge: 'Forge',
  swap: 'Échange',
  rest: 'Sanctuaire',
  market: 'Marchand',
  fang: charms.fang,
  spring: charms.spring,
  pact: 'Pacte du sang',
}
const descriptions = {
  forge:
    'Choisissez une dalle. +3 à sa valeur principale jusqu’à la fin du voyage, pour les deux camps.',
  swap: 'Touchez deux cartes pour échanger leurs places sur la roue de voyage.',
  market:
    'Choisissez une offre puis la dalle à remplacer. Les cartes forgées sont conservées.',
  fang: 'Volez 2 PV après chaque attaque qui blesse la cible principale.',
  spring: 'Commencez chaque combat avec 3 points de manœuvre au lieu de 2.',
  pact: 'Sacrifiez 5 PV pour 3 braises et la troisième relique jusqu’au boss inclus.',
}
export const landscape = (z) =>
  '--cx:' + (z % 3) * 50 + '%;--cy:' + (z > 2 ? 100 : 0) + '%'
function strip(q) {
  return q.ids
    .map(
      (id, i) =>
        `<button data-look="${i}" aria-label="${cards[id].name}">${art(id)}${sign(id, q)}</button>`,
    )
    .join('')
}
function stamps(n, total = 5) {
  return (
    '<div class="stamps">' +
    numerals
      .slice(0, total)
      .map(
        (v, i) =>
          `<span class="${i === n ? 'on' : i < n ? 'taken' : ''}">${i < n ? '✓' : v}</span>`,
      )
      .join('') +
    '</div>'
  )
}
export function camp(data, go, leave, save, sound) {
  const root = $('#road')
  root.classList.toggle('still', !!data.opts.reduced)
  if (!data.trip && data.pendingSeed == null) {
    data.pendingSeed = nextSeed(
      crypto.getRandomValues(new Uint32Array(1))[0],
      data.lastMap,
    )
    save()
  }
  const seed = data.pendingSeed
  const sets = [
    ...data.sets,
    ...wheels.map((ids, i) => ({ ids, name: wheelNames[i] })),
  ]
  const usable = (s) => s.ids.every((id) => data.profile.owned.includes(id))
  const p = initBook(data.profile)
  const unlocked = availableRank(p)
  const prefs = data.journeyPrefs || {
    index: data.index,
    long: false,
    ascent: 0,
    oath: false,
  }
  prefs.ascent = Math.min(unlocked, prefs.ascent)
  let index = sets[prefs.index] && usable(sets[prefs.index]) ? prefs.index : 3
  function newGame() {
    const t = voyage(
      sets[index].ids,
      data.gear,
      seed,
      prefs.oath,
      prefs.long,
      prefs.ascent,
    )
    t.build = {
      tactics: true,
      hero: p.hero,
      deck: p.deck.slice(),
      runeLevels: p.runeLevels?.slice(),
      runeId: p.runeId,
      secondRune: p.secondRune,
      convergence: true,
      cardLevels: p.cardLevels?.slice(),
      holo: p.holo?.slice(),
    }
    adapt(t, p, prefs.challenge)
    if (p.hero === 1) {
      t.hp -= 4
      t.max -= 4
    }
    return t
  }
  let t = data.trip || newGame()
  const total = () => t.map?.length || 5
  const title = () => (total() === 10 ? 'La traversée' : 'Les cinq sceaux')
  const ascInfo = () =>
    modal(
      'Ascension ' + (t.ascent || 0),
      '<p>Chaque victoire au plus haut rang ouvert débloque la difficulté suivante. Les effets se cumulent. Chaque rang ajoute 2 XP par victoire à partir de la deuxième étape.</p>' +
        ascentRules
          .map(
            (a, i) =>
              '<p class="rankRule ' +
              (i < t.ascent ? 'activeRule' : '') +
              '">' +
              (i + 1) +
              ' · ' +
              a +
              '</p>',
          )
          .join(''),
    )
  function prepareMenu() {
    return `<div class="expedModes"><label><input id="longVoyage" type="checkbox" ${prefs.long ? 'checked' : ''}><span>Traversée<small>10 combats · 5 détours</small></span></label>
   <select aria-label="Difficulté" id="ascent">${Array.from({ length: unlocked + 1 }, (_, i) => '<option value="' + i + '" ' + (i === t.ascent ? 'selected' : '') + '>' + (i ? 'Ascension ' + i : 'Classique') + '</option>').join('')}</select>
   <button id="ascInfo" aria-label="Règles des ascensions">?</button></div>
   ${challengeChoice(t)}
   ${t.ascent ? '<p class="rankTip">' + ascentRules[t.ascent - 1] + '</p>' : ''}`
  }
  let n = t.trail.length
  let site = (t.map || forks)[n]?.[0],
    act = { kind: n ? '' : 'march' }
  function header() {
    return `<header><button id="leave" aria-label="Retour au menu">‹</button>${t.odyssey && !t.prize ? '<button id="greatMap" aria-label="Carte du voyage">' + title() + ' ⤢</button>' : '<b>' + title() + '</b>'}<button id="abandon">${data.trip ? 'Quitter' : 'Guide'}</button></header>`
  }
  function headEvents() {
    $('#leave').onclick = leave
    if ($('#greatMap'))
      $('#greatMap').onclick = () => {
        const dialog = modal('Carte du voyage', scrollMap(t, site), 'worldMap')
        const map = dialog.querySelector('.scrollMap')
        const here = dialog.querySelector('[aria-current=step]')
        if (here)
          map.scrollTop = Math.max(0, here.offsetTop - map.clientHeight * 0.35)
        for (const pin of dialog.querySelectorAll('[data-route]')) {
          pin.onclick = () => {
            site = pin.dataset.route
            dialog.close()
            render()
            $('#road .routes').scrollIntoView({ block: 'nearest' })
          }
        }
      }
    $('#abandon').onclick = () => {
      if (!data.trip)
        return modal(
          title(),
          '<p>Partagez vos PV entre cinq combats ou partez pour la traversée des six royaumes. Les deux boss de cette traversée attendent aux étapes 5 et 10. Touchez le titre pour déplier la carte. Avant le cinquième combat, l’autel ouvre Orion ou un autre passage. Le combat 4 mène à Bront par la route élite, à Vesper sinon. Les cinq médaillons turquoise sont des détours facultatifs. Touchez-les après le butin pour faire votre choix avant la halte. Chaque victoire rapporte deux braises, quatre pour une élite. Choisissez une halte entre les combats.</p><p>Vos deux reliques se rechargent à chaque rencontre. Les pouvoirs de forge suivent la carte, même sous un ennemi. Les dépenses et la roue de voyage disparaissent à la fin de la partie.</p><p>La progression se sauvegarde automatiquement. Revenez au menu pour faire une pause.</p>',
        )
      modal(
        'Abandonner le voyage ?',
        '<p>Votre progression dans ce voyage sera perdue. Vos roues enregistrées resteront intactes.</p><button id="quitTrip">Abandonner</button>',
      )
      $('#quitTrip').onclick = () => {
        data.trip = null
        save()
        leave()
      }
    }
  }
  function render() {
    if (t.phase === 'lost' || t.phase === 'won') return end()
    if (t.prize) {
      root.innerHTML = header() + treasure(t)
      headEvents()
      list(
        '[data-gift]',
        (el) =>
          (el.onclick = () => {
            const next = claim(t, el.dataset.gift)
            if (!next) return
            t = data.trip = next
            save()
            sound.accent('align')
            render()
          }),
      )
      return
    }
    const scroll = $('#road .roadBody')?.scrollTop || 0
    const q = service(t, act)
    const block = sites[site]
    root.innerHTML =
      header() +
      (t.map ? atlas(t, site) : stamps(n)) +
      `
 <div class="roadBody">
 ${!n ? prepareMenu() : t.ascent ? '<button id="ascInfo" class="rankInfo">Ascension ' + t.ascent + ' · Règles ›</button>' : ''}
 <div class="roadStats"><span>♥ ${(q || t).hp} / ${(q || t).max} PV</span><span>◆ ${(q || t).embers} braises</span>${t.trail.length ? `<small>+${t.trail.at(-1).gain} gagnées</small>` : ''}</div>
 ${t.pledge && n <= t.pledge.due ? '<p class="pledge">' + t.pledge.title + ' · ' + (t.pledge.paid ? 'Promesse tenue, +5 braises' : 'Encore ' + (t.pledge.due - n) + ' victoire(s) pour 5 braises') + '</p>' : ''}
 ${detourPanel(t)}
 <div class="routes">${(t.map || forks)[n].map((k) => `<button class="place" data-site="${k}" aria-pressed="${site === k}" style="${landscape(sites[k].zone)}"><small>${sites[k].secret ? 'Boss secret' : sites[k].elite ? 'Élite · 4 braises' : sites[k].foes === 3 ? (n === total() - 1 ? 'Boss final' : 'Boss du passage') : regions[sites[k].zone]}</small><b>${sites[k].name}</b></button>`).join('')}</div>
 <h3>${block.goal} · ${deadline(block, t.ascent)} tours</h3><p>${t.instinct && roster(site) ? '<b>' + roster(site).join(' · ') + '</b><br>' : ''}${block.rule}</p>
 ${block.elite && t.odyssey ? '<p class="pledge">' + eliteText(t, site) + '</p>' : ''}
 ${n === 3 && t.odyssey && total() === 10 ? '<p class="pledge">À l’autel, ce chemin ouvre ' + (block.elite ? 'Bront' : 'Vesper') + ' pour 2 braises.</p>' : ''}
 ${
   !n
     ? `<label class="travelSet">Roue de départ<select id="travelSet"></select></label>
 <div class="pack">${strip(t)}</div>
 <p>Runes · ${[runes[p.runeId]?.name, runes[p.secondRune]?.name].filter(Boolean).join(' + ') || 'Aucune'}</p><button id="prepBook">${heroes[p.hero].name} · Grimoire ›</button>
 <label class="oath"><input type="checkbox" id="oath" ${t.oath ? 'checked' : ''}><span>Serment des cendres<small>${p.hero === 1 ? 16 : 20} PV au départ · +20 ambre au boss final</small></span></label>
 <div class="travelGear">${t.gear.map((k) => '<div>' + jewel(k) + '</div>').join('')}</div>
 <p>Les cartes de votre collection sont disponibles en expédition. Touchez un lieu de la carte pour étudier le parcours.</p>`
     : `<h3>Choisissez une halte</h3>
 ${t.adaptive && t.rating >= 2 ? '<p>Défi · premier ennemi +3 garde au départ. Victoire +2 ambre.</p>' : ''}
 ${n === total() - 1 ? '<p>Après cette halte, chaque braise restante soigne 1 PV avant le boss, dans la limite de vos PV max.</p>' : ''}
 <div class="services">${paths(t)
   .map(
     (k) =>
       `<button data-kind="${k}" aria-pressed="${k === act.kind}" ${prices[k] > t.embers || (k === 'forge' && !t.ids.some((_, a) => service(t, { kind: k, a }))) || t.charm === k || (k === 'pact' && t.hp <= 5) ? 'disabled' : ''}>${labels[k]}<small>${k === t.charm ? 'Équipé' : prices[k] ? '◆ ' + prices[k] : k === 'pact' ? '−5 PV' : k === 'rest' ? (t.hp === t.max ? '+3 PV max' : t.ascent >= 4 ? '+6 PV' : '+10 PV') : 'Gratuit'}</small></button>`,
   )
   .join('')}</div>
 <p id="choice">${q ? summary() : 'Une seule halte avant le combat. Validez en partant.'}</p>
 <div class="pack">${strip(q || t)}</div>`
 }
 ${t.passives?.length ? '<details><summary>Reliques du voyage · ' + t.passives.length + '</summary>' + relics(t.passives) + '</details>' : ''}
 ${(q || t).charm ? `<p>Relique passive · ${charms[(q || t).charm]}</p>` : ''}
 </div>
 <div class="roadFoot"><button class="primary" id="depart" ${q ? '' : 'disabled'}>${n ? 'Partir' : 'Commencer'} · ${numerals[n]} / ${numerals[total() - 1]}</button></div>`
    headEvents()
    $('#road .roadBody').scrollTop = scroll
    if ($('#ascInfo')) $('#ascInfo').onclick = ascInfo
    const track = $('#road .atlasTrack')
    if (track)
      track.scrollLeft =
        (track.querySelector('[data-stop].chosen:not(.done)')?.offsetLeft ||
          0) -
        track.clientWidth / 2
    list(
      '[data-detour]',
      (el) =>
        (el.onclick = () => {
          const a = landmarks(t).find(
            (v) => v.step === Number(el.dataset.detour),
          )
          if (a.step === n && $('#detour')) {
            $('#detour').open = true
            $('#detour').scrollIntoView({ block: 'start' })
          } else
            modal(
              a.name,
              '<p>Après le combat ' +
                a.step +
                ' · ' +
                (a.done?.label || a.hint || 'Le mystère sera levé sur place.') +
                '</p>',
            )
        }),
    )
    list(
      '[data-visit]',
      (el) =>
        (el.onclick = () => {
          const next = visit(t, n, el.dataset.visit)
          if (!next) return
          if (next.map[n].length > t.map[n].length) site = next.map[n].at(-1)
          t = data.trip = next
          $('#road .roadBody').scrollTop = 0
          act = { kind: '' }
          save()
          sound.accent('align')
          render()
        }),
    )
    list(
      '[data-stop]',
      (el) =>
        (el.onclick = () => {
          const k = el.dataset.stop
          if (t.map[n].includes(k)) {
            site = k
            render()
            return
          }
          const a = sites[k]
          modal(
            a.name,
            '<p>' +
              a.goal +
              ' · ' +
              deadline(a, t.ascent) +
              ' tours</p><p>' +
              a.rule +
              (a.elite && t.odyssey ? ' · ' + eliteText(t, k) : '') +
              '</p>',
          )
        }),
    )
    if (!n) {
      const configure = () => {
        if ($('#challengeMode')) prefs.challenge = $('#challengeMode').checked
        prefs.long = $('#longVoyage').checked
        prefs.oath = $('#oath').checked
        prefs.ascent = Number($('#ascent').value)
        prefs.index = index
        data.journeyPrefs = prefs
        save()
        t = newGame()
        site = t.map[0][0]
        render()
      }
      if ($('#challengeMode')) $('#challengeMode').onchange = configure
      $('#oath').onchange =
        $('#longVoyage').onchange =
        $('#ascent').onchange =
          configure
      sets.forEach((s, i) =>
        $('#travelSet').add(
          new Option((i < 3 ? 'Roue ' + (i + 1) + ' · ' : '') + s.name, i),
        ),
      )
      sets.forEach((s, i) => {
        if (usable(s)) return
        const opt = $('#travelSet').options[i]
        opt.disabled = true
        opt.text += ' · cartes manquantes'
      })
      $('#travelSet').value = index
      $('#travelSet').onchange = (e) => {
        index = +e.target.value
        configure()
      }
    }
    list(
      '[data-site]',
      (el) =>
        (el.onclick = () => {
          site = el.dataset.site
          sound.play('tap')
          render()
        }),
    )
    list(
      '[data-look]',
      (el) =>
        (el.onclick = () => detail((q || t).ids[+el.dataset.look], q || t)),
    )
    list(
      '[data-kind]',
      (el) =>
        (el.onclick = () => {
          const kind = el.dataset.kind
          if (['market', 'swap', 'forge'].includes(kind)) return workshop(kind)
          act = { kind }
          render()
          sound.play('tap')
        }),
    )
    $('#depart').onclick = () => {
      const next = embark(t, site, act)
      if (!next) return
      if (!n) {
        data.lastMap = next.map
        delete data.pendingSeed
        delete data.journeyPrefs
      }
      if (next.build) enchant(next.fight.base, { profile: next.build })
      if (next.build?.runeLevels) {
        if (next.build.tactics) next.fight.base.tactics = true
        equipment(next.fight.base, next.build)
        if (['janus', 'vesper', 'bront'].includes(site))
          next.fight.base.splitMode = 'phase'
      }
      data.trip = next
      save()
      sound.accent(act.kind === 'forge' ? 'overload' : 'align')
      go()
    }
  }
  function summary() {
    const { kind, a, b } = act
    if (kind === 'forge')
      return cards[t.ids[a]].name + ' · +3 pour les deux camps'
    if (kind === 'market') return cards[t.ids[a]].name + ' → ' + cards[b].name
    if (kind === 'swap')
      return cards[t.ids[a]].name + ' ↔ ' + cards[t.ids[b]].name
    if (kind === 'rest')
      return t.max === t.hp
        ? 'Sanctuaire · +3 PV max et soin complet.'
        : 'Sanctuaire · récupérez jusqu’à ' + (t.ascent >= 4 ? 6 : 10) + ' PV.'
    return (
      descriptions[kind] +
      (kind in charms && t.charm ? ' Remplace ' + charms[t.charm] + '.' : '')
    )
  }
  function workshop(kind) {
    const op = { kind }
    const d = modal(labels[kind], '<div id="bench"></div>', 'forgePanel')
    const offer = offers(t)
    if (kind === 'market') op.b = offer[0]
    function draw() {
      const preview = service(t, op)
      const id = t.ids[op.a]
      $('#bench').innerHTML = `<p>${descriptions[kind]}</p>
 ${kind === 'market' ? `<div class="bids">${offer.map((i) => `<button data-bid="${i}" aria-pressed="${i === op.b}">${art(i)}${cards[i].name}</button>`).join('')}</div><p>${cards[op.b].desc}</p>` : ''}
 <div class="anvil">${t.ids
   .map((i, j) => {
     const angle = (Math.PI * j) / 4
     const locked =
       (kind !== 'swap' && t.marks.includes(i)) ||
       (kind === 'forge' &&
         !['attack', 'guard', 'heal'].includes(cards[i].kind))
     return `<button data-socket="${j}" aria-label="${cards[i].name}" ${locked ? 'disabled' : ''} aria-pressed="${op.a === j || (kind === 'swap' && op.b === j)}" style="left:${50 + 37 * Math.sin(angle)}%;top:${50 - 37 * Math.cos(angle)}%">${art(i)}${sign(i, t)}</button>`
   })
   .join('')}<strong>◆ ${prices[kind]}</strong></div>
 <p>${id == null ? 'Sélectionnez une carte.' : !preview ? (kind === 'swap' ? 'Sélectionnez la seconde carte.' : 'Gardez au moins deux attaques.') : cards[id].name + ' ' + sign(id, t) + ' → ' + cards[preview.ids[op.a]].name + ' ' + sign(preview.ids[op.a], preview)}</p>
 <button class="primary" id="temper" ${preview ? '' : 'disabled'}>Préparer · ${labels[kind]}</button>`
      list(
        '[data-bid]',
        (el) =>
          (el.onclick = () => {
            op.b = +el.dataset.bid
            draw()
          }),
      )
      list(
        '[data-socket]',
        (el) =>
          (el.onclick = () => {
            const i = +el.dataset.socket
            if (kind === 'swap' && op.a != null && op.b == null && i !== op.a)
              op.b = i
            else {
              op.a = i
              if (kind === 'swap') delete op.b
            }
            sound.play('tap')
            draw()
          }),
      )
      $('#temper').onclick = () => {
        if (preview) {
          act = op
          d.close()
          render()
          sound.accent('align')
        }
      }
    }
    draw()
  }
  function end() {
    const won = t.phase === 'won'
    root.innerHTML = `<div class="roadBody finish"><small>${title()} · ${t.ascent ? 'Ascension ' + t.ascent : 'Classique'}</small><h2>${won ? sites[t.site].name + ' est tombé' + (t.site === 'nox' ? 'e' : '') : 'Voyage interrompu'}</h2>
 ${stamps(t.trail.filter((s) => s.won).length, total())}
 ${recap(t, data)}
 ${won && t.ascent < 10 ? '<p>Ascension ' + (t.ascent + 1) + ' disponible</p>' : ''}
 ${won ? `<div class="treasure"></div><h3>Armure du soleil</h3><p>Ornement débloqué · sans bonus de combat</p><button id="wear">${data.opts.look?.armor === 3 ? 'Reprendre l’armure d’acier' : 'Équiper l’armure'}</button>` : ''}
 ${t.oath && won ? '<p>Serment tenu · +20 ambre</p>' : ''}
 <p>Niveau ${data.profile.level} · ${data.profile.packs} Ringpack(s) en réserve</p>
 <p>${score(t)} points · ${t.trail.reduce((s, v) => s + v.turn, 0)} tours · ${t.hp} PV</p>
 ${t.trail.map((r) => `<div class="entry"><span>${r.won ? '◆' : '×'} ${sites[r.site].name}</span><span>${r.turn} tours · ${r.hp} PV</span></div>`).join('')}
 <p>${data.travelBest ? 'Record · ' + data.travelBest + ' points' : ''}</p>
 </div><div class="roadFoot"><button id="homeTrip" class="primary">Retour au menu</button></div>`
    if (won)
      $('#wear').onclick = () => {
        data.opts.look =
          data.opts.look?.armor === 3 ? {} : { armor: 3, dye: 1, shield: 2 }
        save()
        end()
      }
    $('#homeTrip').onclick = () => {
      data.trip = null
      save()
      leave()
    }
  }
  render()
}
