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
  startTrip,
  score,
  charms,
} from './expedition.js'
const $ = (q) => document.querySelector(q)
const list = (q, f) => document.querySelectorAll(q).forEach(f)
const numerals = ['I', 'II', 'III', 'IV', 'V']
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
  pact: 'Sacrifiez 5 PV pour 3 braises et la troisième relique jusqu’à Janus inclus.',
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
function stamps(n) {
  return (
    '<div class="stamps">' +
    numerals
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
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]
  const sets = [
    ...data.sets,
    ...wheels.map((ids, i) => ({ ids, name: wheelNames[i] })),
  ]
  let index = data.index
  let t = data.trip || startTrip(sets[index].ids, data.gear, seed)
  let n = t.trail.length
  let site = forks[n]?.[0],
    act = { kind: n ? '' : 'march' }
  function header() {
    return `<header><button id="leave" aria-label="Retour au menu">‹</button><b>Les cinq sceaux</b><button id="abandon">${data.trip ? 'Quitter' : 'Guide'}</button></header>`
  }
  function headEvents() {
    $('#leave').onclick = leave
    $('#abandon').onclick = () => {
      if (!data.trip)
        return modal(
          'Les cinq sceaux',
          '<p>Vainquez cinq rencontres avec une réserve commune de vie. Chaque victoire rapporte deux braises, quatre pour une élite. Choisissez une halte entre les combats.</p><p>Vos deux reliques se rechargent à chaque rencontre. Les pouvoirs de forge suivent la carte, même sous un ennemi. Les dépenses et la roue de voyage disparaissent à la fin de la partie.</p><p>La progression se sauvegarde automatiquement. Revenez au menu pour faire une pause.</p>',
        )
      modal(
        'Abandonner le voyage ?',
        '<p>Votre progression dans ces cinq combats sera perdue. Vos roues enregistrées resteront intactes.</p><button id="quitTrip">Abandonner</button>',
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
    const q = service(t, act)
    const block = sites[site]
    root.innerHTML =
      header() +
      stamps(n) +
      `
 <div class="roadBody">
 <div class="roadStats"><span>♥ ${(q || t).hp} / ${(q || t).max} PV</span><span>◆ ${(q || t).embers} braises</span>${t.trail.length ? `<small>+${t.trail.at(-1).gain} gagnées</small>` : ''}</div>
 <div class="routes">${forks[n].map((k) => `<button class="place" data-site="${k}" aria-pressed="${site === k}" style="${landscape(sites[k].zone)}"><small>${sites[k].elite ? 'Élite · 4 braises' : k === 'janus' ? 'Boss final' : 'Combat ' + (n + 1) + ' / 5'}</small><b>${sites[k].name}</b></button>`).join('')}</div>
 <h3>${block.goal} · ${block.limit} tours</h3><p>${block.rule}</p>
 ${
   !n
     ? `<label class="travelSet">Roue de départ<select id="travelSet"></select></label>
 <div class="pack">${strip(t)}</div>
 <div class="travelGear">${t.gear.map((k) => '<div>' + jewel(k) + '</div>').join('')}</div>
 <p>Gardez vos PV entre les combats. Dépensez vos braises à la forge. Votre roue d’origine reste intacte.</p>`
     : `<h3>Choisissez une halte</h3>
 ${n === 4 ? '<p>Après cette halte, chaque braise restante soigne 1 PV avant Janus, dans la limite de vos PV max.</p>' : ''}
 <div class="services">${paths(t)
   .map(
     (k) =>
       `<button data-kind="${k}" aria-pressed="${k === act.kind}" ${prices[k] > t.embers || (k === 'forge' && !t.ids.some((_, a) => service(t, { kind: k, a }))) || t.charm === k || (k === 'pact' && t.hp <= 5) ? 'disabled' : ''}>${labels[k]}<small>${k === t.charm ? 'Équipé' : prices[k] ? '◆ ' + prices[k] : k === 'pact' ? '−5 PV' : k === 'rest' ? (t.hp === t.max ? '+3 PV max' : '+10 PV') : 'Gratuit'}</small></button>`,
   )
   .join('')}</div>
 <p id="choice">${q ? summary() : 'Une seule halte avant le combat. Validez en partant.'}</p>
 <div class="pack">${strip(q || t)}</div>`
 }
 ${(q || t).charm ? `<p>Relique passive · ${charms[(q || t).charm]}</p>` : ''}
 </div>
 <div class="roadFoot"><button class="primary" id="depart" ${q ? '' : 'disabled'}>${n ? 'Partir' : 'Commencer'} · ${numerals[n]} / V</button></div>`
    headEvents()
    if (!n) {
      sets.forEach((s, i) =>
        $('#travelSet').add(
          new Option((i < 3 ? 'Roue ' + (i + 1) + ' · ' : '') + s.name, i),
        ),
      )
      $('#travelSet').value = index
      $('#travelSet').onchange = (e) => {
        index = +e.target.value
        t = startTrip(sets[index].ids, data.gear, seed)
        render()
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
        : 'Sanctuaire · récupérez jusqu’à 10 PV.'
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
    root.innerHTML = `<div class="roadBody finish"><small>Les cinq sceaux</small><h2>${won ? 'Janus est tombé' : 'Voyage interrompu'}</h2>
 ${stamps(t.trail.filter((s) => s.won).length)}
 ${won ? `<div class="treasure"></div><h3>Armure du soleil</h3><p>Ornement débloqué · sans bonus de combat</p><button id="wear">${data.opts.look?.armor === 3 ? 'Reprendre l’armure d’acier' : 'Équiper l’armure'}</button>` : ''}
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
