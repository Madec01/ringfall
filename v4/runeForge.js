import {
  runes,
  pairing,
  pairs,
  initRunes,
  runeSVG,
  runeDesc,
  fusionCost,
  fuse,
} from './runes.js'
import { ranks, modal } from './cards.js'
export function runeForge(data, save, sound, leave) {
  const root = document.querySelector('#forgeRunes'),
    p = initRunes(data.profile)
  const get = (q) => root.querySelector(q)
  let id = runes[p.runeId]?.id ?? 0,
    filter = 'Toutes'
  let slot = p.runeId == null ? 0 : 1
  function draw(flash = false) {
    const r = runes[id],
      level = p.runeLevels[id],
      price = fusionCost(p, id),
      equipped = p.runeId === id || p.secondRune === id,
      res = pairing(p.runeId, p.secondRune),
      partners = pairs.filter(([a, b]) => a === id || b === id)
    const list = runes.filter(
      (x) =>
        filter === 'Toutes' ||
        (filter === 'Acquises' && p.runeLevels[x.id]) ||
        (filter === 'Accords' &&
          partners.some(([a, b]) => a === x.id || b === x.id)) ||
        (filter === 'Fragments' && p.fragments[x.id]),
    )
    root.style.setProperty('--tone', r.color)
    root.innerHTML = `<header><button id="leaveRune" aria-label="Retour">‹</button><b>Forge runique</b><button id="runeHelp">?</button></header>
 <div class="rfPage">
 <div class="rfLine"><span>${p.runeLevels.filter(Boolean).length} / 36 · Runes acquises</span><b>◆ ${p.amber} ambre</b></div>
 <div class="pair79">${[p.runeId, p.secondRune].map((n, i) => '<button data-port="' + i + '" aria-pressed="' + (slot === i) + '">' + (runes[n] ? runeSVG(n, p.runeLevels[n]) + runes[n].name : '＋ Rune ' + (i + 1)) + '</button>').join('')}</div>
 <div class="res79">${res ? '<b>✦ ' + res[2] + '</b> · ' + res[3] : p.secondRune != null ? 'Deux effets indépendants' : 'Sélectionnez une rune à équiper.'}</div>
 <div class="rfDetail"><div class="rfVault ${data.opts?.reduced ? 'still' : flash ? 'fusion' : ''}">${runeSVG(id, level)}</div><div><h2>${r.name}</h2><strong>${ranks[r.rank]} · ${level ? 'Niv. ' + level + '/5' : 'À forger'}</strong>
 <p>Rune personnelle</p><p>${runeDesc(id, level || 1)}</p></div></div>
 <q>${r.quote}</q>
 ${partners.map(([a, b, name, desc]) => '<p class="link79">Avec ' + runes[a === id ? b : a].name + ' · ' + name + ' · ' + desc + '</p>').join('')}
 <div class="rfPrice">${price ? (level ? '<b>Niv. ' + (level + 1) + '</b> · ' + runeDesc(id, level + 1) + '<br>' : '') + 'Fragments ' + p.fragments[id] + '/' + price.need + ' · ' + price.amber + ' ambre, complément inclus' : 'Niveau maximal'}</div>
 <div class="rfLine"><span>Votre collection</span><select id="sortRunes" aria-label="Filtrer les runes">${['Toutes', 'Acquises', 'Accords', 'Fragments'].map((f) => '<option ' + (f === filter ? 'selected' : '') + '>' + f + '</option>').join('')}</select></div>
 <div class="rfGrid">${list.map((x) => `<button data-stone="${x.id}" aria-pressed="${x.id === id}" class="${p.runeLevels[x.id] ? '' : 'unborn'}">${runeSVG(x.id, p.runeLevels[x.id])}<b>${x.name}</b><small>${p.runeId === x.id || p.secondRune === x.id ? '✓ ' : ''}${p.runeLevels[x.id] ? 'Niv. ' + p.runeLevels[x.id] : p.fragments[x.id] + ' frag.'}</small></button>`).join('') || '<p>Aucun fragment. Ouvrez un Ringpack.</p>'}</div></div>
 <div class="rfControls"><button id="equipRune" ${level ? '' : 'disabled'}>${equipped ? 'Retirer' : 'Équiper · ' + (p.runeId == null ? 1 : slot + 1)}</button><button id="fuseRune" class="primary" ${price && p.amber >= price.amber ? '' : 'disabled'}>${price ? (level ? 'Fusionner' : 'Forger') : 'Au sommet'}</button></div>`
    root.querySelectorAll('[data-port]').forEach(
      (b) =>
        (b.onclick = () => {
          slot = +b.dataset.port
          id = (slot ? p.secondRune : p.runeId) ?? id
          draw()
        }),
    )
    get('#leaveRune').onclick = leave
    get('#runeHelp').onclick = () =>
      modal(
        'La forge',
        '<p>Touchez un emplacement puis une rune de votre collection. Deux runes différentes cumulent leurs effets. Certaines paires débloquent une résonance.</p><p>Vos runes suivent votre personnage en combat libre, dans les Marches et en expédition. Le cristal central appartient au lieu. Un combat ou un voyage déjà commencé conserve son équipement.</p><p>Les Ringpacks donnent des fragments ou des runes. La forge dépense vos fragments disponibles et complète automatiquement le coût en ambre. Le prix total apparaît avant confirmation.</p>',
      )
    get('#equipRune').onclick = () => {
      if (equipped) {
        if (p.runeId === id) p.runeId = p.secondRune ?? null
        p.secondRune = null
      } else if (!slot || p.runeId == null) p.runeId = id
      else p.secondRune = id
      slot = p.runeId == null ? 0 : p.secondRune == null ? 1 : slot
      save()
      sound.accent('align')
      draw(true)
    }
    get('#sortRunes').onchange = (e) => {
      filter = e.target.value
      draw()
    }
    get('#fuseRune').onclick = () => {
      const d = modal(
        r.name,
        `<p>Niveau ${level + 1} · ${runeDesc(id, level + 1)}</p><p>Dépenser ${price.fragments} fragment(s) et ${price.amber} ambre ?</p><button id="fireRune" class="primary">Confirmer</button>`,
      )
      d.querySelector('#fireRune').onclick = () => {
        d.close()
        if (fuse(p, id)) {
          save()
          sound.accent('overload')
          draw(true)
        }
      }
    }
    root.querySelectorAll('[data-stone]').forEach(
      (b) =>
        (b.onclick = () => {
          id = +b.dataset.stone
          sound.play('tap')
          draw()
        }),
    )
  }
  draw()
}
