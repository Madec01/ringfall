import { arts } from './valor.js'
import { recipeGrid } from './chronicle.js'
import { recipes } from './reactions.js'
import { manage } from './hand.js'
import { pairAllowed } from './magic.js'
import { traitText } from './instinct.js'
import { atlasArt, modal, ranks } from './cards.js'
import { flow, spells, heroes, bestiary, usable, familyOf } from './magic.js'
import { resolve, cards, maneuver } from './engine.js'
import { portrait } from './profilePortrait.js'

const $ = (q) => document.querySelector(q)
export const spellArt = (id) => atlasArt(spells[id].art)
export function inspect(id, actions = '', description) {
  const c = spells[id]
  return modal(
    '',
    `<section class="relic rank${c.rarity} incant">${spellArt(id)}<h2>${c.name}</h2><b>Sort · ${c.family} · ${ranks[c.rarity]}</b><p>${description || c.desc}</p><q>${c.quote}</q></section>${actions}`,
    'artwork',
  )
}
export function archive(data, save, leave, sound, inventory, tab = 0) {
  const p = data.profile,
    root = $('#library')
  let slot = null,
    remove = () => {}
  const bind = (a, f) =>
    root
      .querySelectorAll('[data-' + a + ']')
      .forEach((b) => (b.onclick = () => f(+b.dataset[a])))
  function draw() {
    remove()
    remove = () => {}
    root.innerHTML = `<header><button id="returnBook" aria-label="Retour">‹</button><b>${['Grimoire', 'Archétypes', 'Codex', 'Synergies'][tab]}</b><button id="bookHelp">?</button></header>
 <div class="libTabs">${['12 sorts', heroes[p.hero].name, 'Bestiaire', 'Synergies'].map((k, i) => `<button data-tab="${i}" aria-pressed="${i === tab}">${k}</button>`).join('')}</div>
 <div class="libScroll"></div>`
    const area = root.querySelector('.libScroll')
    $('#returnBook').onclick = () => {
      remove()
      leave()
    }
    $('#bookHelp').onclick = () =>
      modal(
        'Le grimoire',
        '<p>Les deux camps jouent la roue. Vous seul piochez trois sorts dans votre grimoire de douze cartes.</p><p>Touchez un sort pour comparer et le préparer, ou faites-le glisser vers le plateau. Un sort gratuit par tour, en plus de la carte du siège. Le bouton Résoudre confirme le tour entier.</p><p>Une défausse gratuite par tour permet de chercher une meilleure carte. Les sorts joués sont remplacés après résolution. Une fois la pioche épuisée, la défausse est mélangée.</p><p>Votre archétype et vos sorts s’appliquent aux nouveaux combats libres et aux nouveaux voyages. Les leçons et le défi du jour ont leurs propres règles.</p>',
      )
    bind('tab', (i) => {
      tab = i
      slot = null
      draw()
    })
    if (tab === 3) {
      area.innerHTML = recipeGrid(p)
      $('#bookHelp').onclick = () =>
        modal(
          'Préparer une réaction',
          '<p>Dans la campagne, jouez « Pluie d’acier » pour essayer Eau + Foudre. Un symbole ✦ annonce la réaction avant de résoudre.</p><p>Une seule marque reste sur chaque cible. Elle disparaît si une autre la remplace ou si une réaction la consomme. La garde charge séparément son porteur. Les ennemis peuvent aussi déclencher ces réactions.</p>',
        )
      return
    }
    if (tab === 1) {
      area.innerHTML = `<div id="heroPreview"><canvas aria-label="Glisser pour tourner"></canvas></div><div class="classList">${heroes.map((h, i) => `<button data-hero="${i}" aria-pressed="${i === p.hero}"><b>${p.hero === i ? '✓ ' : ''}${h.name}</b>${h.desc}${i === p.hero ? '<span class="artInfo">✦ ' + arts[i][0] + ' · ' + arts[i][2] + '<br>Élan bonus · ' + arts[i][1] + '.</span>' : ''}</button>`).join('')}</div>`
      bind('hero', (i) => {
        p.hero = i
        save()
        sound.play('tap')
        const y = area.scrollTop
        draw()
        $('.libScroll').scrollTop = y
      })
      remove = portrait($('#heroPreview canvas'), {
        ...data.opts.look,
        heroClass: p.hero,
      })
    } else if (tab === 2) {
      area.innerHTML = `<h3>Lire la roue</h3><div class="glossary"><b>◆</b> Votre cible · le losange bleu vous situe<br>◈ Garde · absorbe les prochains dégâts<br>✦ Gravure · dalle renforcée pour les deux camps<br>⌛ Recharge · libérez la dalle pendant un tour<br>⊘ Éclipse · aucune action de la dalle<br>PM · un pas ou une rotation par point<br>+3 Faiblesse · −3 Résistance<br>Contact · siège voisin<br>Distance · écart de 3 sièges ou plus<br>Mouillé · prépare une décharge de foudre</div><h3>Affinités des ennemis</h3>${Object.entries(
        bestiary,
      )
        .map(
          ([name, v]) =>
            `<div class="folio"><b>${name}</b><span>+3 ${v.weak}</span><small>−3 ${v.strong}</small></div>${traitText(name)}`,
        )
        .join(
          '',
        )}<h3>Les dalles</h3><div class="glossary">${cards.map((c) => '<p><b>' + c.name + '</b> · ' + familyOf(c) + ' · ' + c.desc + '</p>').join('')}</div>`
    } else {
      const grid = (arr, attr) =>
        '<div class="pages">' +
        arr
          .map(
            (id, i) =>
              `<button data-${attr}="${attr === 'page' ? i : id}" class="rank${spells[id].rarity}">${spellArt(id)}<b>${spells[id].name}</b></button>`,
          )
          .join('') +
        '</div>'
      const available = p.learned.filter((id) => !p.deck.includes(id))
      area.innerHTML =
        slot == null
          ? `<p>Choisissez un sort à examiner ou à remplacer.</p>${grid(p.deck, 'page')}<button id="allSpells">Collection · ${p.learned.length} / 60 sorts</button>`
          : `<button id="cancelPage">‹ Remplacer ${spells[p.deck[slot]].name}</button><p>${available.length ? 'Sélectionnez un nouveau sort.' : 'Ouvrez un Ringpack ou fabriquez un sort pour enrichir votre grimoire.'}</p>${grid(available, 'pick')}<button id="allSpells">Obtenir des sorts</button>`
      $('#allSpells').onclick = () => {
        remove()
        inventory()
      }
      if (slot !== null)
        $('#cancelPage').onclick = () => {
          slot = null
          draw()
        }
      bind('page', (i) => {
        const d = inspect(
          p.deck[i],
          '<button id="swapPage" class="primary">Remplacer</button>',
        )
        $('#swapPage').onclick = () => {
          slot = i
          d.close()
          draw()
        }
      })
      bind('pick', (id) => {
        const d = inspect(
          id,
          '<button id="putPage" class="primary">Inscrire ce sort</button>',
        )
        $('#putPage').onclick = () => {
          p.deck[slot] = id
          slot = null
          save()
          d.close()
          draw()
          sound.play('tap')
        }
      })
    }
  }
  draw()
}

export function paintHand(s, target, apply, blocked) {
  const root = $('#hand')
  root.hidden = !s.book
  if (!s.book) {
    root.replaceChildren()
    return
  }
  const { hand, draw, bin, discarded } = s.book
  const selected = (id) => s.spell === id || s.second === id
  const trial = (id) => (selected(id) ? s : manage(s, { type: 'cast', n: id }))
  const valid = (id, i) =>
    usable(s, id, i) && (trial(id).second == null || pairAllowed(trial(id), i))
  const dual = s.passives?.includes('forbidden')
  const plain = resolve({ ...s, spell: null, second: null }, target)
  const outcomes = plain.next.units
  const plans = new Map()
  const preview = (id) => {
    if (!plans.has(id)) plans.set(id, resolve(trial(id), target))
    return plans.get(id)
  }
  const effect = (id) => {
    if (!valid(id, target)) return 'Incompatible'
    const plan = preview(id)
    const after = plan.next.units
    if (
      plan.events[0]?.reaction &&
      plan.events[0].reaction !== plain.events[0]?.reaction
    )
      return '✦ ' + recipes[plan.events[0].reaction].name
    const delta = after.map((u, i) => u.hp - outcomes[i].hp)
    if (
      s.lesson === 3 &&
      s.turn === 1 &&
      id === 0 &&
      s.ids[s.units[0].slot] === 3
    )
      return 'Feu +2 · faiblesse +3'
    const saved =
      delta[0] > 0 && after[0].hp <= s.units[0].hp && [4, 5].includes(id)
    const g = after[0].shield - outcomes[0].shield
    return (
      [
        delta[target]
          ? 'Cible ' + (delta[target] > 0 ? '+' : '') + delta[target] + ' PV'
          : '',
        saved
          ? delta[0] + ' dégâts évités'
          : delta[0]
            ? 'Vous ' + (delta[0] > 0 ? '+' : '') + delta[0] + ' PV'
            : '',
        g ? 'Garde ' + (g > 0 ? '+' : '') + g : '',
      ]
        .filter(Boolean)
        .join(' · ') ||
      (s.k97
        ? flow(s, id, target).fallback
          ? 'Garde ' + flow(s, id, target).fx.guard
          : flow(s, id, target).text.split(' · ')[0]
        : spells[id].short)
    )
  }
  function accord(id) {
    const f = flow(s, id, target)
    if (f.on) return ' · ✦ Accord actif'
    for (const n of [1, -1]) {
      const op = { type: 'turn', n }
      let p = s
      for (let j = 1; j <= 2; j++) {
        p = maneuver(p, op)
        if (!p) break
        if (flow(p, id, target).on)
          return ' · ✦ Accord avec ' + (n > 0 ? '↻ ' : '↺ ') + j
      }
      const step = maneuver(s, {
        type: 'move',
        n: (s.units[0].slot + n + 8) % 8,
      })
      if (step && flow(step, id, target).on)
        return ' · ✦ Accord après un pas ' + (n > 0 ? '↻' : '↺')
    }
    return ''
  }
  const hints = []
  const links = new Set()
  for (const id of hand) {
    if (selected(id) || !valid(id, target)) continue
    if (s.k97 && flow(s, id, target).on) links.add(id)
    const e = preview(id).events[0]
    if (e?.reaction && e.reaction !== plain.events[0]?.reaction) {
      hints.push(spells[id].name + ' → ' + recipes[e.reaction].name)
      links.add(id)
    }
  }
  root.innerHTML =
    hand
      .map(
        (id) =>
          `<button class="rune ${links.has(id) ? 'link65' : ''} rank${spells[id].rarity}" data-spell="${id}" aria-pressed="${selected(id)}">${spellArt(id)}<b>${s.second === id ? '② ' : selected(id) ? '✓ ' : ''}${s.book.pin === id ? '◆ ' : ''}${spells[id].name}</b><small>${links.has(id) ? '✦ ' : ''}${effect(id)}</small></button>`,
      )
      .join('') +
    `<button id="pile" aria-label="Pioche et défausse">▤<small>${draw.length} · ${bin.length}</small></button>`
  function explain(id) {
    const can = valid(id, target)
    const d = inspect(
      id,
      `<p>${can ? (trial(id).second != null ? 'Pacte · −3 PV, dernier élément prioritaire. ' : '') + effect(id) : 'Dalle ou cible incompatible, ou PV insuffisants.'}</p><div class="spellAct"><button id="discard" ${discarded || s.book.pin === id ? 'disabled' : ''}>${discarded ? 'Déjà défaussé' : 'Défausser'}</button><button id="cast" class="primary" ${can ? '' : 'disabled'}>${selected(id) ? 'Retirer' : trial(id).second != null ? '2ᵉ · −3 PV' : 'Préparer'}</button></div>${s.k97 ? '<button id="pin97">' + (s.book.pin === id ? 'Détacher' : 'Épingler • conserver en main') + '</button>' : ''}`,
      s.k97
        ? flow(s, id, target).text +
            ' · Rang ' +
            (s.k97.ink[id] || 0) +
            accord(id) +
            (flow(s, id, target).fallback ? ' · Repli en garde' : '')
        : null,
    )
    if (s.k97)
      $('#pin97').onclick = () => {
        d.close()
        apply('pin', id)
      }
    $('#cast').onclick = () => {
      d.close()
      apply('cast', id)
    }
    $('#discard').onclick = () => {
      d.close()
      apply('discard', id)
    }
  }
  $('#pile').onclick = () => {
    if (!blocked())
      modal(
        'Pioche · ' + draw.length,
        `<p>${dual ? 'Pacte interdit · deux sorts pour 3 PV supplémentaires. Le dernier élément détermine la faiblesse.' : 'Un sort par tour.'} Une défausse par tour. Touchez une carte pour la lire. Glissez-la sur la roue pour la préparer.</p><p>${discarded ? 'Défausse utilisée.' : 'Défausse disponible.'} La défausse est mélangée quand la pioche est vide.</p><h3>Défausse · ${bin.length}</h3><p>${bin.map((id) => spells[id].name).join(' · ') || 'Vide'}</p>`,
      )
  }
  for (const el of root.querySelectorAll('[data-spell]')) {
    const id = +el.dataset.spell
    let start,
      moved = false
    el.onpointerdown = (e) => {
      if (blocked()) return
      moved = false
      el.setPointerCapture(e.pointerId)
      start = [e.clientX, e.clientY]
    }
    el.onpointermove = (e) => {
      if (!start) return
      const x = e.clientX - start[0],
        y = e.clientY - start[1]
      if (Math.hypot(x, y) < 9 && !el.classList.contains('held')) return
      el.classList.add('held')
      el.style.translate = x + 'px ' + y + 'px'
      $('#fight').classList.toggle('aimSpell', usable(s, id, target))
    }
    function stop() {
      start = null
      el.style.translate = ''
      el.classList.remove('held')
      $('#fight').classList.remove('aimSpell')
    }
    el.onpointercancel = stop
    el.onpointerup = (e) => {
      if (!start) return
      const drag = el.classList.contains('held')
      stop()
      if (blocked()) return
      if (!drag) return
      moved = true
      const pos = $('#stage').getBoundingClientRect()
      if (
        e.clientY < $('#rivals').getBoundingClientRect().top ||
        e.clientY > root.getBoundingClientRect().top ||
        e.clientX < pos.left ||
        e.clientX > pos.right
      )
        return
      const dest = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest('[data-unit],.enemy')
      const i =
        dest?.dataset.seat != null
          ? s.units.findIndex((u) => u.slot === +dest.dataset.seat && u.hp)
          : Number(dest?.dataset.unit)
      const victim = i > 0 ? i : target
      if (valid(id, victim)) apply('cast', id, victim)
      else explain(id)
    }
    el.onclick = (e) => {
      if (!blocked() && (!moved || e.detail === 0)) explain(id)
    }
  }
  return hints
}
